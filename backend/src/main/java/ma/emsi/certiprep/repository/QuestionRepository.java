package ma.emsi.certiprep.repository;

import ma.emsi.certiprep.entity.Question;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface QuestionRepository extends JpaRepository<Question, Long> {
    List<Question> findByExamCodeOrderByPositionAscIdAsc(String examCode);
    long countByExamCode(String examCode);

    @Query("SELECT COALESCE(MAX(q.position), 0) FROM Question q WHERE q.exam.code = :code")
    int maxPosition(@Param("code") String code);
}
