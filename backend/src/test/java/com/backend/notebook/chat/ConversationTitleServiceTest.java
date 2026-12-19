package com.backend.notebook.chat;

import com.backend.notebook.ai.dto.AIRequest;
import com.backend.notebook.ai.dto.AIResponse;
import com.backend.notebook.ai.exception.AIProviderException;
import com.backend.notebook.ai.provider.AIProvider;
import com.backend.notebook.chat.service.ConversationTitleService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ConversationTitleServiceTest {

    private AIProvider aiProvider;
    private ConversationTitleService service;

    @BeforeEach
    void setUp() {
        aiProvider = mock(AIProvider.class);
        service = new ConversationTitleService(aiProvider);
    }

    private static AIResponse reply(String text) {
        return new AIResponse(text, "gemini", "m", 1, 1, 2, 5);
    }

    private String titleFor(String modelOutput) throws Exception {
        when(aiProvider.generate(any())).thenReturn(reply(modelOutput));
        return service.generate("first message").get();
    }

    @Test
    void cleansQuotesAndTrailingPunctuation() throws Exception {
        assertThat(titleFor("  \"Postgres vs MySQL for Notes.\"  ")).isEqualTo("Postgres vs MySQL for Notes");
    }

    @Test
    void usesOnlyTheFirstLine() throws Exception {
        assertThat(titleFor("Trip Planning\nHere is why I chose it")).isEqualTo("Trip Planning");
    }

    @Test
    void stripsMarkdownDecoration() throws Exception {
        assertThat(titleFor("**Budget Spreadsheet Help**")).isEqualTo("Budget Spreadsheet Help");
    }

    @Test
    void capsVeryLongTitles() throws Exception {
        assertThat(titleFor("word ".repeat(60)).length()).isLessThanOrEqualTo(ConversationTitleService.MAX_TITLE_CHARS);
    }

    @Test
    void blankOutputGivesNull() throws Exception {
        assertThat(titleFor("  \"\"  ")).isNull();
    }

    @Test
    void providerFailureGivesNullInsteadOfThrowing() throws Exception {
        when(aiProvider.generate(any()))
                .thenThrow(new AIProviderException(AIProviderException.Kind.RATE_LIMITED, "limited"));

        assertThat(service.generate("first message").get()).isNull();
    }

    @Test
    void sendsTheFirstMessageWithTitleInstructions() throws Exception {
        when(aiProvider.generate(any())).thenReturn(reply("Title"));

        service.generate("How do I bake bread?").get();

        ArgumentCaptor<AIRequest> request = ArgumentCaptor.forClass(AIRequest.class);
        verify(aiProvider).generate(request.capture());
        assertThat(request.getValue().systemInstruction()).isEqualTo(ConversationTitleService.TITLE_INSTRUCTIONS);
        assertThat(request.getValue().messages().get(0).text()).isEqualTo("How do I bake bread?");
    }
}
