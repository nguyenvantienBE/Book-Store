package com.nguyenvantien.demo.service;

import com.nguyenvantien.demo.dto.*;
import com.nguyenvantien.demo.entity.*;
import com.nguyenvantien.demo.exception.ResourceNotFoundException;
import com.nguyenvantien.demo.repository.BookRepository;
import com.nguyenvantien.demo.repository.OrderRepository;
import com.nguyenvantien.demo.repository.PaymentRepository;
import com.nguyenvantien.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class OrderService {

    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final BookRepository bookRepository;
    private final UserRepository userRepository;
    private final BookService bookService;

    @Transactional
    public OrderResponse createOrder(OrderRequest request) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // Generate unique order code
        String orderCode = generateOrderCode();

        // Calculate total amount
        BigDecimal totalAmount = BigDecimal.ZERO;
        Order order = Order.builder()
                .orderCode(orderCode)
                .user(user)
                .status("PENDING")
                .shippingAddress(request.getShippingAddress())
                .phoneNumber(request.getPhoneNumber())
                .note(request.getNote())
                .build();

        // Create order items
        for (OrderItemRequest itemRequest : request.getItems()) {
            Book book = bookRepository.findById(itemRequest.getBookId())
                    .orElseThrow(() -> new ResourceNotFoundException("Book not found with id: " + itemRequest.getBookId()));

            if (book.getQuantity() < itemRequest.getQuantity()) {
                throw new IllegalArgumentException("Insufficient stock for book: " + book.getTitle());
            }

            BigDecimal subtotal = book.getPrice().multiply(BigDecimal.valueOf(itemRequest.getQuantity()));
            totalAmount = totalAmount.add(subtotal);

            OrderItem orderItem = OrderItem.builder()
                    .book(book)
                    .quantity(itemRequest.getQuantity())
                    .price(book.getPrice())
                    .subtotal(subtotal)
                    .build();

            order.addItem(orderItem);

            // Update book quantity
            book.setQuantity(book.getQuantity() - itemRequest.getQuantity());
            bookRepository.save(book);
        }

        order.setTotalAmount(totalAmount);
        Order savedOrder = orderRepository.save(order);

        // Create payment record
        Payment payment = Payment.builder()
                .order(savedOrder)
                .transactionId(orderCode)
                .paymentMethod(request.getPaymentMethod())
                .amount(totalAmount)
                .status("PENDING")
                .build();
        paymentRepository.save(payment);

        log.info("Created order: {} for user: {}", orderCode, email);
        return mapToOrderResponse(savedOrder);
    }

    @Transactional(readOnly = true)
    public OrderResponse getOrderByCode(String orderCode) {
        Order order = orderRepository.findByOrderCode(orderCode)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with code: " + orderCode));
        return mapToOrderResponse(order);
    }

    @Transactional(readOnly = true)
    public Page<OrderResponse> getUserOrders(Pageable pageable) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Page<Order> orders = orderRepository.findByUser(user, pageable);
        return orders.map(this::mapToOrderResponse);
    }

    @Transactional(readOnly = true)
    public Page<OrderResponse> getAllOrders(Pageable pageable) {
        Page<Order> orders = orderRepository.findAll(pageable);
        return orders.map(this::mapToOrderResponse);
    }

    @Transactional
    public void updateOrderStatus(String orderCode, String status) {
        Order order = orderRepository.findByOrderCode(orderCode)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with code: " + orderCode));
        order.setStatus(status);
        orderRepository.save(order);
        log.info("Updated order status: {} to {}", orderCode, status);
    }

    @Transactional
    public void updatePaymentStatus(String orderCode, String status, String bankCode, 
                                    String bankTransactionNo, String cardType, 
                                    String responseCode, String responseMessage) {
        Payment payment = paymentRepository.findByOrder_OrderCode(orderCode)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found for order: " + orderCode));
        
        payment.setStatus(status);
        payment.setBankCode(bankCode);
        payment.setBankTransactionNo(bankTransactionNo);
        payment.setCardType(cardType);
        payment.setResponseCode(responseCode);
        payment.setResponseMessage(responseMessage);
        
        if ("SUCCESS".equals(status)) {
            payment.setPaymentTime(LocalDateTime.now());
            updateOrderStatus(orderCode, "PAID");
        } else {
            updateOrderStatus(orderCode, "FAILED");
        }
        
        paymentRepository.save(payment);
        log.info("Updated payment status for order: {} to {}", orderCode, status);
    }

    private String generateOrderCode() {
        String code;
        do {
            code = "ORD" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        } while (orderRepository.existsByOrderCode(code));
        return code;
    }

    private OrderResponse mapToOrderResponse(Order order) {
        List<OrderItemResponse> items = order.getItems().stream()
                .map(item -> OrderItemResponse.builder()
                        .id(item.getId())
                        .book(bookService.mapToResponse(item.getBook()))
                        .quantity(item.getQuantity())
                        .price(item.getPrice())
                        .subtotal(item.getSubtotal())
                        .build())
                .collect(Collectors.toList());

        PaymentResponse paymentResponse = null;
        if (order.getPayment() != null) {
            Payment payment = order.getPayment();
            paymentResponse = PaymentResponse.builder()
                    .id(payment.getId())
                    .transactionId(payment.getTransactionId())
                    .paymentMethod(payment.getPaymentMethod())
                    .amount(payment.getAmount())
                    .status(payment.getStatus())
                    .bankCode(payment.getBankCode())
                    .bankTransactionNo(payment.getBankTransactionNo())
                    .cardType(payment.getCardType())
                    .responseCode(payment.getResponseCode())
                    .responseMessage(payment.getResponseMessage())
                    .paymentTime(payment.getPaymentTime())
                    .createdAt(payment.getCreatedAt())
                    .build();
        }

        return OrderResponse.builder()
                .id(order.getId())
                .orderCode(order.getOrderCode())
                .user(UserResponse.builder()
                        .id(order.getUser().getId())
                        .email(order.getUser().getEmail())
                        .roles(order.getUser().getRoles().stream()
                                .map(Role::getName)
                                .map(Enum::name)
                                .collect(Collectors.toList()))
                        .build())
                .totalAmount(order.getTotalAmount())
                .status(order.getStatus())
                .shippingAddress(order.getShippingAddress())
                .phoneNumber(order.getPhoneNumber())
                .note(order.getNote())
                .items(items)
                .payment(paymentResponse)
                .createdAt(order.getCreatedAt())
                .updatedAt(order.getUpdatedAt())
                .build();
    }
}
