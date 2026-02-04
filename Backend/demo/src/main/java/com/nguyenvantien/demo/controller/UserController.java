package com.nguyenvantien.demo.controller;

import com.nguyenvantien.demo.dto.ApiResponse;
import com.nguyenvantien.demo.dto.UserResponse;
import com.nguyenvantien.demo.entity.User;
import com.nguyenvantien.demo.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserResponse>> getCurrentUser(@AuthenticationPrincipal User user) {
        UserResponse response = userService.getCurrentUserInfo(user);
        return ResponseEntity.ok(ApiResponse.<UserResponse>builder()
                .success(true)
                .data(response)
                .build());
    }
}
