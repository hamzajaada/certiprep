package ma.emsi.certiprep.agent;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import ma.emsi.certiprep.exception.ApiException;
import ma.emsi.certiprep.repository.UserRepository;
import ma.emsi.certiprep.security.AuthUser;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.net.InetAddress;
import java.net.UnknownHostException;
import java.util.List;
import java.util.Map;

/** Agent de code. Réservé au rôle ADMIN (/api/admin/**) et à cette machine ou, sur option, au réseau local. */
@RestController
@RequestMapping("/api/admin/agent")
public class AgentController {

    public record TaskRequest(
            Long conversationId,
            @NotBlank(message = "Décrivez la tâche.") @Size(max = 4000, message = "La description est trop longue.") String task) {
    }

    /** Secret livré avec le projet, visible sur GitHub */
    private static final String PUBLIC_SECRET = "certiprep-pfa-cle-secrete-jwt-2026-a-changer-en-production";

    private final AgentService agent;
    private final AgentHistoryService history;
    private final UserRepository users;
    private final PasswordEncoder passwords;
    private final boolean allowRemote;
    private final String jwtSecret;

    public AgentController(AgentService agent, AgentHistoryService history, UserRepository users, PasswordEncoder passwords,
                           @Value("${app.agent.allow-remote}") boolean allowRemote,
                           @Value("${app.jwt.secret}") String jwtSecret) {
        this.agent = agent;
        this.history = history;
        this.users = users;
        this.passwords = passwords;
        this.allowRemote = allowRemote;
        this.jwtSecret = jwtSecret;
    }

    @GetMapping
    public Map<String, Object> status(HttpServletRequest http) {
        return Map.of("enabled", agent.isEnabled() && isAllowed(http), "model", agent.model());
    }

    @GetMapping("/conversations")
    public List<AgentHistoryService.ConversationDto> conversations(@AuthenticationPrincipal AuthUser me,
                                                                   HttpServletRequest http) {
        check(http);
        return history.list(me.id());
    }

    @GetMapping("/conversations/{id}")
    public List<AgentHistoryService.MessageDto> messages(@AuthenticationPrincipal AuthUser me, @PathVariable Long id,
                                                         HttpServletRequest http) {
        check(http);
        return history.messages(me.id(), id);
    }

    @DeleteMapping("/conversations/{id}")
    public void delete(@AuthenticationPrincipal AuthUser me, @PathVariable Long id, HttpServletRequest http) {
        check(http);
        history.delete(me.id(), id);
    }

    @PostMapping("/messages")
    public AgentHistoryService.Reply send(@AuthenticationPrincipal AuthUser me, @Valid @RequestBody TaskRequest req,
                                          HttpServletRequest http) {
        check(http);
        return history.send(me.id(), req.conversationId(), req.task());
    }

    @PostMapping("/messages/{id}/apply")
    public void apply(@AuthenticationPrincipal AuthUser me, @PathVariable Long id, HttpServletRequest http) {
        check(http);
        history.apply(me.id(), id);
    }

    @PostMapping("/messages/{id}/undo")
    public void undo(@AuthenticationPrincipal AuthUser me, @PathVariable Long id, HttpServletRequest http) {
        check(http);
        history.undo(me.id(), id);
    }

    private void check(HttpServletRequest http) {
        if (!agent.isEnabled() || !isAllowed(http)) {
            throw ApiException.forbidden("L'agent est désactivé.");
        }
    }

    /** Ce PC toujours ; les autres PC du réseau seulement si activé et si les identifiants publics ont été changés */
    private boolean isAllowed(HttpServletRequest http) {
        if (isLocal(http)) return true;
        if (!allowRemote || PUBLIC_SECRET.equals(jwtSecret) || !isPrivateNetwork(http)) return false;
        return users.findByEmailIgnoreCase("admin@certiprep.ma")
                .map(admin -> !passwords.matches("admin123", admin.getPassword()))
                .orElse(true);
    }

    /** Adresses d'un réseau local (192.168.x, 10.x, 172.16-31.x), jamais d'Internet */
    private static boolean isPrivateNetwork(HttpServletRequest http) {
        if (http.getHeader("X-Forwarded-For") != null || http.getHeader("X-Real-IP") != null) return false;
        try {
            return InetAddress.getByName(http.getRemoteAddr()).isSiteLocalAddress();
        } catch (UnknownHostException e) {
            return false;
        }
    }

    private static boolean isLocal(HttpServletRequest http) {
        // Derrière un proxy, toutes les requêtes semblent locales : on refuse
        if (http.getHeader("X-Forwarded-For") != null || http.getHeader("X-Real-IP") != null) return false;
        try {
            return InetAddress.getByName(http.getRemoteAddr()).isLoopbackAddress();
        } catch (UnknownHostException e) {
            return false;
        }
    }
}
