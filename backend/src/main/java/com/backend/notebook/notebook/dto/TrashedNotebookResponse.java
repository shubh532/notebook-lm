package com.backend.notebook.notebook.dto;

import com.backend.notebook.notebook.entity.Notebook;

import java.time.Duration;
import java.time.Instant;
import java.util.UUID;

public record TrashedNotebookResponse(
        UUID id,
        String title,
        String description,
        Instant createdAt,
        Instant updatedAt,
        Instant deletedAt,
        Instant purgeAt
) {
    public static TrashedNotebookResponse from(Notebook notebook, Duration retention) {
        return new TrashedNotebookResponse(
                notebook.getId(),
                notebook.getTitle(),
                notebook.getDescription(),
                notebook.getCreatedAt(),
                notebook.getUpdatedAt(),
                notebook.getDeletedAt(),
                notebook.getDeletedAt().plus(retention)
        );
    }
}
