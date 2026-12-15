package ma.emsi.certiprep.controller.admin;

import jakarta.validation.Valid;
import ma.emsi.certiprep.dto.*;
import ma.emsi.certiprep.security.AuthUser;
import ma.emsi.certiprep.service.AdminService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Routes réservées au rôle ADMIN (vérifié dans SecurityConfig : /api/admin/**) */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/stats")
    public AdminStatsDto stats() { return adminService.stats(); }

    // Fournisseurs
    @PostMapping("/vendors")
    @ResponseStatus(HttpStatus.CREATED)
    public VendorDto createVendor(@Valid @RequestBody VendorRequest req) { return adminService.createVendor(req); }

    @PutMapping("/vendors/{id}")
    public VendorDto updateVendor(@PathVariable String id, @Valid @RequestBody VendorRequest req) {
        return adminService.updateVendor(id, req);
    }

    @DeleteMapping("/vendors/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteVendor(@PathVariable String id) { adminService.deleteVendor(id); }

    // Certifications
    @PostMapping("/certifications")
    @ResponseStatus(HttpStatus.CREATED)
    public CertificationDto createCertification(@Valid @RequestBody CertificationRequest req) {
        return adminService.createCertification(req);
    }

    @PutMapping("/certifications/{id}")
    public CertificationDto updateCertification(@PathVariable String id, @Valid @RequestBody CertificationRequest req) {
        return adminService.updateCertification(id, req);
    }

    @DeleteMapping("/certifications/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteCertification(@PathVariable String id) { adminService.deleteCertification(id); }

    // Examens
    @PostMapping("/exams")
    @ResponseStatus(HttpStatus.CREATED)
    public ExamDto createExam(@Valid @RequestBody ExamRequest req) { return adminService.createExam(req); }

    @PutMapping("/exams/{code}")
    public ExamDto updateExam(@PathVariable String code, @Valid @RequestBody ExamRequest req) {
        return adminService.updateExam(code, req);
    }

    @DeleteMapping("/exams/{code}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteExam(@PathVariable String code) { adminService.deleteExam(code); }

    // Questions
    @GetMapping("/questions")
    public List<QuestionDto> questions(@RequestParam("exam") String examCode) { return adminService.questions(examCode); }

    @PostMapping("/questions")
    @ResponseStatus(HttpStatus.CREATED)
    public QuestionDto createQuestion(@Valid @RequestBody QuestionRequest req) { return adminService.createQuestion(req); }

    @PutMapping("/questions/{id}")
    public QuestionDto updateQuestion(@PathVariable Long id, @Valid @RequestBody QuestionRequest req) {
        return adminService.updateQuestion(id, req);
    }

    @DeleteMapping("/questions/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteQuestion(@PathVariable Long id) { adminService.deleteQuestion(id); }

    // Utilisateurs
    @GetMapping("/users")
    public List<UserDto> users() { return adminService.users(); }

    @PutMapping("/users/{id}/role")
    public UserDto changeRole(@AuthenticationPrincipal AuthUser me, @PathVariable Long id, @Valid @RequestBody RoleRequest req) {
        return adminService.changeRole(me.id(), id, req.role());
    }

    @DeleteMapping("/users/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteUser(@AuthenticationPrincipal AuthUser me, @PathVariable Long id) {
        adminService.deleteUser(me.id(), id);
    }
}
