package com.example.demo.repository;

import com.example.demo.model.BulkOrderRequest;
import com.example.demo.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface BulkOrderRequestRepository extends JpaRepository<BulkOrderRequest, Long> {
    List<BulkOrderRequest> findByUser(User user);
    List<BulkOrderRequest> findByUserOrderByCreatedAtDesc(User user);
    List<BulkOrderRequest> findAllByOrderByCreatedAtDesc();
}
