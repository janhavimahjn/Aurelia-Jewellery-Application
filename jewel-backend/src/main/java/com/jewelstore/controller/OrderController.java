
package com.jewelstore.controller;

import com.jewelstore.dto.OrderRequest;
import com.jewelstore.entity.Order;
import com.jewelstore.service.OrderService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "http://localhost:5173")
public class OrderController {

        private final OrderService orderService;

        public OrderController(OrderService orderService) {
                this.orderService = orderService;
        }

        // PLACE ORDER
        @PostMapping
        @PreAuthorize("hasRole('CUSTOMER')")
        public ResponseEntity<Order> placeOrder(
                        @RequestBody OrderRequest request,
                        Authentication authentication) {

                request.setEmail(authentication.getName());

                return ResponseEntity
                                .status(HttpStatus.CREATED)
                                .body(orderService.placeOrder(request));
        }

        // CUSTOMER ORDER HISTORY
        @GetMapping("/my-orders")
        @PreAuthorize("hasRole('CUSTOMER')")
        public ResponseEntity<List<Order>> getMyOrders(
                        Authentication authentication) {

                return ResponseEntity.ok(
                                orderService.getCustomerOrders(
                                                authentication.getName()));
        }

        // CUSTOMER PAYMENT STATUS
        @GetMapping("/payment-status/{id}")
        @PreAuthorize("hasRole('CUSTOMER')")
        public ResponseEntity<Map<String, Object>> getPaymentStatus(
                        @PathVariable Long id,
                        Authentication authentication) {

                return ResponseEntity.ok(
                                orderService.getPaymentStatus(
                                                id,
                                                authentication.getName()));
        }

        // ADMIN ORDER HISTORY
        @GetMapping("/admin")
        @PreAuthorize("hasRole('ADMIN')")
        public ResponseEntity<List<Order>> getAllOrders() {

                return ResponseEntity.ok(
                                orderService.getAllOrders());
        }

        // ADMIN UPDATE ORDER STATUS
        @PutMapping("/admin/{id}/status")
        @PreAuthorize("hasRole('ADMIN')")
        public ResponseEntity<Order> updateOrderStatus(
                        @PathVariable Long id,
                        @RequestBody Map<String, String> request) {

                return ResponseEntity.ok(
                                orderService.updateOrderStatus(
                                                id,
                                                request.get("status")));
        }

        // ADMIN COLLECT COD PAYMENT
        @PutMapping("/admin/{id}/collect-payment")
        @PreAuthorize("hasRole('ADMIN')")
        public ResponseEntity<Order> collectPayment(
                        @PathVariable Long id) {

                return ResponseEntity.ok(
                                orderService.markCodPaymentReceived(id));
        }

        // CUSTOMER VIEW SINGLE ORDER
        @GetMapping("/{id}")
        @PreAuthorize("hasRole('CUSTOMER')")
        public ResponseEntity<Order> getOrderById(
                        @PathVariable Long id,
                        Authentication authentication) {

                return ResponseEntity.ok(
                                orderService.getCustomerOrder(
                                                id,
                                                authentication.getName()));
        }

        // CUSTOMER CANCEL COD ORDER
        @PutMapping("/{id}/cancel")
        @PreAuthorize("hasRole('CUSTOMER')")
        public ResponseEntity<Order> cancelOrder(
                        @PathVariable Long id,
                        Authentication authentication) {

                return ResponseEntity.ok(
                                orderService.cancelCustomerOrder(
                                                id,
                                                authentication.getName()));
        }
}
