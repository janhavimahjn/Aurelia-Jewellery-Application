
package com.jewelstore.controller;

import com.jewelstore.entity.User;
import com.jewelstore.entity.Role;
import com.jewelstore.repository.UserRepository;
import com.jewelstore.repository.OrderRepository;
import com.jewelstore.entity.Order;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/admin/customers")
@PreAuthorize("hasRole('ADMIN')")
public class AdminCustomerController {

    private final UserRepository userRepository;
    private final OrderRepository orderRepository;

    public AdminCustomerController(
            UserRepository userRepository,
            OrderRepository orderRepository) {
        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
    }

    public record CustomerResponse(
            Long id,
            String name,
            String email,
            String phone,
            LocalDateTime createdAt,
            int totalOrders,
            BigDecimal totalSpent) {
    }

    public record CustomerOrderResponse(
            Long id,
            LocalDateTime orderDate,
            String status,
            BigDecimal totalAmount,
            String paymentStatus) {
    }

    @GetMapping
    public List<CustomerResponse> getCustomers() {
        return userRepository.findAll().stream()
                .filter(user -> user.getRole() == Role.CUSTOMER)
                .map(this::toCustomerResponse)
                .toList();
    }

    @GetMapping("/{id}/orders")
    public List<CustomerOrderResponse> getCustomerOrders(
            @PathVariable Long id) {

        User customer = findCustomer(id);

        return orderRepository
                .findByEmailOrderByOrderDateDesc(customer.getEmail())
                .stream()
                .map(order -> new CustomerOrderResponse(
                        order.getId(),
                        order.getOrderDate(),
                        order.getStatus(),
                        order.getTotalAmount(),
                        order.getPaymentStatus()))
                .toList();
    }

    private User findCustomer(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Customer not found"));

        if (user.getRole() != Role.CUSTOMER) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Customer not found");
        }

        return user;
    }

    private CustomerResponse toCustomerResponse(User user) {
        List<Order> orders = orderRepository
                .findByEmailOrderByOrderDateDesc(user.getEmail());

        BigDecimal totalSpent = orders.stream()
                .filter(order -> "PAID".equalsIgnoreCase(
                        String.valueOf(order.getPaymentStatus())))
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new CustomerResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getPhone(),
                user.getCreatedAt(),
                orders.size(),
                totalSpent);
    }
}
