package com.backend.notebook.chat.repository;

import com.backend.notebook.chat.entity.Conversation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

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
}
