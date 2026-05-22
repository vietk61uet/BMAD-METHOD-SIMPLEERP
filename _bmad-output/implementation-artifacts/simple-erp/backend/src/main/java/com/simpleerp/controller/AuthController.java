package com.simpleerp.controller;

import com.simpleerp.dto.request.LoginRequest;
import com.simpleerp.dto.response.ApiErrorResponse;
import com.simpleerp.dto.response.LoginResponse;
import com.simpleerp.dto.response.LoginResponse.DataPayload;
import com.simpleerp.dto.response.LoginResponse.UserDto;
import com.simpleerp.entity.User;
import com.simpleerp.repository.UserRepository;
import com.simpleerp.security.CustomUserDetails;
import com.simpleerp.security.JwtTokenProvider;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final UserRepository userRepository;

    public AuthController(AuthenticationManager authenticationManager,
                          JwtTokenProvider jwtTokenProvider,
                          UserRepository userRepository) {
        this.authenticationManager = authenticationManager;
        this.jwtTokenProvider = jwtTokenProvider;
        this.userRepository = userRepository;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getUsername(), request.getPassword()));

            Object principal = authentication.getPrincipal();
            if (!(principal instanceof CustomUserDetails userDetails)) {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body(ApiErrorResponse.builder()
                                .success(false)
                                .error(ApiErrorResponse.ErrorDetail.builder()
                                        .code("INTERNAL_ERROR")
                                        .message("Unexpected authentication principal type")
                                        .build())
                                .build());
            }

            String token = jwtTokenProvider.createToken(
                    userDetails.getUsername(),
                    userDetails.getUserId(),
                    userDetails.getEmail(),
                    userDetails.getFirstName(),
                    userDetails.getLastName(),
                    userDetails.getRoleNames());

            UserDto userDto = UserDto.builder()
                    .id(userDetails.getUserId().toString())
                    .username(userDetails.getUsername())
                    .email(userDetails.getEmail())
                    .firstName(userDetails.getFirstName())
                    .lastName(userDetails.getLastName())
                    .roles(userDetails.getRoleNames().stream().collect(Collectors.toList()))
                    .build();

            DataPayload data = DataPayload.builder()
                    .token(token)
                    .user(userDto)
                    .build();

            LoginResponse response = LoginResponse.builder()
                    .success(true)
                    .data(data)
                    .build();

            userRepository.findByUsername(request.getUsername()).ifPresent(user -> {
                user.setLastLoginAt(LocalDateTime.now());
                userRepository.save(user);
            });

            return ResponseEntity.ok(response);

        } catch (BadCredentialsException e) {
            ApiErrorResponse error = ApiErrorResponse.builder()
                    .success(false)
                    .error(ApiErrorResponse.ErrorDetail.builder()
                            .code("UNAUTHORIZED")
                            .message("Invalid username or password")
                            .build())
                    .build();
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);

        } catch (DisabledException e) {
            ApiErrorResponse error = ApiErrorResponse.builder()
                    .success(false)
                    .error(ApiErrorResponse.ErrorDetail.builder()
                            .code("FORBIDDEN")
                            .message("Account is disabled")
                            .build())
                    .build();
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<ApiErrorResponse> logout() {
        return ResponseEntity.ok(ApiErrorResponse.builder()
                .success(true)
                .build());
    }
}
