package ma.emsi.certiprep.questionbot;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface QuestionDraftRepository extends JpaRepository<QuestionDraft, Long> {
    List<QuestionDraft> findByExamCodeOrderByIdDesc(String examCode);
}
