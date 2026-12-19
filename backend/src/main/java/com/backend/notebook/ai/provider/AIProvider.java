package com.backend.notebook.ai.provider;

import com.backend.notebook.ai.dto.AIRequest;
import com.backend.notebook.ai.dto.AIResponse;
import com.backend.notebook.ai.exception.AIProviderException;

public interface AIProvider {

    AIResponse generate(AIRequest request) throws AIProviderException;
}
