package ma.emsi.certiprep.service;

import ma.emsi.certiprep.dto.*;
import ma.emsi.certiprep.entity.*;
import ma.emsi.certiprep.exception.ApiException;
import ma.emsi.certiprep.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/** Interface d'administration : gestion du catalogue, des questions et des utilisateurs */
@Service
@Transactional
public class AdminService {

    private final VendorRepository vendorRepository;
    private final CertificationRepository certificationRepository;
    private final ExamRepository examRepository;
    private final QuestionRepository questionRepository;
    private final UserRepository userRepository;
    private final AttemptRepository attemptRepository;
    private final Mapper mapper;

    public AdminService(VendorRepository vendorRepository, CertificationRepository certificationRepository,
                        ExamRepository examRepository, QuestionRepository questionRepository,
                        UserRepository userRepository, AttemptRepository attemptRepository, Mapper mapper) {
        this.vendorRepository = vendorRepository;
        this.certificationRepository = certificationRepository;
        this.examRepository = examRepository;
        this.questionRepository = questionRepository;
        this.userRepository = userRepository;
        this.attemptRepository = attemptRepository;
        this.mapper = mapper;
    }

    // ---------------------------------------------------------------- Tableau de bord

    @Transactional(readOnly = true)
    public AdminStatsDto stats() {
        List<Attempt> all = attemptRepository.findAll();
        int avg = all.isEmpty() ? 0 : (int) Math.round(all.stream().mapToInt(Attempt::getScore).average().orElse(0));
        int passRate = all.isEmpty() ? 0 : (int) Math.round(100.0 * all.stream().filter(Attempt::isPassed).count() / all.size());
        List<AttemptDto> recent = attemptRepository.findTop10ByOrderByFinishedAtDesc().stream()
                .map(a -> mapper.attempt(a, false, true)).toList();
        return new AdminStatsDto(userRepository.count(), userRepository.countByRole(Role.ADMIN),
                vendorRepository.count(), certificationRepository.count(), examRepository.count(),
                questionRepository.count(), all.size(), avg, passRate, recent);
    }

    // ---------------------------------------------------------------- Fournisseurs

    public VendorDto createVendor(VendorRequest req) {
        if (vendorRepository.existsById(req.id())) throw ApiException.conflict("Ce fournisseur existe déjà.");
        Vendor v = new Vendor();
        v.setId(req.id());
        applyVendor(v, req);
        return mapper.vendorWithCounts(vendorRepository.save(v));
    }

    public VendorDto updateVendor(String id, VendorRequest req) {
        Vendor v = vendorRepository.findById(id).orElseThrow(() -> ApiException.notFound("Fournisseur introuvable."));
        applyVendor(v, req);
        return mapper.vendorWithCounts(v);
    }

    public void deleteVendor(String id) {
        if (!vendorRepository.existsById(id)) throw ApiException.notFound("Fournisseur introuvable.");
        if (examRepository.countByVendorId(id) > 0 || certificationRepository.countByVendorId(id) > 0) {
            throw ApiException.conflict("Supprimez d'abord les examens et certifications de ce fournisseur.");
        }
        vendorRepository.deleteById(id);
    }

    private void applyVendor(Vendor v, VendorRequest req) {
        v.setName(req.name().trim());
        v.setShortName(req.shortName() == null || req.shortName().isBlank()
                ? req.name().trim().substring(0, Math.min(3, req.name().trim().length())).toUpperCase()
                : req.shortName().trim());
        v.setColor(req.color() == null || req.color().isBlank() ? "#1D4ED8" : req.color().trim());
        v.setDescription(req.description());
    }

    // ---------------------------------------------------------------- Certifications

    public CertificationDto createCertification(CertificationRequest req) {
        if (certificationRepository.existsById(req.id())) throw ApiException.conflict("Cette certification existe déjà.");
        Certification c = new Certification();
        c.setId(req.id());
        applyCertification(c, req);
        return mapper.certification(certificationRepository.save(c), true);
    }

    public CertificationDto updateCertification(String id, CertificationRequest req) {
        Certification c = certificationRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Certification introuvable."));
        applyCertification(c, req);
        return mapper.certification(c, true);
    }

    public void deleteCertification(String id) {
        if (!certificationRepository.existsById(id)) throw ApiException.notFound("Certification introuvable.");
        certificationRepository.deleteById(id);
    }

    private void applyCertification(Certification c, CertificationRequest req) {
        c.setName(req.name().trim());
        c.setVendor(vendorRepository.findById(req.vendorId())
                .orElseThrow(() -> ApiException.badRequest("Fournisseur inconnu.")));
        try {
            c.setLevel(Level.valueOf(req.level()));
        } catch (IllegalArgumentException e) {
            throw ApiException.badRequest("Niveau invalide.");
        }
        c.setDescription(req.description());
        List<Exam> exams = new ArrayList<>();
        if (req.examCodes() != null) {
            for (String code : req.examCodes()) {
                exams.add(examRepository.findById(code)
                        .orElseThrow(() -> ApiException.badRequest("Examen inconnu : " + code)));
            }
        }
        c.getExams().clear();
        c.getExams().addAll(exams);
    }

    // ---------------------------------------------------------------- Examens

    public ExamDto createExam(ExamRequest req) {
        String code = req.code().trim().toUpperCase();
        if (examRepository.existsById(code)) throw ApiException.conflict("Un examen avec ce code existe déjà.");
        Exam e = new Exam();
        e.setCode(code);
        applyExam(e, req);
        return mapper.exam(examRepository.save(e), true);
    }

    public ExamDto updateExam(String code, ExamRequest req) {
        Exam e = examRepository.findById(code).orElseThrow(() -> ApiException.notFound("Examen introuvable."));
        applyExam(e, req);
        return mapper.exam(e, true);
    }

    /** Supprime l'examen, ses questions, les tentatives associées et ses liens (favoris, certifications) */
    public void deleteExam(String code) {
        Exam e = examRepository.findById(code).orElseThrow(() -> ApiException.notFound("Examen introuvable."));
        attemptRepository.deleteAll(attemptRepository.findByExamCode(code));
        userRepository.removeExamFromAllFavorites(code);
        certificationRepository.unlinkExam(code);
        examRepository.delete(e);
    }

    private void applyExam(Exam e, ExamRequest req) {
        e.setVendor(vendorRepository.findById(req.vendorId())
                .orElseThrow(() -> ApiException.badRequest("Fournisseur inconnu.")));
        e.setTitle(req.title().trim());
        e.setFamily(req.family() == null || req.family().isBlank() ? "Général" : req.family().trim());
        e.setDurationMinutes(req.durationMinutes());
        e.setPassingScore(req.passingScore());
        e.setUpdatedAt(req.updatedAt() != null ? req.updatedAt() : LocalDate.now());
        e.setPopular(req.popular());
    }

    // ---------------------------------------------------------------- Questions

    @Transactional(readOnly = true)
    public List<QuestionDto> questions(String examCode) {
        return questionRepository.findByExamCodeOrderByPositionAscIdAsc(examCode).stream().map(mapper::question).toList();
    }

    public QuestionDto createQuestion(QuestionRequest req) {
        Exam exam = examRepository.findById(req.examCode())
                .orElseThrow(() -> ApiException.badRequest("Examen inconnu."));
        Question q = new Question();
        q.setExam(exam);
        q.setPosition(questionRepository.maxPosition(exam.getCode()) + 1);
        applyQuestion(q, req);
        exam.setUpdatedAt(LocalDate.now());
        return mapper.question(questionRepository.save(q));
    }

    public QuestionDto updateQuestion(Long id, QuestionRequest req) {
        Question q = questionRepository.findById(id).orElseThrow(() -> ApiException.notFound("Question introuvable."));
        applyQuestion(q, req);
        q.getExam().setUpdatedAt(LocalDate.now());
        return mapper.question(questionRepository.saveAndFlush(q));
    }

    public void deleteQuestion(Long id) {
        if (!questionRepository.existsById(id)) throw ApiException.notFound("Question introuvable.");
        questionRepository.deleteById(id);
    }

    private void applyQuestion(Question q, QuestionRequest req) {
        long goodCount = req.choices().stream().filter(QuestionRequest.ChoiceRequest::correct).count();
        if (goodCount == 0) throw ApiException.badRequest("Cochez au moins une bonne réponse.");
        q.setText(req.text().trim());
        q.setExplanation(req.explanation());
        q.setType(goodCount > 1 ? QuestionType.MULTIPLE : QuestionType.SINGLE);
        q.getChoices().clear();
        int pos = 0;
        for (QuestionRequest.ChoiceRequest cr : req.choices()) {
            Choice c = new Choice();
            c.setLabel(cr.label().trim());
            c.setCorrect(cr.correct());
            c.setPosition(pos++);
            c.setQuestion(q);
            q.getChoices().add(c);
        }
    }

    // ---------------------------------------------------------------- Utilisateurs

    @Transactional(readOnly = true)
    public List<UserDto> users() {
        return userRepository.findAllByOrderByCreatedAtDesc().stream().map(mapper::user).toList();
    }

    public UserDto changeRole(Long currentAdminId, Long userId, String role) {
        User u = userRepository.findById(userId).orElseThrow(() -> ApiException.notFound("Utilisateur introuvable."));
        Role newRole;
        try {
            newRole = Role.valueOf(role);
        } catch (IllegalArgumentException e) {
            throw ApiException.badRequest("Rôle invalide.");
        }
        if (u.getId().equals(currentAdminId) && newRole != Role.ADMIN) {
            throw ApiException.badRequest("Vous ne pouvez pas retirer votre propre rôle administrateur.");
        }
        u.setRole(newRole);
        return mapper.user(u);
    }

    public void deleteUser(Long currentAdminId, Long userId) {
        if (userId.equals(currentAdminId)) throw ApiException.badRequest("Vous ne pouvez pas supprimer votre propre compte.");
        User u = userRepository.findById(userId).orElseThrow(() -> ApiException.notFound("Utilisateur introuvable."));
        attemptRepository.deleteAll(attemptRepository.findByUserId(userId));
        userRepository.delete(u);
    }
}
