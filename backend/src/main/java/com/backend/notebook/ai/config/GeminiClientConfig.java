package com.backend.notebook.ai.config;

import com.google.genai.Client;
import com.google.genai.types.HttpOptions;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConditionalOnProperty(prefix = "app.ai", name = "provider", havingValue = "gemini")
public class GeminiClientConfig {

    @Bean(destroyMethod = "close")
    public Client geminiClient(
            @Value("${spring.ai.google.genai.api-key}") String apiKey,
            AiProperties properties) {
        return Client.builder()
                .apiKey(apiKey)
                .httpOptions(HttpOptions.builder()
                        .timeout(properties.timeoutSeconds() * 1000)
                        .build())
                .build();
    }
}
