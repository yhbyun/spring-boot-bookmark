package com.example.bookmark.controller;

import com.example.bookmark.entity.User;
import com.example.bookmark.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> request) {
        String username = request.get("username");
        String password = request.get("password");

        if (userRepository.findByUsername(username).isPresent()) {
            return ResponseEntity.badRequest().body("Username already exists");
        }

        User user = new User();
        user.setUsername(username);
        user.setPassword(passwordEncoder.encode(password));
        user.setRole("ROLE_USER");
        userRepository.save(user);

        return ResponseEntity.ok("User registered successfully");
    }

    // Login is handled by Spring Security or we can implement a custom one here if needed.
    // For now, we'll rely on HTTP Basic or add a custom login endpoint later if we move to JWT.
    // But for session-based SPA, we might want a login endpoint that just returns 200 OK after auth.
    // Let's add a simple check endpoint.

    @PostMapping("/login")
    public ResponseEntity<?> login() {
        // If we reach here, it means the user is authenticated (if we configure security to require auth for this endpoint but allow it to pass through filter).
        // Actually, usually /api/login is public, and we manually authenticate.
        // But with HTTP Basic, we just send headers.
        // Let's keep it simple: Register is the main thing we need to create a user.
        return ResponseEntity.ok("Logged in successfully");
    }
}
