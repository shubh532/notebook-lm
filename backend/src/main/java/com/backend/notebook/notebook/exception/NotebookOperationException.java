package com.backend.notebook.notebook.exception;

public class NotebookOperationException extends RuntimeException {
    public NotebookOperationException(String message, Throwable cause) {
        super(message, cause);
    }
}
