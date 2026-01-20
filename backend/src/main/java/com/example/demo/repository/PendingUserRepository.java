package com.example.demo.repository;

import com.example.demo.model.PendingUser;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.stereotype.Repository;

import java.util.Optional;

public interface PendingUserRepository extends JpaRepository<PendingUser, Long> {
    Optional<PendingUser> findByEmail(String email);
    
    @Modifying
    @jakarta.transaction.Transactional
    void deleteByEmail(String email);
}