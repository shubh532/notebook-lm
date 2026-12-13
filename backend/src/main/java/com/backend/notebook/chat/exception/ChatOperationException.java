package com.backend.notebook.chat.exception;

public class ChatOperationException extends RuntimeException {
    public ChatOperationException(String message, Throwable cause) {
        super(message, cause);
    }
}
