package com.linkedin.repository;
import com.linkedin.entity.Post;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
@Repository
public interface PostRepository extends JpaRepository<Post, Long> {
    Page<Post> findByPublishedTrueOrderByCreatedAtDesc(Pageable pageable);
    List<Post> findByAuthorIdAndPublishedTrueOrderByCreatedAtDesc(Long authorId);
    @Query("SELECT p FROM Post p WHERE p.author.id IN :ids AND p.published=true ORDER BY p.createdAt DESC")
    Page<Post> findFeedPosts(@Param("ids") List<Long> userIds, Pageable pageable);
}
