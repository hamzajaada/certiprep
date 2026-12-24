package ma.emsi.certiprep.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

import java.time.LocalDate;

public record ExamRequest(
        @NotBlank(message = "Le code est obligatoire.") String code,
        @NotBlank(message = "Le fournisseur est obligatoire.") String vendorId,
        @NotBlank(message = "Le titre est obligatoire.") String title,
        String family,
        @Min(value = 1, message = "La durée doit être positive.") int durationMinutes,
        @Min(value = 1, message = "Score de réussite entre 1 et 100.")
        @Max(value = 100, message = "Score de réussite entre 1 et 100.") int passingScore,
        LocalDate updatedAt,
        boolean popular) {
}
