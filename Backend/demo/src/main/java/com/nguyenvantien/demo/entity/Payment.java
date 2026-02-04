package com.nguyenvantien.demo.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "payments")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;

    @Column(nullable = false, unique = true)
    private String transactionId; // VNPay TxnRef

    @Column(length = 50)
    private String paymentMethod; // VNPAY, MOMO, COD

    @Column(nullable = false)
    private BigDecimal amount;

    @Column(length = 50)
    private String status; // PENDING, SUCCESS, FAILED

    @Column(length = 100)
    private String bankCode;

    @Column(length = 100)
    private String bankTransactionNo;

    @Column(length = 100)
    private String cardType;

    @Column(length = 1000)
    private String responseCode;

    @Column(length = 1000)
    private String responseMessage;

    private LocalDateTime paymentTime;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
