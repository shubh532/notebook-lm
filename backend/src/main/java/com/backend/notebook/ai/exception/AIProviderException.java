package com.backend.notebook.ai.exception;

import lombok.Getter;

@Getter
public class AIProviderException extends RuntimeException {

    public enum Kind {
        RATE_LIMITED,
        TIMEOUT,
        UNAVAILABLE,
        INVALID_RESPONSE
    }

    private final Kind kind;

    public AIProviderException(Kind kind, String message, Throwable cause) {
        super(message, cause);
        this.kind = kind;
    }

    public AIProviderException(Kind kind, String message) {
        this(kind, message, null);
    }
}
