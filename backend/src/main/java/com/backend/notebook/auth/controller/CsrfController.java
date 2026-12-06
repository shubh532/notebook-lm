
package com.backend.notebook.auth.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
public class CsrfController {

    @GetMapping("/csrf")
    public ResponseEntity<Void> getCsrfToken(
            CsrfToken csrfToken
    ) {
        // Force Spring Security to generate and save the
        // deferred CSRF token into the XSRF-TOKEN cookie.
        csrfToken.getToken();

        return ResponseEntity.noContent().build();
    }
}
