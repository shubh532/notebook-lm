package com.backend.notebook.auth.service;

import com.backend.notebook.auth.CustomUserDetails;
import com.backend.notebook.auth.dto.AuthResult;
import com.backend.notebook.auth.dto.LoginRequest;
import com.backend.notebook.auth.dto.RegisterRequest;
import com.backend.notebook.auth.exception.EmailAlreadyUsedException;
import com.backend.notebook.auth.exception.InvalidCredentialsException;
import com.backend.notebook.auth.exception.InvalidRefreshTokenException;
import com.backend.notebook.auth.jwt.JwtService;
import com.backend.notebook.user.dto.UserResponse;
import com.backend.notebook.user.entity.User;
import com.backend.notebook.user.respository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final RefreshTokenService refreshTokenService;

    @Transactional
    public AuthResult register(RegisterRequest request) {
        String email = normalize(request.email());

        if (userRepository.existsByEmail(email)) {
            throw new EmailAlreadyUsedException();
        }

        User user = User.builder()
                .firstName(request.firstName().trim())
                .lastName(request.lastName().trim())
                .email(email)
                .passwordHash(passwordEncoder.encode(request.password()))
                .build();

        try {
            // Flush so a concurrent duplicate surfaces here as a constraint violation.
            user = userRepository.saveAndFlush(user);
        } catch (DataIntegrityViolationException e) {
            throw new EmailAlreadyUsedException();
        }

        return issueTokens(user);
    }

    @Transactional
    public AuthResult login(LoginRequest request) {
        Authentication authentication;
        try {
            authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            normalize(request.email()), request.password()));
        } catch (AuthenticationException e) {
            // Unknown user, wrong password and inactive account all look the same.
            throw new InvalidCredentialsException();
        }

        CustomUserDetails details = (CustomUserDetails) authentication.getPrincipal();
        User user = userRepository.findById(details.getId())
                .orElseThrow(InvalidCredentialsException::new);

        return issueTokens(user);
    }

    // Deliberately not @Transactional: the rotation commits (or keeps a
    // family revocation) on its own before the user is loaded.
    public AuthResult refresh(String rawRefreshToken) {
        if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
            throw new InvalidRefreshTokenException();
        }

        RefreshTokenService.Rotation rotation = refreshTokenService.rotate(rawRefreshToken);

        User user = userRepository.findById(rotation.userId()).orElse(null);
        if (user == null || user.getStatus() != User.UserStatus.ACTIVE) {
            refreshTokenService.revoke(rotation.newRefreshToken());
            throw new InvalidRefreshTokenException();
        }

        return new AuthResult(
                UserResponse.from(user),
                jwtService.generateAccessToken(user.getId(), user.getEmail()),
                rotation.newRefreshToken());
    }

    public void logout(String rawRefreshToken) {
        if (rawRefreshToken != null && !rawRefreshToken.isBlank()) {
            refreshTokenService.revoke(rawRefreshToken);
        }
    }

    private AuthResult issueTokens(User user) {
        return new AuthResult(
                UserResponse.from(user),
                jwtService.generateAccessToken(user.getId(), user.getEmail()),
                refreshTokenService.create(user.getId()));
    }

    private static String normalize(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
