package ma.emsi.certiprep.service;

import ma.emsi.certiprep.dto.AttemptDto;
import ma.emsi.certiprep.dto.AttemptRequest;
import ma.emsi.certiprep.dto.UserStatsDto;
import ma.emsi.certiprep.entity.*;
import ma.emsi.certiprep.exception.ApiException;
import ma.emsi.certiprep.repository.AttemptRepository;
import ma.emsi.certiprep.repository.QuestionRepository;
import ma.emsi.certiprep.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AttemptService {

    private final AttemptRepository attemptRepository;
    private final QuestionRepository questionRepository;
    private final UserRepository userRepository;
    private final CatalogService catalogService;
    private final Mapper mapper;

    public AttemptService(AttemptRepository attemptRepository, QuestionRepository questionRepository,
                          UserRepository userRepository, CatalogService catalogService, Mapper mapper) {
        this.attemptRepository = attemptRepository;
        this.questionRepository = questionRepository;
        this.userRepository = userRepository;
        this.catalogService = catalogService;
        this.mapper = mapper;
    }

    /**
     * Enregistre une tentative terminée. La correction est faite ICI, côté serveur (RG1 à RG4),
     * pour que le score ne puisse pas être modifié depuis le navigateur.
     */
    @Transactional
    public AttemptDto submit(Long userId, AttemptRequest req) {
        User user = userRepository.findById(userId).orElseThrow(() -> ApiException.notFound("Utilisateur introuvable."));
        Exam exam = catalogService.findExam(req.examCode());
        List<Question> questions = questionRepository.findByExamCodeOrderByPositionAscIdAsc(exam.getCode());
        if (questions.isEmpty()) throw ApiException.badRequest("Cet examen n'a pas encore de questions.");

        // Ordre présenté au candidat (RG5) ; à défaut, l'ordre de l'examen
        Map<Long, Question> byId = questions.stream().collect(Collectors.toMap(Question::getId, q -> q));
        List<Long> order = req.questionOrder() == null ? List.of()
                : req.questionOrder().stream().filter(byId::containsKey).distinct().toList();
        if (order.isEmpty()) order = questions.stream().map(Question::getId).toList();

        Map<Long, AttemptRequest.AnswerRequest> sent = new HashMap<>();
        if (req.answers() != null) {
            for (AttemptRequest.AnswerRequest a : req.answers()) {
                if (a != null && a.questionId() != null) sent.put(a.questionId(), a);
            }
        }

        Attempt attempt = new Attempt();
        attempt.setUser(user);
        attempt.setExam(exam);
        attempt.setMode(parseMode(req.mode()));
        Instant now = Instant.now();
        Instant started = req.startedAt() != null && req.startedAt().isBefore(now) ? req.startedAt() : now;
        attempt.setStartedAt(started);
        attempt.setFinishedAt(now);
        attempt.setTimeSpentSec((int) Duration.between(started, now).getSeconds());
        attempt.setPassingScore(exam.getPassingScore());
        attempt.setQuestionOrder(order.stream().map(String::valueOf).collect(Collectors.joining(",")));

        int correctCount = 0;
        for (Long qid : order) {
            Question q = byId.get(qid);
            AttemptRequest.AnswerRequest a = sent.get(qid);
            List<String> selected = a == null || a.selected() == null ? List.of() : a.selected();
            boolean correct = ScoringRules.isCorrect(q, selected);
            if (correct) correctCount++;

            UserAnswer ua = new UserAnswer();
            ua.setAttempt(attempt);
            ua.setQuestionId(qid);
            ua.setSelectedChoiceIds(selected.stream().map(String::toLowerCase).sorted().collect(Collectors.joining(",")));
            ua.setMarked(a != null && a.marked());
            ua.setCorrect(correct);
            attempt.getAnswers().add(ua);
        }

        int total = order.size();
        int score = ScoringRules.score(correctCount, total);
        attempt.setCorrectCount(correctCount);
        attempt.setTotal(total);
        attempt.setScore(score);
        attempt.setPassed(score >= exam.getPassingScore());
        attemptRepository.save(attempt);
        return mapper.attempt(attempt, true, false);
    }

    @Transactional(readOnly = true)
    public List<AttemptDto> mine(Long userId) {
        return attemptRepository.findByUserIdOrderByFinishedAtDesc(userId).stream()
                .map(a -> mapper.attempt(a, false, false)).toList();
    }

    /** BF10 : un utilisateur ne voit que ses propres tentatives (un admin peut toutes les voir) */
    @Transactional(readOnly = true)
    public AttemptDto get(Long userId, boolean admin, Long attemptId) {
        Attempt a = attemptRepository.findById(attemptId).orElseThrow(() -> ApiException.notFound("Résultat introuvable."));
        if (!admin && !a.getUser().getId().equals(userId)) throw ApiException.notFound("Résultat introuvable.");
        return mapper.attempt(a, true, admin);
    }

    /** BF11 : statistiques du tableau de bord */
    @Transactional(readOnly = true)
    public UserStatsDto stats(Long userId) {
        List<Attempt> list = attemptRepository.findByUserId(userId);
        int count = list.size();
        if (count == 0) return new UserStatsDto(0, 0, 0, 0, 0, 0);
        int average = (int) Math.round(list.stream().mapToInt(Attempt::getScore).average().orElse(0));
        int best = list.stream().mapToInt(Attempt::getScore).max().orElse(0);
        int passRate = (int) Math.round(100.0 * list.stream().filter(Attempt::isPassed).count() / count);
        long time = list.stream().mapToLong(Attempt::getTimeSpentSec).sum();
        int tried = (int) list.stream().map(a -> a.getExam().getCode()).distinct().count();
        return new UserStatsDto(count, average, best, passRate, time, tried);
    }

    private static AttemptMode parseMode(String mode) {
        try {
            return AttemptMode.valueOf(mode.toUpperCase());
        } catch (Exception e) {
            throw ApiException.badRequest("Mode invalide : PRACTICE ou EXAM.");
        }
    }
}
