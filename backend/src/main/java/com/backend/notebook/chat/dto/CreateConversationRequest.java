package com.backend.notebook.chat.dto;

import jakarta.validation.constraints.Size;

public record CreateConversationRequest(

        @Size(max = 255, message = "Title must be at most 255 characters")
        String title
) {
}
