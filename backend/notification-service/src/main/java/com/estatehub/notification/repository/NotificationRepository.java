package com.estatehub.notification.repository;

import com.estatehub.notification.model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    @Query("SELECT n FROM Notification n WHERE (n.recipientUserId = :userId OR (:email IS NOT NULL AND LOWER(n.recipientEmail) = LOWER(:email))) ORDER BY n.createdAt DESC")
    List<Notification> findForRecipient(@Param("userId") Long userId, @Param("email") String email);

    @Query("SELECT n FROM Notification n WHERE n.read = false AND (n.recipientUserId = :userId OR (:email IS NOT NULL AND LOWER(n.recipientEmail) = LOWER(:email))) ORDER BY n.createdAt DESC")
    List<Notification> findUnreadForRecipient(@Param("userId") Long userId, @Param("email") String email);

    @Query("SELECT COUNT(n) FROM Notification n WHERE n.read = false AND (n.recipientUserId = :userId OR (:email IS NOT NULL AND LOWER(n.recipientEmail) = LOWER(:email)))")
    long countUnreadForRecipient(@Param("userId") Long userId, @Param("email") String email);

    Optional<Notification> findByIdempotencyKey(String idempotencyKey);

    List<Notification> findTop100ByOrderByCreatedAtDesc();
}
