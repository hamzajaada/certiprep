package ma.emsi.certiprep.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import ma.emsi.certiprep.entity.*;
import ma.emsi.certiprep.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.io.InputStream;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Au premier démarrage (base vide) : charge le catalogue depuis seed/catalog.json
 * et crée un compte administrateur et un compte de démonstration.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final VendorRepository vendorRepository;
    private final ExamRepository examRepository;
    private final CertificationRepository certificationRepository;
    private final QuestionRepository questionRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final ObjectMapper objectMapper;

    @Value("${app.seed.enabled:true}")
    private boolean enabled;

    public DataSeeder(VendorRepository vendorRepository, ExamRepository examRepository,
                      CertificationRepository certificationRepository, QuestionRepository questionRepository,
                      UserRepository userRepository, PasswordEncoder passwordEncoder, ObjectMapper objectMapper) {
        this.vendorRepository = vendorRepository;
        this.examRepository = examRepository;
        this.certificationRepository = certificationRepository;
        this.questionRepository = questionRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.objectMapper = objectMapper;
    }

    // Structure du fichier seed/catalog.json
    record SeedVendor(String id, String name, String shortName, String color, String description) {}
    record SeedExam(String code, String vendorId, String family, String title, int durationMinutes,
                    int passingScore, String updatedAt, boolean popular) {}
    record SeedCertification(String id, String vendorId, String name, String level, String description,
                             List<String> examCodes) {}
    record SeedChoice(String label, boolean correct) {}
    record SeedQuestion(String examCode, String text, String explanation, List<SeedChoice> choices) {}
    record SeedCatalog(List<SeedVendor> vendors, List<SeedExam> exams, List<SeedCertification> certifications,
                       List<SeedQuestion> questions) {}

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        if (!enabled) return;
        seedUsers();
        if (vendorRepository.count() > 0) return;

        SeedCatalog seed;
        try (InputStream in = new ClassPathResource("seed/catalog.json").getInputStream()) {
            seed = objectMapper.readValue(in, SeedCatalog.class);
        }

        Map<String, Vendor> vendors = new HashMap<>();
        for (SeedVendor sv : seed.vendors()) {
            Vendor v = new Vendor();
            v.setId(sv.id());
            v.setName(sv.name());
            v.setShortName(sv.shortName());
            v.setColor(sv.color());
            v.setDescription(sv.description());
            vendors.put(v.getId(), vendorRepository.save(v));
        }

        Map<String, Exam> exams = new HashMap<>();
        for (SeedExam se : seed.exams()) {
            Exam e = new Exam();
            e.setCode(se.code());
            e.setVendor(vendors.get(se.vendorId()));
            e.setFamily(se.family());
            e.setTitle(se.title());
            e.setDurationMinutes(se.durationMinutes());
            e.setPassingScore(se.passingScore());
            e.setUpdatedAt(LocalDate.parse(se.updatedAt()));
            e.setPopular(se.popular());
            exams.put(e.getCode(), examRepository.save(e));
        }

        for (SeedCertification sc : seed.certifications()) {
            Certification c = new Certification();
            c.setId(sc.id());
            c.setVendor(vendors.get(sc.vendorId()));
            c.setName(sc.name());
            c.setLevel(Level.valueOf(sc.level()));
            c.setDescription(sc.description());
            sc.examCodes().forEach(code -> c.getExams().add(exams.get(code)));
            certificationRepository.save(c);
        }

        Map<String, Integer> positions = new HashMap<>();
        for (SeedQuestion sq : seed.questions()) {
            Question q = new Question();
            q.setExam(exams.get(sq.examCode()));
            q.setText(sq.text());
            q.setExplanation(sq.explanation());
            q.setPosition(positions.merge(sq.examCode(), 1, Integer::sum));
            long good = sq.choices().stream().filter(SeedChoice::correct).count();
            q.setType(good > 1 ? QuestionType.MULTIPLE : QuestionType.SINGLE);
            int pos = 0;
            for (SeedChoice sc : sq.choices()) {
                Choice c = new Choice();
                c.setLabel(sc.label());
                c.setCorrect(sc.correct());
                c.setPosition(pos++);
                c.setQuestion(q);
                q.getChoices().add(c);
            }
            questionRepository.save(q);
        }

        log.info("Données initiales chargées : {} fournisseurs, {} examens, {} certifications, {} questions",
                seed.vendors().size(), seed.exams().size(), seed.certifications().size(), seed.questions().size());
    }

    private void seedUsers() {
        if (userRepository.countByRole(Role.ADMIN) == 0) {
            createUser("Administrateur", "admin@certiprep.ma", "admin123", Role.ADMIN);
            log.info("Compte administrateur créé : admin@certiprep.ma / admin123");
        }
        if (!userRepository.existsByEmailIgnoreCase("demo@certiprep.ma")) {
            createUser("Utilisateur Démo", "demo@certiprep.ma", "demo123", Role.USER);
        }
    }

    private void createUser(String name, String email, String password, Role role) {
        User u = new User();
        u.setFullName(name);
        u.setEmail(email);
        u.setPassword(passwordEncoder.encode(password));
        u.setRole(role);
        userRepository.save(u);
    }
}
