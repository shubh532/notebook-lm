package com.backend.notebook.notebook.dto;

import com.backend.notebook.notebook.entity.Notebook;

import java.time.Instant;
import java.util.UUID;

public record NotebookResponse(
        UUID id,
        String title,
        String description,
        Instant createdAt,
        Instant updatedAt
) {
    public static NotebookResponse from(Notebook notebook) {
        return new NotebookResponse(
                notebook.getId(),
                notebook.getTitle(),
                notebook.getDescription(),
                notebook.getCreatedAt(),
                notebook.getUpdatedAt()
        );
    }
}
