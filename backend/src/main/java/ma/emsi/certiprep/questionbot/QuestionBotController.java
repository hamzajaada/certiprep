package ma.emsi.certiprep.questionbot;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/** Générateur de questions : réservé au rôle ADMIN (/api/admin/**) */
@RestController
@RequestMapping("/api/admin/question-bot")
public class QuestionBotController {

    public record GenerateRequest(
            @NotBlank(message = "L'examen est obligatoire.") String examCode,
            @Min(value = 1, message = "Entre 1 et 10 questions.")
            @Max(value = 10, message = "Entre 1 et 10 questions.") int count) {
    }

    private final QuestionBotService bot;

    public QuestionBotController(QuestionBotService bot) {
        this.bot = bot;
    }

    @GetMapping("/status")
    public Map<String, Object> status() {
        return Map.of("enabled", bot.isEnabled(), "model", bot.model());
    }

    @PostMapping("/generate")
    public List<QuestionDraftDto> generate(@Valid @RequestBody GenerateRequest req) {
        return bot.generate(req.examCode(), req.count());
    }

    @GetMapping("/drafts")
    public List<QuestionDraftDto> drafts(@RequestParam("exam") String exam) {
        return bot.drafts(exam);
    }

    @PostMapping("/drafts/{id}/publish")
    public Map<String, Long> publish(@PathVariable Long id) {
        return Map.of("questionId", bot.publish(id));
    }

    @DeleteMapping("/drafts/{id}")
    public void delete(@PathVariable Long id) {
        bot.delete(id);
    }
}
