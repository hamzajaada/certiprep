package ma.emsi.certiprep.controller;

import ma.emsi.certiprep.dto.*;
import ma.emsi.certiprep.service.CatalogService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Routes publiques du catalogue */
@RestController
@RequestMapping("/api")
public class CatalogController {

    private final CatalogService catalogService;

    public CatalogController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping("/vendors")
    public List<VendorDto> vendors() { return catalogService.getVendors(); }

    @GetMapping("/vendors/{id}")
    public VendorDto vendor(@PathVariable String id) { return catalogService.getVendor(id); }

    @GetMapping("/certifications")
    public List<CertificationDto> certifications() { return catalogService.getCertifications(); }

    @GetMapping("/certifications/{id}")
    public CertificationDto certification(@PathVariable String id) { return catalogService.getCertification(id); }

    @GetMapping("/exams")
    public List<ExamDto> exams() { return catalogService.getExams(); }

    @GetMapping("/exams/popular")
    public List<ExamDto> popular() { return catalogService.getPopularExams(); }

    @GetMapping("/exams/{code}")
    public ExamDto exam(@PathVariable String code) { return catalogService.getExam(code); }

    @GetMapping("/exams/{code}/questions")
    public List<QuestionDto> questions(@PathVariable String code) { return catalogService.getQuestions(code); }

    @GetMapping("/stats")
    public CatalogStatsDto stats() { return catalogService.getStats(); }

    @GetMapping("/search")
    public SearchResultDto search(@RequestParam(name = "q", defaultValue = "") String q) { return catalogService.search(q); }
}
