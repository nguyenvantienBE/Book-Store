package com.nguyenvantien.demo.service;

import com.nguyenvantien.demo.dto.*;
import com.nguyenvantien.demo.entity.RoleName;
import com.nguyenvantien.demo.entity.User;
import com.nguyenvantien.demo.exception.DuplicateResourceException;
import com.nguyenvantien.demo.exception.OtpException;
import com.nguyenvantien.demo.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final OtpService otpService;
    private final UserService userService;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;

    @Transactional
    public ApiResponse<Void> requestOtp(OtpRequestDto request) {
        String email = request.getEmail().toLowerCase().trim();

        // Check if user already exists and is active
        if (userService.existsByEmail(email) && userService.isActiveUser(email)) {
            throw new DuplicateResourceException("Email already registered");
        }

        int cooldownSeconds = otpService.requestOtp(email);

        return ApiResponse.<Void>builder()
                .success(true)
                .message("OTP sent to your email")
                .cooldownSeconds(cooldownSeconds)
                .build();
    }

    @Transactional
    public ApiResponse<Void> verifyOtp(OtpVerifyDto request) {
        String email = request.getEmail().toLowerCase().trim();

        otpService.verifyOtp(email, request.getOtp());

        return ApiResponse.<Void>builder()
                .success(true)
                .message("OTP verified successfully")
                .build();
    }

    @Transactional
    public ApiResponse<Void> setPassword(SetPasswordDto request) {
        String email = request.getEmail().toLowerCase().trim();

        // Verify OTP was verified
        if (!otpService.isOtpVerified(email)) {
            throw new OtpException("Please verify OTP first");
        }

        // Check password match
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new IllegalArgumentException("Passwords do not match");
        }

        // Check if user already exists
        if (userService.existsByEmail(email)) {
            throw new DuplicateResourceException("Email already registered");
        }

        // Create user with USER role
        userService.createUser(email, request.getPassword(), Set.of(RoleName.ROLE_USER));

        return ApiResponse.<Void>builder()
                .success(true)
                .message("Account created successfully")
                .build();
    }

    public LoginResponse login(LoginRequest request) {
        String email = request.getEmail().toLowerCase().trim();

        // Authenticate user
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.getPassword()));

        User user = (User) authentication.getPrincipal();

        // Generate JWT
        String token = jwtUtil.generateToken(user);

        // Build user response
        UserResponse userResponse = UserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .roles(user.getRoles().stream()
                        .map(role -> role.getName().name())
                        .collect(Collectors.toList()))
                .build();

        return LoginResponse.builder()
                .accessToken(token)
                .tokenType("Bearer")
                .expiresInSeconds(jwtUtil.getExpirationInSeconds())
                .user(userResponse)
                .build();
    }
}
