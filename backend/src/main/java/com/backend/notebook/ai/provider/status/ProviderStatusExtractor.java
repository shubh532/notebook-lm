package com.backend.notebook.ai.provider.status;

import java.util.OptionalInt;

public interface ProviderStatusExtractor {

    OptionalInt statusOf(Throwable error);
}
