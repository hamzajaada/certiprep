package ma.emsi.certiprep.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

import java.util.List;

public record CertificationRequest(
        @NotBlank(message = "L'identifiant est obligatoire.")
        @Pattern(regexp = "[a-z0-9-]+", message = "Identifiant : minuscules, chiffres et tirets uniquement.") String id,
        @NotBlank(message = "Le fournisseur est obligatoire.") String vendorId,
        @NotBlank(message = "Le nom est obligatoire.") String name,
        @NotBlank(message = "Le niveau est obligatoire.") String level,
        String description,
        List<String> examCodes) {
}
