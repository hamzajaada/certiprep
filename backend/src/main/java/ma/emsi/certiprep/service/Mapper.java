package ma.emsi.certiprep.service;

import ma.emsi.certiprep.dto.*;
import ma.emsi.certiprep.entity.*;
import ma.emsi.certiprep.repository.CertificationRepository;
import ma.emsi.certiprep.repository.ExamRepository;
import ma.emsi.certiprep.repository.QuestionRepository;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;

/** Conversion entités JPA -> objets JSON renvoyés au front */
@Component
public class Mapper {

    private final QuestionRepository questionRepository;
    private final CertificationRepository certificationRepository;
    private final ExamRepository examRepository;

    public Mapper(QuestionRepository questionRepository, CertificationRepository certificationRepository,
                  ExamRepository examRepository) {
        this.questionRepository = questionRepository;
        this.certificationRepository = certificationRepository;
        this.examRepository = examRepository;
    }

    public VendorDto vendorSummary(Vendor v) {
        return new VendorDto(v.getId(), v.getName(), v.getShortName(), v.getColor(), v.getDescription(),
                null, null, null, null);
    }

    public VendorDto vendorWithCounts(Vendor v) {
        return new VendorDto(v.getId(), v.getName(), v.getShortName(), v.getColor(), v.getDescription(),
                certificationRepository.countByVendorId(v.getId()), examRepository.countByVendorId(v.getId()),
                null, null);
    }

    /** Examen + nombre de questions (+ fournisseur si withVendor) */
    public ExamDto exam(Exam e, boolean withVendor) {
        return new ExamDto(e.getCode(), e.getVendor().getId(), e.getFamily(), e.getTitle(),
                e.getDurationMinutes(), e.getPassingScore(), e.getUpdatedAt(), e.isPopular(),
                questionRepository.countByExamCode(e.getCode()),
                withVendor ? vendorSummary(e.getVendor()) : null, null);
    }

    public CertificationDto certification(Certification c, boolean withVendor) {
        return new CertificationDto(c.getId(), c.getVendor().getId(), c.getName(), c.getLevel().name(),
                c.getDescription(), c.getExams().stream().map(Exam::getCode).toList(),
                withVendor ? vendorSummary(c.getVendor()) : null, null);
    }

    public QuestionDto question(Question q) {
        List<ChoiceDto> choices = q.getChoices().stream()
                .map(c -> new ChoiceDto(c.getLetter(), c.getLabel(), c.isCorrect()))
                .toList();
        return new QuestionDto(q.getId(), q.getExam().getCode(), q.getText(), q.getType().name(), choices,
                q.getExplanation(), q.getPosition());
    }

    public UserDto user(User u) {
        return new UserDto(u.getId(), u.getFullName(), u.getEmail(), u.getRole().name(), u.getCreatedAt());
    }

    public AttemptDto attempt(Attempt a, boolean withDetails, boolean withUserName) {
        List<Long> order = null;
        List<AttemptDto.AnswerDto> answers = null;
        if (withDetails) {
            order = splitIds(a.getQuestionOrder());
            answers = a.getAnswers().stream()
                    .map(ans -> new AttemptDto.AnswerDto(ans.getQuestionId(), splitLetters(ans.getSelectedChoiceIds()),
                            ans.isMarked(), ans.isCorrect()))
                    .toList();
        }
        return new AttemptDto(a.getId(), a.getUser().getId(), withUserName ? a.getUser().getFullName() : null,
                a.getExam().getCode(), a.getExam().getTitle(), a.getMode().name(), a.getStartedAt(),
                a.getFinishedAt(), a.getTimeSpentSec(), a.getPassingScore(), order, answers, a.getScore(),
                a.isPassed(), a.getCorrectCount(), a.getTotal());
    }

    static List<Long> splitIds(String csv) {
        if (csv == null || csv.isBlank()) return List.of();
        return Arrays.stream(csv.split(",")).map(String::trim).filter(s -> !s.isEmpty()).map(Long::valueOf).toList();
    }

    static List<String> splitLetters(String csv) {
        if (csv == null || csv.isBlank()) return List.of();
        return Arrays.stream(csv.split(",")).map(String::trim).filter(s -> !s.isEmpty()).toList();
    }
}
