package com.linkedin.repository;
import com.linkedin.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;
@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    @Query("SELECT u FROM User u WHERE LOWER(u.firstName) LIKE LOWER(CONCAT('%',:k,'%')) OR LOWER(u.lastName) LIKE LOWER(CONCAT('%',:k,'%')) OR LOWER(u.headline) LIKE LOWER(CONCAT('%',:k,'%'))")
    List<User> searchUsers(@Param("k") String keyword);
}
