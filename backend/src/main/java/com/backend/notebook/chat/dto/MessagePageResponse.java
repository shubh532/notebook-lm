package com.backend.notebook.chat.dto;

import org.springframework.data.domain.Page;

import java.util.List;

public record MessagePageResponse(
        List<MessageResponse> content,
        int page,
        int size,
        long totalElements,
        int totalPages,
        boolean hasNext
) {
    public static MessagePageResponse from(Page<MessageResponse> page) {
        return new MessagePageResponse(
                page.getContent(),
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages(),
                page.hasNext()
        );
    }
}
