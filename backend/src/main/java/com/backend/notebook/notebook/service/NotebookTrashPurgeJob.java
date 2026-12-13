package com.backend.notebook.notebook.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.UUID;

@Slf4j
@Component
@RequiredArgsConstructor
public class NotebookTrashPurgeJob {

    private final NotebookService notebookService;

    @Scheduled(cron = "${app.notebook.trash-purge-cron:0 0 3 * * *}")
    public void purgeExpired() {
        List<UUID> expired;
        try {
            expired = notebookService.findExpiredTrashIds();
        } catch (RuntimeException e) {
            log.error("Trash purge skipped: could not load expired notebooks", e);
            return;
        }

        int purged = 0;
        for (UUID id : expired) {
            try {
                notebookService.purge(id);
                purged++;
            } catch (RuntimeException e) {
                log.error("Trash purge failed for notebook {}", id, e);
            }
        }

        if (!expired.isEmpty()) {
            log.info("Trash purge removed {} of {} expired notebooks", purged, expired.size());
        }
    }
}
