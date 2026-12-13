package com.backend.notebook.notebook.exception;

public class NotebookNotFoundException extends RuntimeException {
    public NotebookNotFoundException() {
        super("Notebook not found");
    }
}
