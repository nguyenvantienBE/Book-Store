package com.nguyenvantien.demo.controller;

import com.nguyenvantien.demo.dto.ApiResponse;
import com.nguyenvantien.demo.dto.VNPayResponse;
import com.nguyenvantien.demo.service.OrderService;
import com.nguyenvantien.demo.service.VNPayService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.UnsupportedEncodingException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/payment")
@RequiredArgsConstructor
@Slf4j
public class PaymentController {

    private final VNPayService vnPayService;
    private final OrderService orderService;

    @PostMapping("/vnpay/create")
    public ResponseEntity<ApiResponse<VNPayResponse>> createVNPayPayment(
            @RequestParam String orderCode,
            @RequestParam long amount,
            HttpServletRequest request) {
        
        try {
            String orderInfo = "Thanh toan don hang: " + orderCode;
            String ipAddress = vnPayService.getIpAddress(request);
            
            String paymentUrl = vnPayService.createPaymentUrl(orderCode, amount, orderInfo, ipAddress);
            
            VNPayResponse response = VNPayResponse.builder()
                    .code("00")
                    .message("Success")
                    .paymentUrl(paymentUrl)
                    .build();
            
            log.info("Created VNPay payment URL for order: {}", orderCode);
            
            return ResponseEntity.ok(ApiResponse.<VNPayResponse>builder()
                    .success(true)
                    .message("Payment URL created successfully")
                    .data(response)
                    .build());
        } catch (Exception e) {
            log.error("Error creating VNPay payment", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.<VNPayResponse>builder()
                            .success(false)
                            .message("Error creating payment: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping("/vnpay-return")
    public ResponseEntity<String> vnpayReturn(HttpServletRequest request) {
        Map<String, String> params = new HashMap<>();
        request.getParameterMap().forEach((key, values) -> {
            if (values.length > 0) {
                params.put(key, values[0]);
            }
        });

        String vnpSecureHash = params.get("vnp_SecureHash");
        String vnpResponseCode = params.get("vnp_ResponseCode");
        String orderCode = params.get("vnp_TxnRef");
        String bankCode = params.get("vnp_BankCode");
        String bankTransactionNo = params.get("vnp_BankTranNo");
        String cardType = params.get("vnp_CardType");

        log.info("VNPay return params: {}", params);

        // Validate signature
        boolean isValidSignature = vnPayService.validateSignature(params, vnpSecureHash);
        
        if (isValidSignature) {
            if ("00".equals(vnpResponseCode)) {
                // Payment successful
                orderService.updatePaymentStatus(orderCode, "SUCCESS", bankCode, 
                        bankTransactionNo, cardType, vnpResponseCode, "Payment successful");
                
                String redirectUrl = String.format("http://localhost:5173/payment-success?orderCode=%s", 
                        encodeValue(orderCode));
                return ResponseEntity.status(HttpStatus.FOUND)
                        .header("Location", redirectUrl)
                        .build();
            } else {
                // Payment failed
                orderService.updatePaymentStatus(orderCode, "FAILED", bankCode, 
                        bankTransactionNo, cardType, vnpResponseCode, "Payment failed");
                
                String redirectUrl = String.format("http://localhost:5173/payment-failed?orderCode=%s&message=%s", 
                        encodeValue(orderCode), encodeValue("Payment failed"));
                return ResponseEntity.status(HttpStatus.FOUND)
                        .header("Location", redirectUrl)
                        .build();
            }
        } else {
            log.error("Invalid signature for order: {}", orderCode);
            String redirectUrl = String.format("http://localhost:5173/payment-failed?orderCode=%s&message=%s", 
                    encodeValue(orderCode), encodeValue("Invalid signature"));
            return ResponseEntity.status(HttpStatus.FOUND)
                    .header("Location", redirectUrl)
                    .build();
        }
    }

    private String encodeValue(String value) {
        try {
            return URLEncoder.encode(value, StandardCharsets.UTF_8.toString());
        } catch (UnsupportedEncodingException e) {
            log.error("Error encoding value", e);
            return value;
        }
    }
}
