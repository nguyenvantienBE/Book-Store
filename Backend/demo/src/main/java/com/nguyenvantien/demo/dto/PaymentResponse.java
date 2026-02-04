package com.nguyenvantien.demo.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PaymentResponse {

    private Long id;
    private String transactionId;
    private String paymentMethod;
    private BigDecimal amount;
    private String status;
    private String bankCode;
    private String bankTransactionNo;
    private String cardType;
    private String responseCode;
    private String responseMessage;
    private LocalDateTime paymentTime;
    private LocalDateTime createdAt;
}
