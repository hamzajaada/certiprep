package ma.emsi.certiprep.service;

import ma.emsi.certiprep.dto.*;
import ma.emsi.certiprep.entity.Role;
import ma.emsi.certiprep.entity.User;
import ma.emsi.certiprep.exception.ApiException;
import ma.emsi.certiprep.repository.UserRepository;
import ma.emsi.certiprep.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final Mapper mapper;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService, Mapper mapper) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.mapper = mapper;
    }

    /** BF01 : inscription. Un nouvel inscrit a toujours le rôle USER. */
    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String email = req.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw ApiException.conflict("Un compte existe déjà avec cet email.");
        }
        User user = new User();
        user.setFullName(req.fullName().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(req.password()));
        user.setRole(Role.USER);
        userRepository.save(user);
        return new AuthResponse(jwtService.generateToken(user), mapper.user(user));
    }

    /** BF02 : connexion */
    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        User user = userRepository.findByEmailIgnoreCase(req.email().trim())
                .filter(u -> passwordEncoder.matches(req.password(), u.getPassword()))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Email ou mot de passe incorrect."));
        return new AuthResponse(jwtService.generateToken(user), mapper.user(user));
    }

    @Transactional(readOnly = true)
    public UserDto me(Long userId) {
        return mapper.user(find(userId));
    }

    /** BF12 : modification du profil (nom, email, mot de passe) */
    @Transactional
    public UserDto updateProfile(Long userId, ProfileRequest req) {
        User user = find(userId);
        String email = req.email().trim().toLowerCase();
        userRepository.findByEmailIgnoreCase(email)
                .filter(other -> !other.getId().equals(userId))
                .ifPresent(other -> { throw ApiException.conflict("Cet email est déjà utilisé."); });

        user.setFullName(req.fullName().trim());
        user.setEmail(email);
        if (req.newPassword() != null && !req.newPassword().isBlank()) {
            if (req.currentPassword() == null || !passwordEncoder.matches(req.currentPassword(), user.getPassword())) {
                throw ApiException.badRequest("Le mot de passe actuel est incorrect.");
            }
            if (req.newPassword().length() < 6) {
                throw ApiException.badRequest("Le nouveau mot de passe doit contenir au moins 6 caractères.");
            }
            user.setPassword(passwordEncoder.encode(req.newPassword()));
        }
        return mapper.user(user);
    }

    private User find(Long id) {
        return userRepository.findById(id).orElseThrow(() -> ApiException.notFound("Utilisateur introuvable."));
    }
}
