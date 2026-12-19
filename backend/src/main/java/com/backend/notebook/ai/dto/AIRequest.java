package com.backend.notebook.ai.dto;

import java.util.List;

public record AIRequest(
        String systemInstruction,
        List<AIMessage> messages,
        Integer maxOutputTokens
) {
}
