package com.nguyenvantien.demo.repository;

import com.nguyenvantien.demo.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {
    
    Optional<Payment> findByTransactionId(String transactionId);
    
    Optional<Payment> findByOrder_OrderCode(String orderCode);
    
    boolean existsByTransactionId(String transactionId);
}
