package com.backend.notebook.chat.repository;

import com.backend.notebook.chat.entity.Message;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public interface MessageRepository extends JpaRepository<Message, UUID> {

    Page<Message> findByConversationId(UUID conversationId, Pageable pageable);

    long countByConversationId(UUID conversationId);

    @Query("""
            select count(m) from Message m
            where m.conversation.id = :conversationId
              and m.role <> com.backend.notebook.chat.entity.MessageRole.SYSTEM
              and (m.createdAt > :afterCreatedAt or (m.createdAt = :afterCreatedAt and m.id > :afterId))
            """)
    long countPromptEligibleAfter(
            @Param("conversationId") UUID conversationId,
            @Param("afterCreatedAt") Instant afterCreatedAt,
            @Param("afterId") UUID afterId);

    @Query("""
            select m from Message m
            where m.conversation.id = :conversationId
              and m.role <> com.backend.notebook.chat.entity.MessageRole.SYSTEM
              and (m.createdAt > :afterCreatedAt or (m.createdAt = :afterCreatedAt and m.id > :afterId))
            order by m.createdAt asc, m.id asc
            """)
    List<Message> findPromptEligibleAfterAsc(
            @Param("conversationId") UUID conversationId,
            @Param("afterCreatedAt") Instant afterCreatedAt,
            @Param("afterId") UUID afterId,
            Pageable pageable);

    @Query("""
            select m from Message m
            where m.conversation.id = :conversationId
              and m.role <> com.backend.notebook.chat.entity.MessageRole.SYSTEM
              and (m.createdAt > :afterCreatedAt or (m.createdAt = :afterCreatedAt and m.id > :afterId))
              and m.createdAt < :before
            order by m.createdAt desc, m.id desc
            """)
    List<Message> findRecentPromptEligibleDesc(
            @Param("conversationId") UUID conversationId,
            @Param("afterCreatedAt") Instant afterCreatedAt,
            @Param("afterId") UUID afterId,
            @Param("before") Instant before,
            Pageable pageable);

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("delete from Message m where m.conversation.id = :conversationId")
    int deleteAllByConversationId(@Param("conversationId") UUID conversationId);
}
