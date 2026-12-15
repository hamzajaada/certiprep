package ma.emsi.certiprep.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

import java.util.List;

public record QuestionRequest(
        @NotBlank(message = "L'examen est obligatoire.") String examCode,
        @NotBlank(message = "Le texte de la question est obligatoire.") String text,
        String explanation,
        @NotEmpty(message = "Ajoutez des choix.")
        @Size(min = 2, max = 6, message = "Une question a entre 2 et 6 choix.") List<@Valid ChoiceRequest> choices) {

    public record ChoiceRequest(@NotBlank(message = "Un choix est vide.") String label, boolean correct) {
    }
}
