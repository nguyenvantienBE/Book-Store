package com.nguyenvantien.demo.repository;

import com.nguyenvantien.demo.entity.Order;
import com.nguyenvantien.demo.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    
    Optional<Order> findByOrderCode(String orderCode);
    
    Page<Order> findByUser(User user, Pageable pageable);
    
    Page<Order> findByStatus(String status, Pageable pageable);
    
    boolean existsByOrderCode(String orderCode);
}
