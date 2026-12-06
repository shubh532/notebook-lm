package com.backend.notebook.auth.controller;

import com.backend.notebook.auth.dto.AuthResult;
import com.backend.notebook.auth.dto.LoginRequest;
import com.backend.notebook.auth.dto.RegisterRequest;
import com.backend.notebook.auth.jwt.CookieService;
import com.backend.notebook.auth.service.AuthService;
import com.backend.notebook.user.dto.UserResponse;
import com.backend.notebook.user.respository.UserRepository;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private static final String REFRESH_COOKIE = "refresh_token";

    private final AuthService authService;
    private final CookieService cookieService;
    private final UserRepository userRepository;

    @PostMapping("/register")
    public ResponseEntity<UserResponse> register(
            @Valid @RequestBody RegisterRequest request,
            HttpServletResponse response
    ) {
        AuthResult result = authService.register(request);
        setCookies(response, result);
        return ResponseEntity.status(HttpStatus.CREATED).body(result.user());
    }

    @PostMapping("/login")
    public UserResponse login(
            @Valid @RequestBody LoginRequest request,
            HttpServletResponse response
    ) {
        AuthResult result = authService.login(request);
        setCookies(response, result);
        return result.user();
    }

    @PostMapping("/refresh")
    public UserResponse refresh(
            @CookieValue(name = REFRESH_COOKIE, required = false) String refreshToken,
            HttpServletResponse response
    ) {
        AuthResult result = authService.refresh(refreshToken);
        setCookies(response, result);
        return result.user();
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(
            @CookieValue(name = REFRESH_COOKIE, required = false) String refreshToken,
            HttpServletResponse response
    ) {
        authService.logout(refreshToken);
        cookieService.clearAuthenticationCookies(response);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me")
    public ResponseEntity<UserResponse> me(@AuthenticationPrincipal Jwt jwt) {
        return userRepository.findById(UUID.fromString(jwt.getSubject()))
                .map(UserResponse::from)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.UNAUTHORIZED).build());
    }

    private void setCookies(HttpServletResponse response, AuthResult result) {
        cookieService.addAccessTokenCookie(response, result.accessToken());
        cookieService.addRefreshTokenCookie(response, result.refreshToken());
    }
}
