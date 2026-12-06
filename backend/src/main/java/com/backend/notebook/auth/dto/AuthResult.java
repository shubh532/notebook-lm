package com.backend.notebook.auth.dto;

import com.backend.notebook.user.dto.UserResponse;

/** Internal result: the user goes in the body, the tokens go in cookies. */
public record AuthResult(UserResponse user, String accessToken, String refreshToken) {
}
