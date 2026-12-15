package ma.emsi.certiprep.repository;

import ma.emsi.certiprep.entity.Role;
import ma.emsi.certiprep.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    long countByRole(Role role);
    List<User> findAllByOrderByCreatedAtDesc();

    @Modifying
    @Query(value = "DELETE FROM user_favorites WHERE exam_code = :code", nativeQuery = true)
    void removeExamFromAllFavorites(@Param("code") String code);
}
