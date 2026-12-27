package ma.emsi.certiprep.agent;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import ma.emsi.certiprep.exception.ApiException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/** Enregistre les conversations avec l'agent dans la base de données */
@Service
public class AgentHistoryService {

    public record ConversationDto(Long id, String title, Instant updatedAt) {
    }

    public record MessageDto(Long id, String task, String summary, String error, String status,
                             List<AgentService.Change> changes) {
    }

    public record Reply(Long conversationId, MessageDto message) {
    }

    /** Nombre d'échanges précédents rappelés au modèle */
    private static final int HISTORY_SIZE = 6;

    private final AgentService agent;
    private final AgentConversationRepository conversations;
    private final AgentMessageRepository messages;
    private final ObjectMapper json;

    public AgentHistoryService(AgentService agent, AgentConversationRepository conversations,
                               AgentMessageRepository messages, ObjectMapper json) {
        this.agent = agent;
        this.conversations = conversations;
        this.messages = messages;
        this.json = json;
    }

    public List<ConversationDto> list(Long userId) {
        return conversations.findByUserIdOrderByUpdatedAtDesc(userId).stream()
                .map(c -> new ConversationDto(c.getId(), c.getTitle(), c.getUpdatedAt()))
                .toList();
    }

    public List<MessageDto> messages(Long userId, Long conversationId) {
        owned(userId, conversationId);
        return messages.findByConversationIdOrderById(conversationId).stream().map(this::dto).toList();
    }

    public Reply send(Long userId, Long conversationId, String task) {
        AgentConversation conversation = conversationId == null ? create(userId, task) : owned(userId, conversationId);
        AgentMessage message = new AgentMessage();
        message.setConversationId(conversation.getId());
        message.setTask(task);
        message.setCreatedAt(Instant.now());
        try {
            AgentService.Result result = agent.propose(task, history(conversation.getId()));
            message.setSummary(result.summary());
            message.setChanges(json.writeValueAsString(result.changes()));
            message.setStatus(AgentMessage.Status.PROPOSED);
        } catch (ApiException e) {
            // L'échec est aussi gardé dans la conversation
            message.setError(e.getMessage());
            message.setStatus(AgentMessage.Status.FAILED);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException(e);
        }
        messages.save(message);
        conversation.setUpdatedAt(Instant.now());
        conversations.save(conversation);
        return new Reply(conversation.getId(), dto(message));
    }

    public synchronized void apply(Long userId, Long messageId) {
        AgentMessage message = ownedMessage(userId, messageId, AgentMessage.Status.PROPOSED);
        List<AgentService.Change> changes = changes(message);
        agent.checkCanApply(changes);
        // Statut enregistré avant d'écrire : en cas d'erreur à mi-chemin, "Annuler" reste possible
        message.setStatus(AgentMessage.Status.APPLIED);
        messages.save(message);
        agent.write(changes);
    }

    public synchronized void undo(Long userId, Long messageId) {
        AgentMessage message = ownedMessage(userId, messageId, AgentMessage.Status.APPLIED);
        agent.revert(changes(message));
        message.setStatus(AgentMessage.Status.PROPOSED);
        messages.save(message);
    }

    @Transactional
    public void delete(Long userId, Long conversationId) {
        AgentConversation conversation = owned(userId, conversationId);
        messages.deleteByConversationId(conversationId);
        conversations.delete(conversation);
    }

    private AgentConversation create(Long userId, String task) {
        AgentConversation c = new AgentConversation();
        c.setUserId(userId);
        String title = task.strip().replaceAll("\\s+", " ");
        c.setTitle(title.length() > 80 ? title.substring(0, 80) + "…" : title);
        c.setUpdatedAt(Instant.now());
        return conversations.save(c);
    }

    /** Résumé des échanges précédents, pour que "change la couleur" soit compris */
    private String history(Long conversationId) {
        List<AgentMessage> all = messages.findByConversationIdOrderById(conversationId).stream()
                .filter(m -> m.getStatus() != AgentMessage.Status.FAILED)
                .toList();
        List<String> lines = new ArrayList<>();
        for (AgentMessage m : all.subList(Math.max(0, all.size() - HISTORY_SIZE), all.size())) {
            String files = String.join(", ", changes(m).stream().map(AgentService.Change::path).toList());
            lines.add("- Demande : " + m.getTask() + "\n  Réponse : " + m.getSummary()
                    + "\n  Fichiers : " + files
                    + (m.getStatus() == AgentMessage.Status.APPLIED ? " (appliqué)" : " (non appliqué)"));
        }
        return String.join("\n", lines);
    }

    private AgentConversation owned(Long userId, Long conversationId) {
        return conversations.findByIdAndUserId(conversationId, userId)
                .orElseThrow(() -> ApiException.notFound("Conversation introuvable."));
    }

    private AgentMessage ownedMessage(Long userId, Long messageId, AgentMessage.Status expected) {
        AgentMessage message = messages.findById(messageId)
                .orElseThrow(() -> ApiException.notFound("Conversation introuvable."));
        owned(userId, message.getConversationId());
        if (message.getStatus() != expected) throw ApiException.conflict("Cette proposition n'est plus disponible.");
        return message;
    }

    private List<AgentService.Change> changes(AgentMessage message) {
        if (message.getChanges() == null) return List.of();
        try {
            return json.readValue(message.getChanges(), new TypeReference<>() {
            });
        } catch (JsonProcessingException e) {
            throw new IllegalStateException(e);
        }
    }

    private MessageDto dto(AgentMessage m) {
        return new MessageDto(m.getId(), m.getTask(), m.getSummary(), m.getError(), m.getStatus().name(), changes(m));
    }
}
