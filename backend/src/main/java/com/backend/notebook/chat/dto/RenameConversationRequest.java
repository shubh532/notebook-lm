package com.backend.notebook.chat.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RenameConversationRequest(

        @NotBlank(message = "Please provide a title")
        @Size(max = 255, message = "Title must be at most 255 characters")
        String title
) {
}
