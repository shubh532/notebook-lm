package com.backend.notebook.notebook.repository;

import com.backend.notebook.notebook.entity.Notebook;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface NotebookRepository extends JpaRepository<Notebook, UUID> {

    List<Notebook> findAllByUserIdAndDeletedAtIsNullOrderByUpdatedAtDesc(UUID userId);

    List<Notebook> findAllByUserIdAndDeletedAtIsNotNullOrderByDeletedAtDesc(UUID userId);

    Optional<Notebook> findByIdAndUserIdAndDeletedAtIsNull(UUID id, UUID userId);

    Optional<Notebook> findByIdAndUserIdAndDeletedAtIsNotNull(UUID id, UUID userId);

    @Query("select n.id from Notebook n where n.deletedAt is not null and n.deletedAt < :cutoff")
    List<UUID> findIdsDeletedBefore(@Param("cutoff") Instant cutoff);

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("""
            delete from Message m where m.conversation.id in
            (select c.id from Conversation c where c.notebook.id = :notebookId)
            """)
    int deleteMessagesByNotebookId(@Param("notebookId") UUID notebookId);

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("delete from Conversation c where c.notebook.id = :notebookId")
    int deleteConversationsByNotebookId(@Param("notebookId") UUID notebookId);
}
