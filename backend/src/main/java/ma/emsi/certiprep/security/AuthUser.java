package ma.emsi.certiprep.security;

/** Utilisateur connecté, récupéré dans les contrôleurs avec @AuthenticationPrincipal */
public record AuthUser(Long id, String email, String role) {
}
