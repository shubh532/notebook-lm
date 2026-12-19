package com.backend.notebook.ai.provider;

import com.backend.notebook.ai.dto.AIMessage;
import com.backend.notebook.ai.dto.AIRequest;
import com.backend.notebook.ai.dto.AIResponse;
import com.backend.notebook.ai.dto.AIRole;
import com.backend.notebook.ai.exception.AIProviderException;
import com.backend.notebook.ai.exception.AIProviderException.Kind;
import com.backend.notebook.chat.TestFixtures;
import com.backend.notebook.ai.provider.status.GeminiStatusExtractor;
import com.backend.notebook.ai.provider.status.HttpStatusExtractor;
import com.google.genai.errors.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.ai.chat.messages.AssistantMessage;
import org.springframework.ai.chat.messages.Message;
import org.springframework.ai.chat.messages.MessageType;
import org.springframework.ai.chat.metadata.ChatResponseMetadata;
import org.springframework.ai.chat.metadata.DefaultUsage;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.chat.model.ChatResponse;
import org.springframework.ai.chat.model.Generation;
import org.springframework.ai.chat.prompt.Prompt;

import java.net.SocketTimeoutException;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class SpringAiProviderTest {

    private static final AIRequest REQUEST = new AIRequest(
            "be helpful", List.of(new AIMessage(AIRole.USER, "hi")), null);

    private ChatModel chatModel;
    private SpringAiProvider provider;

    @BeforeEach
    void setUp() {
        chatModel = mock(ChatModel.class);
        provider = new SpringAiProvider(
                chatModel,
                TestFixtures.properties(20, 20, 1500, 12000),
                List.of(new HttpStatusExtractor(), new GeminiStatusExtractor()));
    }

    private static ChatResponse reply(String text) {
        return ChatResponse.builder()
                .generations(List.of(new Generation(new AssistantMessage(text))))
                .metadata(ChatResponseMetadata.builder().usage(new DefaultUsage(10, 5, 15)).build())
                .build();
    }

    private void assertKind(Kind kind) {
        assertThatThrownBy(() -> provider.generate(REQUEST))
                .isInstanceOfSatisfying(AIProviderException.class, e -> assertThat(e.getKind()).isEqualTo(kind));
    }

    @Test
    void mapsPromptRolesAndResponse() {
        when(chatModel.call(any(Prompt.class))).thenReturn(reply("  hello there "));

        AIResponse response = provider.generate(new AIRequest("sys", List.of(
                new AIMessage(AIRole.USER, "q"),
                new AIMessage(AIRole.MODEL, "a"),
                new AIMessage(AIRole.USER, "q2")), null));

        assertThat(response.text()).isEqualTo("hello there");
        assertThat(response.provider()).isEqualTo("gemini");
        assertThat(response.model()).isEqualTo("model");
        assertThat(response.promptTokens()).isEqualTo(10);
        assertThat(response.totalTokens()).isEqualTo(15);

        ArgumentCaptor<Prompt> prompt = ArgumentCaptor.forClass(Prompt.class);
        verify(chatModel).call(prompt.capture());
        assertThat(prompt.getValue().getInstructions()).extracting(Message::getMessageType)
                .containsExactly(MessageType.SYSTEM, MessageType.USER, MessageType.ASSISTANT, MessageType.USER);
    }

    @Test
    void rateLimitMapsToRateLimitedWithoutLeakingProviderText() {
        when(chatModel.call(any(Prompt.class)))
                .thenThrow(new RuntimeException("wrapped", new ApiException(429, "RESOURCE_EXHAUSTED", "key abc")));

        assertThatThrownBy(() -> provider.generate(REQUEST))
                .isInstanceOfSatisfying(AIProviderException.class, e -> {
                    assertThat(e.getKind()).isEqualTo(Kind.RATE_LIMITED);
                    assertThat(e.getMessage()).doesNotContain("abc");
                });
    }

    @Test
    void serverErrorMapsToUnavailable() {
        when(chatModel.call(any(Prompt.class))).thenThrow(new ApiException(503, "UNAVAILABLE", "overloaded"));
        assertKind(Kind.UNAVAILABLE);
    }

    @Test
    void gatewayTimeoutMapsToTimeout() {
        when(chatModel.call(any(Prompt.class))).thenThrow(new ApiException(504, "DEADLINE_EXCEEDED", "slow"));
        assertKind(Kind.TIMEOUT);
    }

    @Test
    void socketTimeoutMapsToTimeout() {
        when(chatModel.call(any(Prompt.class)))
                .thenThrow(new RuntimeException("io", new SocketTimeoutException("read timed out")));
        assertKind(Kind.TIMEOUT);
    }

    @Test
    void unknownFailureMapsToUnavailable() {
        when(chatModel.call(any(Prompt.class))).thenThrow(new IllegalStateException("boom"));
        assertKind(Kind.UNAVAILABLE);
    }

    @Test
    void emptyResponseIsInvalid() {
        when(chatModel.call(any(Prompt.class))).thenReturn(reply("  "));
        assertKind(Kind.INVALID_RESPONSE);
    }

    @Test
    void genericHttpStatusErrorsAreMappedWithoutVendorTypes() {
        when(chatModel.call(any(Prompt.class)))
                .thenThrow(new RuntimeException("wrapped", HttpClientErrorException.create(
                        HttpStatus.TOO_MANY_REQUESTS, "Too Many", null, new byte[0], null)));
        assertKind(Kind.RATE_LIMITED);
    }

    @Test
    void genericServerErrorMapsToUnavailable() {
        when(chatModel.call(any(Prompt.class))).thenThrow(HttpServerErrorException.create(
                HttpStatus.BAD_GATEWAY, "Bad Gateway", null, new byte[0], null));
        assertKind(Kind.UNAVAILABLE);
    }

    @Test
    void worksWithNoVendorExtractorsAtAll() {
        SpringAiProvider generic = new SpringAiProvider(
                chatModel, TestFixtures.properties(20, 20, 1500, 12000), List.of(new HttpStatusExtractor()));
        when(chatModel.call(any(Prompt.class))).thenReturn(reply("fine"));

        assertThat(generic.generate(REQUEST).text()).isEqualTo("fine");
    }
}
