package com.backend.notebook.ai.config;

import com.backend.notebook.ai.provider.AIProvider;
import com.backend.notebook.ai.provider.SpringAiProvider;
import com.backend.notebook.ai.provider.status.GeminiStatusExtractor;
import com.backend.notebook.ai.provider.status.HttpStatusExtractor;
import com.google.genai.Client;
import com.backend.notebook.ai.dto.AIMessage;
import com.backend.notebook.ai.dto.AIRequest;
import com.backend.notebook.ai.dto.AIRole;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.ai.chat.messages.AssistantMessage;
import org.springframework.ai.chat.model.ChatResponse;
import org.springframework.ai.chat.model.Generation;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.google.genai.GoogleGenAiChatOptions;
import java.util.List;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.model.tool.autoconfigure.ToolCallingAutoConfiguration;
import org.springframework.ai.model.google.genai.autoconfigure.chat.GoogleGenAiChatAutoConfiguration;
import org.springframework.boot.autoconfigure.AutoConfigurations;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doReturn;
import static org.mockito.Mockito.spy;
import static org.mockito.Mockito.verify;

class SpringAiWiringTest {

    private final ApplicationContextRunner runner = new ApplicationContextRunner()
            .withConfiguration(AutoConfigurations.of(ToolCallingAutoConfiguration.class, GoogleGenAiChatAutoConfiguration.class))
            .withUserConfiguration(AiConfig.class, GeminiClientConfig.class, SpringAiProvider.class,
                    HttpStatusExtractor.class, GeminiStatusExtractor.class)
            .withPropertyValues(
                    "app.ai.provider=gemini",
                    "app.ai.model=test-model",
                    "app.ai.timeout-seconds=30",
                    "app.ai.conversation.recent-message-count=20",
                    "app.ai.conversation.summary-threshold=20",
                    "app.ai.conversation.max-summary-tokens=1500",
                    "app.ai.conversation.max-context-tokens=12000",
                    "spring.ai.google.genai.api-key=test-key",
                    "spring.ai.model.chat=google-genai");

    @Test
    void springAiChatModelIsWiredAndUsesTheConfiguredClient() {
        runner.run(context -> {
            assertThat(context).hasNotFailed();
            assertThat(context).hasSingleBean(Client.class);
            assertThat(context).hasSingleBean(ChatModel.class);
            assertThat(context.getBean(AIProvider.class)).isInstanceOf(SpringAiProvider.class);
        });
    }

    @Test
    void providerPassesOptionsOfTheTypeTheRealChatModelExpects() {
        runner.run(context -> {
            ChatModel realModel = spy(context.getBean(ChatModel.class));
            ChatResponse canned = ChatResponse.builder()
                    .generations(List.of(new Generation(new AssistantMessage("fine"))))
                    .build();
            doReturn(canned).when(realModel).call(any(Prompt.class));
            SpringAiProvider provider = new SpringAiProvider(
                    realModel,
                    context.getBean(AiProperties.class),
                    List.of(new HttpStatusExtractor()));

            provider.generate(new AIRequest("sys", List.of(new AIMessage(AIRole.USER, "hi")), 256));

            ArgumentCaptor<Prompt> prompt = ArgumentCaptor.forClass(Prompt.class);
            verify(realModel).call(prompt.capture());
            assertThat(prompt.getValue().getOptions()).isInstanceOf(GoogleGenAiChatOptions.class);
            assertThat(prompt.getValue().getOptions().getModel()).isEqualTo("test-model");
            assertThat(prompt.getValue().getOptions().getMaxTokens()).isEqualTo(256);
        });
    }

    @Test
    void otherProviderValueDoesNotCreateGeminiBeans() {
        new ApplicationContextRunner()
                .withUserConfiguration(AiConfig.class, GeminiClientConfig.class,
                        HttpStatusExtractor.class, GeminiStatusExtractor.class)
                .withPropertyValues(
                        "app.ai.provider=openai",
                        "app.ai.model=other-model",
                        "app.ai.timeout-seconds=30",
                        "app.ai.conversation.recent-message-count=20",
                        "app.ai.conversation.summary-threshold=20",
                        "app.ai.conversation.max-summary-tokens=1500",
                        "app.ai.conversation.max-context-tokens=12000")
                .run(context -> {
                    assertThat(context).hasNotFailed();
                    assertThat(context).doesNotHaveBean(Client.class);
                    assertThat(context).doesNotHaveBean(GeminiStatusExtractor.class);
                    assertThat(context).hasSingleBean(HttpStatusExtractor.class);
                });
    }
}
