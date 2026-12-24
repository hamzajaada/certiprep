package ma.emsi.certiprep.service;

import ma.emsi.certiprep.dto.*;
import ma.emsi.certiprep.entity.Certification;
import ma.emsi.certiprep.entity.Exam;
import ma.emsi.certiprep.entity.Vendor;
import ma.emsi.certiprep.exception.ApiException;
import ma.emsi.certiprep.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** Lecture du catalogue (pages publiques) */
@Service
@Transactional(readOnly = true)
public class CatalogService {

    private final VendorRepository vendorRepository;
    private final CertificationRepository certificationRepository;
    private final ExamRepository examRepository;
    private final QuestionRepository questionRepository;
    private final Mapper mapper;

    public CatalogService(VendorRepository vendorRepository, CertificationRepository certificationRepository,
                          ExamRepository examRepository, QuestionRepository questionRepository, Mapper mapper) {
        this.vendorRepository = vendorRepository;
        this.certificationRepository = certificationRepository;
        this.examRepository = examRepository;
        this.questionRepository = questionRepository;
        this.mapper = mapper;
    }

    public List<VendorDto> getVendors() {
        return vendorRepository.findAll().stream().map(mapper::vendorWithCounts).toList();
    }

    /** BF04 : page fournisseur (certifications + examens) */
    public VendorDto getVendor(String id) {
        Vendor v = vendorRepository.findById(id).orElseThrow(() -> ApiException.notFound("Fournisseur introuvable."));
        List<CertificationDto> certs = certificationRepository.findByVendorIdOrderByNameAsc(id).stream()
                .map(c -> mapper.certification(c, false)).toList();
        List<ExamDto> exams = examRepository.findByVendorIdOrderByFamilyAscCodeAsc(id).stream()
                .map(e -> mapper.exam(e, false)).toList();
        return new VendorDto(v.getId(), v.getName(), v.getShortName(), v.getColor(), v.getDescription(),
                (long) certs.size(), (long) exams.size(), certs, exams);
    }

    public List<CertificationDto> getCertifications() {
        return certificationRepository.findAll().stream().map(c -> mapper.certification(c, true)).toList();
    }

    /** BF05 : détail d'une certification avec ses examens requis */
    public CertificationDto getCertification(String id) {
        Certification c = certificationRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Certification introuvable."));
        CertificationDto base = mapper.certification(c, true);
        return new CertificationDto(base.id(), base.vendorId(), base.name(), base.level(), base.description(),
                base.examCodes(), base.vendor(), c.getExams().stream().map(e -> mapper.exam(e, false)).toList());
    }

    public List<ExamDto> getExams() {
        return examRepository.findAllByOrderByVendorIdAscCodeAsc().stream().map(e -> mapper.exam(e, true)).toList();
    }

    public List<ExamDto> getPopularExams() {
        return examRepository.findByPopularTrueOrderByCodeAsc().stream().map(e -> mapper.exam(e, true)).toList();
    }

    /** BF07 : détail d'un examen avec fournisseur et certifications */
    public ExamDto getExam(String code) {
        Exam e = findExam(code);
        ExamDto base = mapper.exam(e, true);
        List<CertificationDto> certs = certificationRepository.findByExamCode(e.getCode()).stream()
                .map(c -> mapper.certification(c, false)).toList();
        return new ExamDto(base.code(), base.vendorId(), base.family(), base.title(), base.durationMinutes(),
                base.passingScore(), base.updatedAt(), base.popular(), base.questionCount(), base.vendor(), certs);
    }

    public List<QuestionDto> getQuestions(String code) {
        Exam e = findExam(code);
        return questionRepository.findByExamCodeOrderByPositionAscIdAsc(e.getCode()).stream()
                .map(mapper::question).toList();
    }

    public CatalogStatsDto getStats() {
        return new CatalogStatsDto(vendorRepository.count(), certificationRepository.count(),
                examRepository.count(), questionRepository.count());
    }

    /** BF06 : recherche par code ou mot du titre */
    public SearchResultDto search(String term) {
        String t = term == null ? "" : term.trim();
        if (t.isEmpty()) return new SearchResultDto(List.of(), List.of());
        return new SearchResultDto(
                examRepository.search(t).stream().map(e -> mapper.exam(e, true)).toList(),
                certificationRepository.findByNameContainingIgnoreCase(t).stream().map(c -> mapper.certification(c, true)).toList());
    }

    /** Utilisé aussi par AttemptService et FavoriteService */
    public Exam findExam(String code) {
        return examRepository.findById(code.toUpperCase())
                .or(() -> examRepository.findById(code))
                .orElseThrow(() -> ApiException.notFound("Examen introuvable."));
    }
}
