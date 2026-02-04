package com.nguyenvantien.demo.service;

import com.nguyenvantien.demo.dto.StatisticsResponse;
import com.nguyenvantien.demo.entity.Book;
import com.nguyenvantien.demo.entity.Order;
import com.nguyenvantien.demo.entity.OrderItem;
import com.nguyenvantien.demo.repository.BookRepository;
import com.nguyenvantien.demo.repository.OrderRepository;
import com.nguyenvantien.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class StatisticsService {

    private final OrderRepository orderRepository;
    private final BookRepository bookRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public StatisticsResponse getStatistics() {
        StatisticsResponse response = StatisticsResponse.builder().build();

        // 1. Thống kê doanh thu
        calculateRevenueStats(response);

        // 2. Thống kê đơn hàng
        calculateOrderStats(response);

        // 3. Thống kê sách
        calculateInventoryStats(response);

        // 4. Thống kê khách hàng
        calculateUserStats(response);

        // 5. Sách bán chạy
        response.setTopSellingBooks(getTopSellingBooks());

        // 6. Doanh thu 7 ngày gần nhất
        response.setLast7DaysRevenue(getLast7DaysRevenue());

        // 7. Doanh thu 12 tháng
        response.setLast12MonthsRevenue(getLast12MonthsRevenue());

        // 8. Trạng thái đơn hàng
        response.setOrderStatusStats(getOrderStatusStats());

        log.info("Statistics calculated successfully");
        return response;
    }

    private void calculateRevenueStats(StatisticsResponse response) {
        // Tổng doanh thu
        List<Order> allPaidOrders = orderRepository.findAll().stream()
                .filter(order -> "PAID".equalsIgnoreCase(order.getStatus()))
                .collect(Collectors.toList());

        BigDecimal totalRevenue = allPaidOrders.stream()
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        response.setTotalRevenue(totalRevenue);

        // Doanh thu tháng này
        LocalDate now = LocalDate.now();
        LocalDateTime monthStart = now.withDayOfMonth(1).atStartOfDay();
        LocalDateTime monthEnd = now.atTime(23, 59, 59);

        BigDecimal monthlyRevenue = allPaidOrders.stream()
                .filter(order -> order.getCreatedAt().isAfter(monthStart) && 
                        order.getCreatedAt().isBefore(monthEnd.plusSeconds(1)))
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        response.setMonthlyRevenue(monthlyRevenue);

        // Doanh thu tháng trước
        LocalDate previousMonthDate = now.minusMonths(1);
        LocalDateTime previousMonthStart = previousMonthDate.withDayOfMonth(1).atStartOfDay();
        LocalDateTime previousMonthEnd = previousMonthDate
                .withDayOfMonth(previousMonthDate.lengthOfMonth()).atTime(23, 59, 59);

        BigDecimal previousMonthRevenue = allPaidOrders.stream()
                .filter(order -> order.getCreatedAt().isAfter(previousMonthStart) && 
                        order.getCreatedAt().isBefore(previousMonthEnd.plusSeconds(1)))
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        response.setPreviousMonthRevenue(previousMonthRevenue);

        // % tăng trưởng
        BigDecimal revenueGrowth = previousMonthRevenue.compareTo(BigDecimal.ZERO) != 0
                ? monthlyRevenue.subtract(previousMonthRevenue)
                        .divide(previousMonthRevenue, 2, java.math.RoundingMode.HALF_UP)
                        .multiply(BigDecimal.valueOf(100))
                : monthlyRevenue.compareTo(BigDecimal.ZERO) > 0 ? BigDecimal.valueOf(100) : BigDecimal.ZERO;
        response.setRevenueGrowth(revenueGrowth);
    }

    private void calculateOrderStats(StatisticsResponse response) {
        List<Order> allOrders = orderRepository.findAll();

        // Tổng đơn hàng
        response.setTotalOrders((long) allOrders.size());

        // Đơn hàng tháng này
        LocalDate now = LocalDate.now();
        LocalDateTime monthStart = now.withDayOfMonth(1).atStartOfDay();
        LocalDateTime monthEnd = now.atTime(23, 59, 59);

        long monthlyOrders = allOrders.stream()
                .filter(order -> order.getCreatedAt().isAfter(monthStart) && 
                        order.getCreatedAt().isBefore(monthEnd.plusSeconds(1)))
                .count();
        response.setMonthlyOrders(monthlyOrders);

        // Đơn hàng theo trạng thái
        long paidOrders = allOrders.stream()
                .filter(order -> "PAID".equalsIgnoreCase(order.getStatus()))
                .count();
        response.setPaidOrders(paidOrders);

        long pendingOrders = allOrders.stream()
                .filter(order -> "PENDING".equalsIgnoreCase(order.getStatus()))
                .count();
        response.setPendingOrders(pendingOrders);

        long cancelledOrders = allOrders.stream()
                .filter(order -> "CANCELLED".equalsIgnoreCase(order.getStatus()))
                .count();
        response.setCancelledOrders(cancelledOrders);
    }

    private void calculateInventoryStats(StatisticsResponse response) {
        List<Book> allBooks = bookRepository.findAll();

        // Tổng loại sách
        response.setTotalBooks((long) allBooks.size());

        // Sách hết hàng
        long outOfStock = allBooks.stream()
                .filter(book -> book.getQuantity() == 0)
                .count();
        response.setOutOfStockBooks(outOfStock);

        // Sách sắp hết (< 5)
        long lowStock = allBooks.stream()
                .filter(book -> book.getQuantity() > 0 && book.getQuantity() < 5)
                .count();
        response.setLowStockBooks(lowStock);

        // Tổng tồn kho
        int totalInventory = allBooks.stream()
                .mapToInt(Book::getQuantity)
                .sum();
        response.setTotalInventory(totalInventory);
    }

    private void calculateUserStats(StatisticsResponse response) {
        List<?> allUsers = userRepository.findAll();
        response.setTotalUsers((long) allUsers.size());

        // Users hoạt động (active = true)
        long activeUsers = userRepository.findAll().stream()
                .filter(user -> user.isEnabled())
                .count();
        response.setActiveUsers(activeUsers);

        // Users mới tháng này
        LocalDate now = LocalDate.now();
        LocalDateTime monthStart = now.withDayOfMonth(1).atStartOfDay();
        LocalDateTime monthEnd = now.atTime(23, 59, 59);

        long newUsersThisMonth = userRepository.findAll().stream()
                .filter(user -> user.getCreatedAt() != null &&
                        user.getCreatedAt().isAfter(monthStart) && 
                        user.getCreatedAt().isBefore(monthEnd.plusSeconds(1)))
                .count();
        response.setNewUsersThisMonth(newUsersThisMonth);
    }

    private List<StatisticsResponse.TopSellingBook> getTopSellingBooks() {
        List<Order> allOrders = orderRepository.findAll().stream()
                .filter(order -> "PAID".equalsIgnoreCase(order.getStatus()))
                .collect(Collectors.toList());

        Map<Long, StatisticsResponse.TopSellingBook> bookStats = new HashMap<>();

        for (Order order : allOrders) {
            for (OrderItem item : order.getItems()) {
                Long bookId = item.getBook().getId();
                bookStats.computeIfAbsent(bookId, k -> 
                    StatisticsResponse.TopSellingBook.builder()
                        .bookId(bookId)
                        .title(item.getBook().getTitle())
                        .author(item.getBook().getAuthor())
                        .imageUrl(item.getBook().getImageUrl())
                        .totalQuantitySold(0)
                        .totalRevenue(BigDecimal.ZERO)
                        .build()
                ).setTotalQuantitySold(
                    bookStats.get(bookId).getTotalQuantitySold() + item.getQuantity()
                );

                bookStats.get(bookId).setTotalRevenue(
                    bookStats.get(bookId).getTotalRevenue().add(item.getSubtotal())
                );
            }
        }

        // Top 10 sách bán chạy
        return bookStats.values().stream()
                .sorted((a, b) -> b.getTotalQuantitySold() - a.getTotalQuantitySold())
                .limit(10)
                .collect(Collectors.toList());
    }

    private List<StatisticsResponse.DailyRevenue> getLast7DaysRevenue() {
        List<Order> allOrders = orderRepository.findAll().stream()
                .filter(order -> "PAID".equalsIgnoreCase(order.getStatus()) && order.getCreatedAt() != null)
                .collect(Collectors.toList());

        Map<LocalDate, StatisticsResponse.DailyRevenue> dailyMap = new LinkedHashMap<>();

        // Initialize last 7 days
        for (int i = 6; i >= 0; i--) {
            LocalDate date = LocalDate.now().minusDays(i);
            dailyMap.put(date, StatisticsResponse.DailyRevenue.builder()
                    .date(date.toString())
                    .revenue(BigDecimal.ZERO)
                    .orderCount(0L)
                    .build());
        }

        // Aggregate data
        for (Order order : allOrders) {
            if (order.getCreatedAt() != null) {
                LocalDate orderDate = order.getCreatedAt().toLocalDate();
                if (dailyMap.containsKey(orderDate)) {
                    StatisticsResponse.DailyRevenue daily = dailyMap.get(orderDate);
                    daily.setRevenue(daily.getRevenue().add(order.getTotalAmount()));
                    daily.setOrderCount(daily.getOrderCount() + 1);
                }
            }
        }

        return new ArrayList<>(dailyMap.values());
    }

    private List<StatisticsResponse.MonthlyRevenue> getLast12MonthsRevenue() {
        List<Order> allOrders = orderRepository.findAll().stream()
                .filter(order -> "PAID".equalsIgnoreCase(order.getStatus()) && order.getCreatedAt() != null)
                .collect(Collectors.toList());

        Map<YearMonth, StatisticsResponse.MonthlyRevenue> monthlyMap = new LinkedHashMap<>();

        // Initialize last 12 months
        for (int i = 11; i >= 0; i--) {
            YearMonth month = YearMonth.now().minusMonths(i);
            monthlyMap.put(month, StatisticsResponse.MonthlyRevenue.builder()
                    .month(month.toString())
                    .revenue(BigDecimal.ZERO)
                    .orderCount(0L)
                    .build());
        }

        // Aggregate data
        for (Order order : allOrders) {
            if (order.getCreatedAt() != null) {
                YearMonth orderMonth = YearMonth.from(order.getCreatedAt());
                if (monthlyMap.containsKey(orderMonth)) {
                    StatisticsResponse.MonthlyRevenue monthly = monthlyMap.get(orderMonth);
                    monthly.setRevenue(monthly.getRevenue().add(order.getTotalAmount()));
                    monthly.setOrderCount(monthly.getOrderCount() + 1);
                }
            }
        }

        return new ArrayList<>(monthlyMap.values());
    }

    private StatisticsResponse.OrderStatusStats getOrderStatusStats() {
        List<Order> allOrders = orderRepository.findAll();

        long pending = allOrders.stream()
                .filter(order -> "PENDING".equalsIgnoreCase(order.getStatus()))
                .count();

        long paid = allOrders.stream()
                .filter(order -> "PAID".equalsIgnoreCase(order.getStatus()))
                .count();

        long cancelled = allOrders.stream()
                .filter(order -> "CANCELLED".equalsIgnoreCase(order.getStatus()))
                .count();

        long failed = allOrders.stream()
                .filter(order -> "FAILED".equalsIgnoreCase(order.getStatus()))
                .count();

        return StatisticsResponse.OrderStatusStats.builder()
                .pending(pending)
                .paid(paid)
                .cancelled(cancelled)
                .failed(failed)
                .build();
    }
}
