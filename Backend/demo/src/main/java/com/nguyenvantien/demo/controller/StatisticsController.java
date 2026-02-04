package com.nguyenvantien.demo.controller;

import com.nguyenvantien.demo.dto.ApiResponse;
import com.nguyenvantien.demo.dto.StatisticsResponse;
import com.nguyenvantien.demo.service.StatisticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/statistics")
@RequiredArgsConstructor
public class StatisticsController {

    private final StatisticsService statisticsService;

    /**
     * Lấy thống kê toàn bộ hệ thống
     * Chỉ admin có thể truy cập
     */
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<StatisticsResponse>> getStatistics() {
        StatisticsResponse statistics = statisticsService.getStatistics();
        return ResponseEntity.ok(ApiResponse.<StatisticsResponse>builder()
                .success(true)
                .message("Statistics retrieved successfully")
                .data(statistics)
                .build());
    }
}
