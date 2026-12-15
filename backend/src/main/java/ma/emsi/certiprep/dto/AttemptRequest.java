package ma.emsi.certiprep.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;
import java.util.List;

/** Ce que le front envoie à la fin d'une session. Le score est calculé par le serveur. */
public record AttemptRequest(
        @NotBlank String examCode,
        @NotNull String mode,
        Instant startedAt,
        List<Long> questionOrder,
        List<AnswerRequest> answers) {

    public record AnswerRequest(Long questionId, List<String> selected, boolean marked) {
    }
}
