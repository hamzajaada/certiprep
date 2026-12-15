package ma.emsi.certiprep.repository;

import ma.emsi.certiprep.entity.Attempt;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AttemptRepository extends JpaRepository<Attempt, Long> {
    List<Attempt> findByUserIdOrderByFinishedAtDesc(Long userId);
    List<Attempt> findTop10ByOrderByFinishedAtDesc();
    List<Attempt> findByExamCode(String examCode);
    List<Attempt> findByUserId(Long userId);
}
