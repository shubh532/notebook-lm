package com.backend.notebook.user.controller;

import com.backend.notebook.user.dto.CreateUserRequest;
import com.backend.notebook.user.dto.UserResponse;
import com.backend.notebook.user.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    @GetMapping
    public String testController(){
        return "Welcome Shubham";
    }

    @PostMapping
    public UserResponse createUser(@Valid @RequestBody CreateUserRequest request){
     System.out.println("request: " + request);
        return userService.createUser(request);
    }
}
