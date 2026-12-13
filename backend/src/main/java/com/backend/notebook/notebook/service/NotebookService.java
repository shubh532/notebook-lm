package com.backend.notebook.notebook.service;

import com.backend.notebook.notebook.dto.CreateNotebookRequest;
import com.backend.notebook.notebook.dto.NotebookResponse;
import com.backend.notebook.notebook.dto.TrashedNotebookResponse;
import com.backend.notebook.notebook.dto.UpdateNotebookRequest;
import com.backend.notebook.notebook.entity.Notebook;
import com.backend.notebook.notebook.exception.NotebookNotFoundException;
import com.backend.notebook.notebook.exception.NotebookOperationException;
import com.backend.notebook.notebook.repository.NotebookRepository;
import com.backend.notebook.user.respository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataAccessException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotebookService {

    private final NotebookRepository notebookRepository;
    private final UserRepository userRepository;

    @Value("${app.notebook.trash-retention:7d}")
    private Duration trashRetention;

    @Transactional(readOnly = true)
    public List<NotebookResponse> list(UUID userId) {
        try {
            return notebookRepository.findAllByUserIdAndDeletedAtIsNullOrderByUpdatedAtDesc(userId).stream()
                    .map(NotebookResponse::from)
                    .toList();
        } catch (DataAccessException e) {
            log.error("Failed to list notebooks for user {}", userId, e);
            throw new NotebookOperationException("Could not load notebooks", e);
        }
    }

    @Transactional
    public NotebookResponse create(UUID userId, CreateNotebookRequest request) {
        try {
            Notebook notebook = Notebook.builder()
                    .user(userRepository.getReferenceById(userId))
                    .title(request.title().trim())
                    .description(cleanDescription(request.description()))
                    .build();

            return NotebookResponse.from(notebookRepository.saveAndFlush(notebook));
        } catch (DataAccessException e) {
            log.error("Failed to create notebook for user {}", userId, e);
            throw new NotebookOperationException("Could not create notebook", e);
        }
    }

    @Transactional
    public NotebookResponse update(UUID userId, UUID notebookId, UpdateNotebookRequest request) {
        try {
            Notebook notebook = notebookRepository.findByIdAndUserIdAndDeletedAtIsNull(notebookId, userId)
                    .orElseThrow(NotebookNotFoundException::new);

            notebook.setTitle(request.title().trim());
            notebook.setDescription(cleanDescription(request.description()));

            return NotebookResponse.from(notebookRepository.saveAndFlush(notebook));
        } catch (DataAccessException e) {
            log.error("Failed to update notebook {} for user {}", notebookId, userId, e);
            throw new NotebookOperationException("Could not update notebook", e);
        }
    }

    @Transactional
    public void delete(UUID userId, UUID notebookId) {
        try {
            Notebook notebook = notebookRepository.findByIdAndUserIdAndDeletedAtIsNull(notebookId, userId)
                    .orElseThrow(NotebookNotFoundException::new);

            notebook.setDeletedAt(Instant.now());
            notebookRepository.saveAndFlush(notebook);
        } catch (DataAccessException e) {
            log.error("Failed to move notebook {} to trash for user {}", notebookId, userId, e);
            throw new NotebookOperationException("Could not delete notebook", e);
        }
    }

    @Transactional(readOnly = true)
    public List<TrashedNotebookResponse> listTrash(UUID userId) {
        try {
            return notebookRepository.findAllByUserIdAndDeletedAtIsNotNullOrderByDeletedAtDesc(userId).stream()
                    .map(notebook -> TrashedNotebookResponse.from(notebook, trashRetention))
                    .toList();
        } catch (DataAccessException e) {
            log.error("Failed to list trash for user {}", userId, e);
            throw new NotebookOperationException("Could not load trash", e);
        }
    }

    @Transactional
    public NotebookResponse restore(UUID userId, UUID notebookId) {
        try {
            Notebook notebook = notebookRepository.findByIdAndUserIdAndDeletedAtIsNotNull(notebookId, userId)
                    .orElseThrow(NotebookNotFoundException::new);

            notebook.setDeletedAt(null);
            return NotebookResponse.from(notebookRepository.saveAndFlush(notebook));
        } catch (DataAccessException e) {
            log.error("Failed to restore notebook {} for user {}", notebookId, userId, e);
            throw new NotebookOperationException("Could not restore notebook", e);
        }
    }

    @Transactional
    public void deletePermanently(UUID userId, UUID notebookId) {
        try {
            Notebook notebook = notebookRepository.findByIdAndUserIdAndDeletedAtIsNotNull(notebookId, userId)
                    .orElseThrow(NotebookNotFoundException::new);

            removeForever(notebook);
        } catch (DataAccessException e) {
            log.error("Failed to permanently delete notebook {} for user {}", notebookId, userId, e);
            throw new NotebookOperationException("Could not delete notebook", e);
        }
    }

    @Transactional(readOnly = true)
    public List<UUID> findExpiredTrashIds() {
        try {
            return notebookRepository.findIdsDeletedBefore(Instant.now().minus(trashRetention));
        } catch (DataAccessException e) {
            log.error("Failed to look up expired trashed notebooks", e);
            throw new NotebookOperationException("Could not look up expired notebooks", e);
        }
    }

    @Transactional
    public void purge(UUID notebookId) {
        try {
            notebookRepository.findById(notebookId)
                    .filter(notebook -> notebook.getDeletedAt() != null)
                    .ifPresent(this::removeForever);
        } catch (DataAccessException e) {
            log.error("Failed to purge notebook {}", notebookId, e);
            throw new NotebookOperationException("Could not purge notebook", e);
        }
    }

    private void removeForever(Notebook notebook) {
        notebookRepository.deleteMessagesByNotebookId(notebook.getId());
        notebookRepository.deleteConversationsByNotebookId(notebook.getId());
        notebookRepository.delete(notebook);
        notebookRepository.flush();
    }

    private static String cleanDescription(String description) {
        if (description == null) {
            return null;
        }
        String trimmed = description.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
