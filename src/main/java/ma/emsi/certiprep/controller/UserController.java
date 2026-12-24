package ma.emsi.certiprep.controller;

import jakarta.validation.Valid;
import ma.emsi.certiprep.dto.ExamDto;
import ma.emsi.certiprep.dto.ProfileRequest;
import ma.emsi.certiprep.dto.UserDto;
import ma.emsi.certiprep.security.AuthUser;
import ma.emsi.certiprep.service.AuthService;
import ma.emsi.certiprep.service.FavoriteService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Compte de l'utilisateur connecté : profil et favoris */
@RestController
@RequestMapping("/api/users/me")
public class UserController {

    private final AuthService authService;
    private final FavoriteService favoriteService;

    public UserController(AuthService authService, FavoriteService favoriteService) {
        this.authService = authService;
        this.favoriteService = favoriteService;
    }

    @PutMapping
    public UserDto updateProfile(@AuthenticationPrincipal AuthUser me, @Valid @RequestBody ProfileRequest req) {
        return authService.updateProfile(me.id(), req);
    }

    @GetMapping("/favorites")
    public List<ExamDto> favorites(@AuthenticationPrincipal AuthUser me) {
        return favoriteService.list(me.id());
    }

    @PostMapping("/favorites/{code}")
    public List<String> addFavorite(@AuthenticationPrincipal AuthUser me, @PathVariable String code) {
        return favoriteService.add(me.id(), code);
    }

    @DeleteMapping("/favorites/{code}")
    public List<String> removeFavorite(@AuthenticationPrincipal AuthUser me, @PathVariable String code) {
        return favoriteService.remove(me.id(), code);
    }
}
