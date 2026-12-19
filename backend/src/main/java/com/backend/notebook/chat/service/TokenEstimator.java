package com.backend.notebook.chat.service;

import org.springframework.stereotype.Component;

@Component
public class TokenEstimator {

    private static final int CHARS_PER_TOKEN = 4;

    public int estimate(String text) {
        if (text == null || text.isEmpty()) {
            return 0;
        }
        return (text.length() + CHARS_PER_TOKEN - 1) / CHARS_PER_TOKEN;
    }

    public String truncateToTokens(String text, int maxTokens) {
        if (text == null) {
            return "";
        }
        int maxChars = maxTokens * CHARS_PER_TOKEN;
        return text.length() <= maxChars ? text : text.substring(0, maxChars);
    }
}
