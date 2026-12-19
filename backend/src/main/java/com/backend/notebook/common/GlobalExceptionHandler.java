package com.backend.notebook.common;

import com.backend.notebook.ai.exception.AIProviderException;
import com.backend.notebook.auth.exception.EmailAlreadyUsedException;
import com.backend.notebook.auth.exception.InvalidCredentialsException;
import com.backend.notebook.auth.exception.InvalidRefreshTokenException;
import com.backend.notebook.auth.jwt.CookieService;
import com.backend.notebook.chat.exception.ChatOperationException;
import com.backend.notebook.chat.exception.ConversationNotFoundException;
import com.backend.notebook.notebook.exception.NotebookNotFoundException;
import com.backend.notebook.notebook.exception.NotebookOperationException;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import java.util.LinkedHashMap;
import java.util.Map;

@RestControllerAdvice
@RequiredArgsConstructor
public class GlobalExceptionHandler {

    private final CookieService cookieService;

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail handleValidation(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new LinkedHashMap<>();
        ex.getBindingResult().getFieldErrors()
                .forEach(e -> errors.putIfAbsent(e.getField(), e.getDefaultMessage()));

        ProblemDetail problem = ProblemDetail.forStatusAndDetail(
                HttpStatus.BAD_REQUEST, "Validation failed");
        problem.setProperty("errors", errors);
        return problem;
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ProblemDetail handleUnreadable() {
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Malformed request body");
    }

    @ExceptionHandler(EmailAlreadyUsedException.class)
    public ProblemDetail handleEmailTaken(EmailAlreadyUsedException ex) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, ex.getMessage());
    }

    @ExceptionHandler(InvalidCredentialsException.class)
    public ProblemDetail handleBadCredentials(InvalidCredentialsException ex) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.UNAUTHORIZED, ex.getMessage());
    }

    @ExceptionHandler(NotebookNotFoundException.class)
    public ProblemDetail handleNotebookNotFound(NotebookNotFoundException ex) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
    }

    @ExceptionHandler(NotebookOperationException.class)
    public ProblemDetail handleNotebookOperation(NotebookOperationException ex) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, ex.getMessage());
    }

    @ExceptionHandler(ConversationNotFoundException.class)
    public ProblemDetail handleConversationNotFound(ConversationNotFoundException ex) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
    }

    @ExceptionHandler(ChatOperationException.class)
    public ProblemDetail handleChatOperation(ChatOperationException ex) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, ex.getMessage());
    }

    @ExceptionHandler(AIProviderException.class)
    public ProblemDetail handleAiProvider(AIProviderException ex) {
        return switch (ex.getKind()) {
            case RATE_LIMITED -> ProblemDetail.forStatusAndDetail(
                    HttpStatus.TOO_MANY_REQUESTS, "The assistant is busy right now. Please try again shortly.");
            case TIMEOUT -> ProblemDetail.forStatusAndDetail(
                    HttpStatus.GATEWAY_TIMEOUT, "The assistant took too long to respond. Please try again.");
            case UNAVAILABLE -> ProblemDetail.forStatusAndDetail(
                    HttpStatus.SERVICE_UNAVAILABLE, "The assistant is temporarily unavailable. Please try again.");
            case INVALID_RESPONSE -> ProblemDetail.forStatusAndDetail(
                    HttpStatus.BAD_GATEWAY, "The assistant could not produce a response. Please try again.");
        };
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ProblemDetail handleTypeMismatch() {
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Invalid request parameter");
    }

    @ExceptionHandler(InvalidRefreshTokenException.class)
    public ProblemDetail handleBadRefresh(InvalidRefreshTokenException ex, HttpServletResponse response) {
        cookieService.clearAuthenticationCookies(response);
        return ProblemDetail.forStatusAndDetail(HttpStatus.UNAUTHORIZED, ex.getMessage());
    }
}
