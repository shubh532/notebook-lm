package com.backend.notebook.notebook.controller;

import com.backend.notebook.notebook.dto.CreateNotebookRequest;
import com.backend.notebook.notebook.dto.NotebookResponse;
import com.backend.notebook.notebook.dto.TrashedNotebookResponse;
import com.backend.notebook.notebook.dto.UpdateNotebookRequest;
import com.backend.notebook.notebook.service.NotebookService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/notebook")
@RequiredArgsConstructor
public class NotebookController {

    private final NotebookService notebookService;

    @GetMapping
    public List<NotebookResponse> listNotebooks(@AuthenticationPrincipal Jwt jwt) {
        return notebookService.list(userId(jwt));
    }

    @PostMapping
    public ResponseEntity<NotebookResponse> createNotebook(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody CreateNotebookRequest request
    ) {
        NotebookResponse created = notebookService.create(userId(jwt), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/trash")
    public List<TrashedNotebookResponse> listTrash(@AuthenticationPrincipal Jwt jwt) {
        return notebookService.listTrash(userId(jwt));
    }

    @PostMapping("/{id}/restore")
    public NotebookResponse restoreNotebook(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID id
    ) {
        return notebookService.restore(userId(jwt), id);
    }

    @DeleteMapping("/{id}/permanent")
    public ResponseEntity<Void> deleteNotebookPermanently(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID id
    ) {
        notebookService.deletePermanently(userId(jwt), id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}")
    public NotebookResponse updateNotebook(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID id,
            @Valid @RequestBody UpdateNotebookRequest request
    ) {
        return notebookService.update(userId(jwt), id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteNotebook(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID id
    ) {
        notebookService.delete(userId(jwt), id);
        return ResponseEntity.noContent().build();
    }

    private static UUID userId(Jwt jwt) {
        return UUID.fromString(jwt.getSubject());
    }
}
