
package com.jewelstore.repository;

import com.jewelstore.entity.Order;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface OrderRepository
                extends JpaRepository<Order, Long> {

        // CUSTOMER ORDER HISTORY
        @EntityGraph(attributePaths = {
                        "items",
                        "items.product"
        })
        List<Order> findByEmailOrderByOrderDateDesc(
                        String email);

        // ADMIN ORDER HISTORY
        @EntityGraph(attributePaths = {
                        "items",
                        "items.product"
        })
        List<Order> findAllByOrderByOrderDateDesc();

        // ORDER DETAILS AND RECEIPTS
        @EntityGraph(attributePaths = {
                        "items",
                        "items.product"
        })
        @Query("SELECT o FROM Order o WHERE o.id = :id")
        Optional<Order> findWithItemsById(
                        @Param("id") Long id);

        // LOCK ORDER FOR PAYMENT AND CANCELLATION
        @Lock(LockModeType.PESSIMISTIC_WRITE)
        @EntityGraph(attributePaths = {
                        "items",
                        "items.product"
        })
        @Query("SELECT o FROM Order o WHERE o.id = :id")
        Optional<Order> findByIdForUpdate(
                        @Param("id") Long id);

        // LEGACY PAYMENT LOOKUP
        // Retained only if historical payment code still uses it.
        Optional<Order> findByRazorpayOrderId(
                        String razorpayOrderId);
}
