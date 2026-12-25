package ma.emsi.certiprep.repository;

import ma.emsi.certiprep.entity.Certification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CertificationRepository extends JpaRepository<Certification, String> {
    List<Certification> findByVendorIdOrderByNameAsc(String vendorId);
    long countByVendorId(String vendorId);
    List<Certification> findByNameContainingIgnoreCase(String term);

    @Query("SELECT c FROM Certification c JOIN c.exams e WHERE e.code = :code ORDER BY c.name")
    List<Certification> findByExamCode(@Param("code") String code);

    @Modifying
    @Query(value = "DELETE FROM certification_exams WHERE exam_code = :code", nativeQuery = true)
    void unlinkExam(@Param("code") String code);
}
