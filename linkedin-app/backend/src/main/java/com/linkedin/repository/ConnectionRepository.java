package com.linkedin.repository;
import com.linkedin.entity.Connection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;
@Repository
public interface ConnectionRepository extends JpaRepository<Connection, Long> {
    Optional<Connection> findBySenderIdAndReceiverId(Long senderId, Long receiverId);
    @Query("SELECT c FROM Connection c WHERE (c.sender.id=:uid OR c.receiver.id=:uid) AND c.status='ACCEPTED'")
    List<Connection> findAcceptedConnections(@Param("uid") Long userId);
    @Query("SELECT c FROM Connection c WHERE c.receiver.id=:uid AND c.status='PENDING'")
    List<Connection> findPendingRequests(@Param("uid") Long userId);
    @Query("SELECT CASE WHEN c.sender.id=:uid THEN c.receiver.id ELSE c.sender.id END FROM Connection c WHERE (c.sender.id=:uid OR c.receiver.id=:uid) AND c.status='ACCEPTED'")
    List<Long> findConnectionIds(@Param("uid") Long userId);
    @Query("SELECT c FROM Connection c WHERE (c.sender.id=:u1 AND c.receiver.id=:u2) OR (c.sender.id=:u2 AND c.receiver.id=:u1)")
    Optional<Connection> findConnectionBetweenUsers(@Param("u1") Long u1, @Param("u2") Long u2);
    @Query("SELECT COUNT(c) FROM Connection c WHERE (c.sender.id=:uid OR c.receiver.id=:uid) AND c.status='ACCEPTED'")
    long countConnections(@Param("uid") Long userId);
}
