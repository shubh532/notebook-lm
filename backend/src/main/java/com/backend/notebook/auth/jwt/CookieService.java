
package com.backend.notebook.auth.jwt;

import java.time.Duration;

import jakarta.servlet.http.HttpServletResponse;

import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Service;

import com.backend.notebook.config.AuthCookieProperties;
import com.backend.notebook.config.JwtProperties;

@Service
public class CookieService {

    private static final String ACCESS_COOKIE = "access_token";
    private static final String REFRESH_COOKIE = "refresh_token";

    private static final String ACCESS_PATH = "/";
    private static final String REFRESH_PATH = "/api/v1/auth";

    private final JwtProperties jwtProperties;
    private final AuthCookieProperties cookieProperties;

    public CookieService(
            JwtProperties jwtProperties,
            AuthCookieProperties cookieProperties
    ) {
        this.jwtProperties = jwtProperties;
        this.cookieProperties = cookieProperties;
    }

    public void addAccessTokenCookie(
            HttpServletResponse response,
            String accessToken
    ) {
        ResponseCookie cookie = buildCookie(
                ACCESS_COOKIE,
                accessToken,
                jwtProperties.accessTokenTtl(),
                ACCESS_PATH
        );

        response.addHeader(
                HttpHeaders.SET_COOKIE,
                cookie.toString()
        );
    }

    public void addRefreshTokenCookie(
            HttpServletResponse response,
            String refreshToken
    ) {
        ResponseCookie cookie = buildCookie(
                REFRESH_COOKIE,
                refreshToken,
                jwtProperties.refreshTokenTtl(),
                REFRESH_PATH
        );

        response.addHeader(
                HttpHeaders.SET_COOKIE,
                cookie.toString()
        );
    }

    public void clearAuthenticationCookies(
            HttpServletResponse response
    ) {
        clearCookie(response, ACCESS_COOKIE, ACCESS_PATH);
        clearCookie(response, REFRESH_COOKIE, REFRESH_PATH);
    }

    private ResponseCookie buildCookie(
            String name,
            String value,
            Duration maxAge,
            String path
    ) {
        return ResponseCookie.from(name, value)
                .httpOnly(true)
                .secure(cookieProperties.secure())
                .sameSite(cookieProperties.sameSite())
                .path(path)
                .maxAge(maxAge)
                .build();
    }

    private void clearCookie(
            HttpServletResponse response,
            String name,
            String path
    ) {
        ResponseCookie cookie = ResponseCookie.from(name, "")
                .httpOnly(true)
                .secure(cookieProperties.secure())
                .sameSite(cookieProperties.sameSite())
                .path(path)
                .maxAge(Duration.ZERO)
                .build();

        response.addHeader(
                HttpHeaders.SET_COOKIE,
                cookie.toString()
        );
    }
}
