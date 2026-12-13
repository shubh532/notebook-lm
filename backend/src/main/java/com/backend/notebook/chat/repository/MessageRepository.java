package com.backend.notebook.chat.repository;

import com.backend.notebook.chat.entity.Message;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface MessageRepository extends JpaRepository<Message, UUID> {

    List<Message> findAllByConversationIdOrderByCreatedAtAsc(UUID conversationId);

    long countByConversationId(UUID conversationId);

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("delete from Message m where m.conversation.id = :conversationId")
    int deleteAllByConversationId(@Param("conversationId") UUID conversationId);
}
