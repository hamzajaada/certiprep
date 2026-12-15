package ma.emsi.certiprep.controller;

import jakarta.validation.Valid;
import ma.emsi.certiprep.dto.AttemptDto;
import ma.emsi.certiprep.dto.AttemptRequest;
import ma.emsi.certiprep.dto.UserStatsDto;
import ma.emsi.certiprep.security.AuthUser;
import ma.emsi.certiprep.service.AttemptService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/attempts")
public class AttemptController {

    private final AttemptService attemptService;

    public AttemptController(AttemptService attemptService) {
        this.attemptService = attemptService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AttemptDto submit(@AuthenticationPrincipal AuthUser me, @Valid @RequestBody AttemptRequest req) {
        return attemptService.submit(me.id(), req);
    }

    @GetMapping
    public List<AttemptDto> mine(@AuthenticationPrincipal AuthUser me) {
        return attemptService.mine(me.id());
    }

    @GetMapping("/stats")
    public UserStatsDto stats(@AuthenticationPrincipal AuthUser me) {
        return attemptService.stats(me.id());
    }

    @GetMapping("/{id}")
    public AttemptDto get(@AuthenticationPrincipal AuthUser me, @PathVariable Long id) {
        return attemptService.get(me.id(), "ADMIN".equals(me.role()), id);
    }
}
