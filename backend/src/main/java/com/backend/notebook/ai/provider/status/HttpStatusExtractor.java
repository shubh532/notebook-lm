package com.backend.notebook.ai.provider.status;

import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClientResponseException;

import java.util.OptionalInt;

@Component
public class HttpStatusExtractor implements ProviderStatusExtractor {

    @Override
    public OptionalInt statusOf(Throwable error) {
        if (error instanceof RestClientResponseException http) {
            return OptionalInt.of(http.getStatusCode().value());
        }
        return OptionalInt.empty();
    }
}
