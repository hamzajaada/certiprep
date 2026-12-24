package ma.emsi.certiprep.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record VendorRequest(
        @NotBlank(message = "L'identifiant est obligatoire.")
        @Pattern(regexp = "[a-z0-9-]+", message = "Identifiant : minuscules, chiffres et tirets uniquement.") String id,
        @NotBlank(message = "Le nom est obligatoire.") String name,
        @JsonProperty("short") String shortName,
        String color,
        String description) {
}
