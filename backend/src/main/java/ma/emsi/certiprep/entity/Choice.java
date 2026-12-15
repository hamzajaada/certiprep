package ma.emsi.certiprep.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "choices")
public class Choice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 1000)
    private String label;

    private boolean correct;

    /** 0 = a, 1 = b, 2 = c... (la lettre affichée est calculée à partir de la position) */
    private int position;

    @ManyToOne(optional = false)
    @JoinColumn(name = "question_id")
    private Question question;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getLabel() { return label; }
    public void setLabel(String label) { this.label = label; }
    public boolean isCorrect() { return correct; }
    public void setCorrect(boolean correct) { this.correct = correct; }
    public int getPosition() { return position; }
    public void setPosition(int position) { this.position = position; }
    public Question getQuestion() { return question; }
    public void setQuestion(Question question) { this.question = question; }

    /** Lettre de la réponse : a, b, c... */
    public String getLetter() {
        return String.valueOf((char) ('a' + position));
    }
}
