package com.nguyenvantien.demo.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StatisticsResponse {
    
    // Thống kê doanh thu
    private BigDecimal totalRevenue;              // Tổng doanh thu tất cả
    private BigDecimal monthlyRevenue;            // Doanh thu tháng này
    private BigDecimal previousMonthRevenue;      // Doanh thu tháng trước
    private BigDecimal revenueGrowth;             // % tăng trưởng
    
    // Thống kê đơn hàng
    private Long totalOrders;                     // Tổng số đơn hàng
    private Long monthlyOrders;                   // Đơn hàng tháng này
    private Long paidOrders;                      // Đơn hàng đã thanh toán
    private Long pendingOrders;                   // Đơn hàng chờ thanh toán
    private Long cancelledOrders;                 // Đơn hàng bị hủy
    
    // Thống kê sách
    private Long totalBooks;                      // Tổng số loại sách
    private Long outOfStockBooks;                 // Sách hết hàng
    private Long lowStockBooks;                   // Sách sắp hết (< 5)
    private Integer totalInventory;               // Tổng tồn kho
    
    // Thống kê khách hàng
    private Long totalUsers;                      // Tổng user
    private Long activeUsers;                     // User hoạt động
    private Long newUsersThisMonth;               // User mới tháng này
    
    // Sách bán chạy
    private List<TopSellingBook> topSellingBooks;
    
    // Doanh thu theo ngày (7 ngày gần nhất)
    private List<DailyRevenue> last7DaysRevenue;
    
    // Doanh thu theo tháng (12 tháng)
    private List<MonthlyRevenue> last12MonthsRevenue;
    
    // Trạng thái đơn hàng
    private OrderStatusStats orderStatusStats;
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TopSellingBook {
        private Long bookId;
        private String title;
        private String author;
        private Integer totalQuantitySold;        // Tổng số lượng bán
        private BigDecimal totalRevenue;          // Doanh thu từ sách này
        private String imageUrl;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DailyRevenue {
        private String date;                      // YYYY-MM-DD
        private BigDecimal revenue;
        private Long orderCount;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MonthlyRevenue {
        private String month;                     // YYYY-MM
        private BigDecimal revenue;
        private Long orderCount;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrderStatusStats {
        private Long pending;
        private Long paid;
        private Long cancelled;
        private Long failed;
    }
}
