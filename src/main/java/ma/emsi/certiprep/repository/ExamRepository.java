package ma.emsi.certiprep.repository;

import ma.emsi.certiprep.entity.Exam;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ExamRepository extends JpaRepository<Exam, String> {
    List<Exam> findByVendorIdOrderByFamilyAscCodeAsc(String vendorId);
    List<Exam> findByPopularTrueOrderByCodeAsc();
    List<Exam> findAllByOrderByVendorIdAscCodeAsc();
    long countByVendorId(String vendorId);

    @Query("SELECT e FROM Exam e WHERE LOWER(e.code) LIKE LOWER(CONCAT('%', :t, '%')) OR LOWER(e.title) LIKE LOWER(CONCAT('%', :t, '%')) ORDER BY e.code")
    List<Exam> search(@Param("t") String term);
}
