
package com.backend.notebook.auth;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;

import org.springframework.security.oauth2.server.resource.BearerTokenError;
import org.springframework.security.oauth2.server.resource.BearerTokenErrors;
import org.springframework.security.oauth2.server.resource.web.BearerTokenResolver;
import org.springframework.stereotype.Component;

@Component
public class CookieBearerTokenResolver implements BearerTokenResolver {

    private static final String ACCESS_TOKEN_COOKIE = "access_token";

    @Override
    public String resolve(HttpServletRequest request) {

        Cookie[] cookies = request.getCookies();

        if (cookies == null) {
            return null;
        }

        String token = null;

        for (Cookie cookie : cookies) {

            if (ACCESS_TOKEN_COOKIE.equals(cookie.getName())) {

                // Reject duplicate access-token cookies.
                if (token != null) {
                    throw new org.springframework.security.oauth2.server.resource.InvalidBearerTokenException(
                            "Multiple access token cookies found"
                    );
                }

                token = cookie.getValue();
            }
        }

        return (token == null || token.isBlank()) ? null : token;
    }
}
