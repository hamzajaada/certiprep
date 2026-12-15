package ma.emsi.certiprep.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "user_answers")
public class UserAnswer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "attempt_id")
    private Attempt attempt;

    /** Identifiant de la question (sans clé étrangère : l'historique reste lisible si la question change) */
    @Column(nullable = false)
    private Long questionId;

    /** Lettres cochées, ex. "a,c" */
    @Column(length = 50)
    private String selectedChoiceIds = "";

    private boolean marked;

    private boolean correct;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Attempt getAttempt() { return attempt; }
    public void setAttempt(Attempt attempt) { this.attempt = attempt; }
    public Long getQuestionId() { return questionId; }
    public void setQuestionId(Long questionId) { this.questionId = questionId; }
    public String getSelectedChoiceIds() { return selectedChoiceIds; }
    public void setSelectedChoiceIds(String selectedChoiceIds) { this.selectedChoiceIds = selectedChoiceIds; }
    public boolean isMarked() { return marked; }
    public void setMarked(boolean marked) { this.marked = marked; }
    public boolean isCorrect() { return correct; }
    public void setCorrect(boolean correct) { this.correct = correct; }
}
