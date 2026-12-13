package com.backend.notebook.notebook.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateNotebookRequest(

        @NotBlank(message = "Please provide notebook title")
        @Size(max = 255, message = "Title must be at most 255 characters")
        String title,

        @Size(max = 500, message = "Description must be at most 500 characters")
        String description
) {
}
