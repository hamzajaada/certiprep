package ma.emsi.certiprep.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record ProfileRequest(
        @NotBlank(message = "Le nom est obligatoire.") String fullName,
        @NotBlank(message = "L'email est obligatoire.") @Email(message = "Adresse email invalide.") String email,
        String currentPassword,
        String newPassword) {
}
