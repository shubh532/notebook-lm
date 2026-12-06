package com.backend.notebook.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.security.cookie")
public record AuthCookieProperties(
        boolean secure,
        String sameSite
) {
}