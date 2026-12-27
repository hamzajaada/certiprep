package ma.emsi.certiprep.questionbot;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/** Question générée par l'agent, en attente de validation par un administrateur (non visible des candidats) */
@Entity
@Table(name = "question_drafts")
public class QuestionDraft {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "exam_code", nullable = false, length = 30)
    private String examCode;

    @Column(nullable = false, length = 2000)
    private String text;

    @Column(length = 2000)
    private String explanation;

    /** JSON : [{"label":"...","correct":true}, ...] */
    @Column(name = "choices_json", nullable = false, length = 6000)
    private String choicesJson;

    @Column(name = "source_url", nullable = false, length = 500)
    private String sourceUrl;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getExamCode() { return examCode; }
    public void setExamCode(String examCode) { this.examCode = examCode; }
    public String getText() { return text; }
    public void setText(String text) { this.text = text; }
    public String getExplanation() { return explanation; }
    public void setExplanation(String explanation) { this.explanation = explanation; }
    public String getChoicesJson() { return choicesJson; }
    public void setChoicesJson(String choicesJson) { this.choicesJson = choicesJson; }
    public String getSourceUrl() { return sourceUrl; }
    public void setSourceUrl(String sourceUrl) { this.sourceUrl = sourceUrl; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
