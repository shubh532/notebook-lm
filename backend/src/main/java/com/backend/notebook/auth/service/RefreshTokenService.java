package com.backend.notebook.auth.service;

import com.backend.notebook.auth.entity.RefreshToken;
import com.backend.notebook.auth.exception.InvalidRefreshTokenException;
import com.backend.notebook.auth.repository.RefreshTokenRepository;
import com.backend.notebook.config.JwtProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class RefreshTokenService {

    public record Rotation(UUID userId, String newRefreshToken) {
    }

    private static final SecureRandom RANDOM = new SecureRandom();

    private final RefreshTokenRepository repository;
    private final JwtProperties jwtProperties;

    /** Starts a new token family (used on login and register). */
    @Transactional
    public String create(UUID userId) {
        return createInFamily(userId, UUID.randomUUID());
    }

    /**
     * Exchanges a valid refresh token for a new one. Presenting an already-used
     * token revokes the whole family. noRollbackFor keeps that revocation.
     */
    @Transactional(noRollbackFor = InvalidRefreshTokenException.class)
    public Rotation rotate(String rawToken) {
        Instant now = Instant.now();

        RefreshToken token = repository.findByTokenHashForUpdate(hash(rawToken))
                .orElseThrow(InvalidRefreshTokenException::new);

        if (token.getRevokedAt() != null) {
            log.warn("Refresh token reuse detected for user {}; revoking family", token.getUserId());
            repository.revokeFamily(token.getFamilyId(), now);
            throw new InvalidRefreshTokenException();
        }

        if (!token.getExpiresAt().isAfter(now)) {
            throw new InvalidRefreshTokenException();
        }

        token.setRevokedAt(now);
        String newRaw = createInFamily(token.getUserId(), token.getFamilyId());
        return new Rotation(token.getUserId(), newRaw);
    }

    /** Revokes the family of the given token. Unknown tokens are ignored. */
    @Transactional
    public void revoke(String rawToken) {
        repository.findByTokenHash(hash(rawToken))
                .ifPresent(t -> repository.revokeFamily(t.getFamilyId(), Instant.now()));
    }

    private String createInFamily(UUID userId, UUID familyId) {
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        String raw = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);

        Instant now = Instant.now();
        repository.save(RefreshToken.builder()
                .userId(userId)
                .familyId(familyId)
                .tokenHash(hash(raw))
                .createdAt(now)
                .expiresAt(now.plus(jwtProperties.refreshTokenTtl()))
                .build());
        return raw;
    }

    private static String hash(String raw) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(digest.digest(raw.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
