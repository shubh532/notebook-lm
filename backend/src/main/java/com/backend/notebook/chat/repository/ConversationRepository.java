package com.backend.notebook.chat.repository;

import com.backend.notebook.chat.entity.Conversation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ConversationRepository extends JpaRepository<Conversation, UUID> {

    @Query("""
            select c from Conversation c
            where c.notebook.id = :notebookId
              and c.notebook.user.id = :userId
              and c.notebook.deletedAt is null
            order by c.updatedAt desc
            """)
    List<Conversation> findAllForNotebook(@Param("notebookId") UUID notebookId,@Param("userId") UUID userId);

    @Query("""
            select c from Conversation c
            where c.id = :id
              and c.notebook.id = :notebookId
              and c.notebook.user.id = :userId
              and c.notebook.deletedAt is null
            """)
    Optional<Conversation> findOwned(
            @Param("id") UUID id,
            @Param("notebookId") UUID notebookId,
            @Param("userId") UUID userId);

    @Transactional
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("""
            update Conversation c
            set c.summary = :summary,
                c.summarizedMessageId = :summarizedMessageId,
                c.summaryUpdatedAt = :now,
                c.summaryVersion = c.summaryVersion + 1
            where c.id = :id and c.summaryVersion = :expectedVersion
            """)
    int advanceSummary(
            @Param("id") UUID id,
            @Param("expectedVersion") int expectedVersion,
            @Param("summary") String summary,
            @Param("summarizedMessageId") UUID summarizedMessageId,
            @Param("now") Instant now);

    @Transactional
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("""
            update Conversation c
            set c.summary = null,
                c.summarizedMessageId = null,
                c.summaryUpdatedAt = null,
                c.summaryVersion = c.summaryVersion + 1
            where c.id = :id
            """)
    int resetSummary(@Param("id") UUID id);

    @Transactional
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("update Conversation c set c.title = :newTitle where c.id = :id and c.title = :expectedTitle")
    int updateTitleIfCurrent(
            @Param("id") UUID id,
            @Param("expectedTitle") String expectedTitle,
            @Param("newTitle") String newTitle);
}
