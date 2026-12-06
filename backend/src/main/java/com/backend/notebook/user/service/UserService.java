package com.backend.notebook.user.service;

import com.backend.notebook.user.dto.CreateUserRequest;
import com.backend.notebook.user.dto.UserResponse;
import com.backend.notebook.user.entity.User;
import com.backend.notebook.user.respository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    @Transactional
    public UserResponse createUser(CreateUserRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException("Email is already registered: " + normalizedEmail);
        }

        User user = User.builder()
                .firstName(request.firstName().trim())
                .lastName(request.lastName().trim())
                .email(normalizedEmail)
                .build();

        User savedUser = userRepository.save(user);
        log.info("Created user with id: {}", savedUser.getId());

        return UserResponse.from(savedUser);
    }
}
