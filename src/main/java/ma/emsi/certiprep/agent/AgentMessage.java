package ma.emsi.certiprep.agent;

import jakarta.persistence.*;
import java.time.Instant;

/** Une demande de l'administrateur et la réponse de l'agent */
@Entity
@Table(name = "agent_messages")
public class AgentMessage {

    public enum Status { PROPOSED, APPLIED, FAILED }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "conversation_id", nullable = false)
    private Long conversationId;

    @Column(nullable = false, length = 4000)
    private String task;

    @Column(columnDefinition = "TEXT")
    private String summary;

    @Column(length = 500)
    private String error;

    /** Fichiers proposés (chemin, avant, après) au format JSON */
    @Column(columnDefinition = "LONGTEXT")
    private String changes;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Status status;

    @Column(nullable = false)
    private Instant createdAt;

    public Long getId() { return id; }
    public Long getConversationId() { return conversationId; }
    public void setConversationId(Long conversationId) { this.conversationId = conversationId; }
    public String getTask() { return task; }
    public void setTask(String task) { this.task = task; }
    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }
    public String getError() { return error; }
    public void setError(String error) { this.error = error; }
    public String getChanges() { return changes; }
    public void setChanges(String changes) { this.changes = changes; }
    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
