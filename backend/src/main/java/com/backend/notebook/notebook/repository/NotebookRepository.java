package com.backend.notebook.notebook.repository;

import com.backend.notebook.notebook.entity.Notebook;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface NotebookRepository extends JpaRepository<Notebook, UUID> {

    List<Notebook> findAllByUserIdOrderByUpdatedAtDesc(UUID userId);

    Optional<Notebook> findByIdAndUserId(UUID id, UUID userId);

    long deleteByIdAndUserId(UUID id, UUID userId);
}
