package com.backend.notebook.chat.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SendMessageRequest(

        @NotBlank(message = "Message cannot be empty")
        @Size(max = 10000, message = "Message must be at most 10000 characters")
        String content
) {
}
