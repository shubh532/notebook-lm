package com.backend.notebook.notebook.service;

import com.backend.notebook.notebook.dto.CreateNotebookRequest;
import com.backend.notebook.notebook.dto.NotebookResponse;
import com.backend.notebook.notebook.dto.UpdateNotebookRequest;
import com.backend.notebook.notebook.entity.Notebook;
import com.backend.notebook.notebook.exception.NotebookNotFoundException;
import com.backend.notebook.notebook.exception.NotebookOperationException;
import com.backend.notebook.notebook.repository.NotebookRepository;
import com.backend.notebook.user.respository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataAccessException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotebookService {

    private final NotebookRepository notebookRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<NotebookResponse> list(UUID userId) {
        try {
            return notebookRepository.findAllByUserIdOrderByUpdatedAtDesc(userId).stream()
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
            Notebook notebook = notebookRepository.findByIdAndUserId(notebookId, userId)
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
            if (notebookRepository.deleteByIdAndUserId(notebookId, userId) == 0) {
                throw new NotebookNotFoundException();
            }
        } catch (DataAccessException e) {
            log.error("Failed to delete notebook {} for user {}", notebookId, userId, e);
            throw new NotebookOperationException("Could not delete notebook", e);
        }
    }

    private static String cleanDescription(String description) {
        if (description == null) {
            return null;
        }
        String trimmed = description.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
