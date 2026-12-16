
package com.jewelstore.service;

import com.jewelstore.dto.OrderRequest;
import com.jewelstore.entity.Order;
import com.jewelstore.entity.OrderItem;
import com.jewelstore.entity.Product;
import com.jewelstore.repository.OrderRepository;
import com.jewelstore.repository.ProductRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.*;

@Service
public class OrderService {

        private final OrderRepository orderRepository;
        private final ProductRepository productRepository;
        private final OrderTrackingService orderTrackingService;

        public OrderService(
                        OrderRepository orderRepository,
                        ProductRepository productRepository,
                        OrderTrackingService orderTrackingService) {

                this.orderRepository = orderRepository;
                this.productRepository = productRepository;
                this.orderTrackingService = orderTrackingService;
        }

        // PLACE COD ORDER AND RESERVE STOCK

        @Transactional
        public Order placeOrder(OrderRequest request) {

                if (request == null ||
                                request.getItems() == null ||
                                request.getItems().isEmpty()) {

                        throw new IllegalArgumentException(
                                        "Your cart is empty.");
                }

                Map<Long, Integer> quantities = new TreeMap<>();

                for (OrderRequest.OrderItemRequest item : request.getItems()) {

                        if (item.getProductId() == null ||
                                        item.getQuantity() == null ||
                                        item.getQuantity() <= 0) {

                                throw new IllegalArgumentException(
                                                "Invalid product or quantity.");
                        }

                        if (quantities.putIfAbsent(
                                        item.getProductId(),
                                        item.getQuantity()) != null) {

                                throw new IllegalArgumentException(
                                                "Duplicate product in cart.");
                        }
                }

                Order order = new Order();

                order.setCustomerName(request.getCustomerName());
                order.setEmail(request.getEmail());
                order.setPhone(request.getPhone());
                order.setAddress(request.getAddress());
                order.setCity(request.getCity());
                order.setState(request.getState());
                order.setPincode(request.getPincode());

                order.setPaymentMethod("COD");
                order.setPaymentStatus("PENDING");
                order.setStatus("CONFIRMED");

                order.setRazorpayOrderId(null);
                order.setRazorpayPaymentId(null);

                BigDecimal total = BigDecimal.ZERO;

                for (Map.Entry<Long, Integer> entry : quantities.entrySet()) {

                        Product product = productRepository
                                        .findByIdForUpdate(entry.getKey())
                                        .orElseThrow(() -> new IllegalArgumentException(
                                                        "Product not found."));

                        int quantity = entry.getValue();

                        if (product.getStock() < quantity) {
                                throw new IllegalArgumentException(
                                                "Insufficient stock for " +
                                                                product.getName());
                        }

                        BigDecimal itemTotal = product.getPrice()
                                        .multiply(BigDecimal.valueOf(quantity));

                        total = total.add(itemTotal);

                        // Reserve stock.
                        product.setStock(
                                        product.getStock() - quantity);

                        OrderItem orderItem = new OrderItem();

                        orderItem.setOrder(order);
                        orderItem.setProduct(product);
                        orderItem.setQuantity(quantity);
                        orderItem.setPrice(product.getPrice());

                        order.getItems().add(orderItem);
                }

                if (total.signum() <= 0) {
                        throw new IllegalArgumentException(
                                        "Order total must be greater than zero.");
                }

                order.setTotalAmount(total);

                // SAVE ORDER FIRST TO GENERATE ORDER ID
                Order savedOrder = orderRepository.saveAndFlush(order);

                // NEW: INITIALIZE ORDER TRACKING
                orderTrackingService.syncFromOrderStatus(savedOrder);

                return savedOrder;
        }

        // CUSTOMER ORDER HISTORY

        @Transactional(readOnly = true)
        public List<Order> getCustomerOrders(String email) {

                return orderRepository
                                .findByEmailOrderByOrderDateDesc(email);
        }

        // CUSTOMER SINGLE ORDER

        @Transactional(readOnly = true)
        public Order getCustomerOrder(Long id, String email) {

                if (id == null || id <= 0) {
                        throw new ResponseStatusException(
                                        HttpStatus.BAD_REQUEST,
                                        "Invalid order ID.");
                }

                Order order = orderRepository
                                .findWithItemsById(id)
                                .orElseThrow(() -> new ResponseStatusException(
                                                HttpStatus.NOT_FOUND,
                                                "Order not found."));

                validateOwnership(order, email);

                return order;
        }

        // ADMIN ORDER HISTORY

        @Transactional(readOnly = true)
        public List<Order> getAllOrders() {

                return orderRepository
                                .findAllByOrderByOrderDateDesc();
        }

        // CUSTOMER CANCELS BEFORE SHIPPING

        @Transactional
        public Order cancelCustomerOrder(
                        Long orderId,
                        String email) {

                Order order = orderRepository
                                .findByIdForUpdate(orderId)
                                .orElseThrow(() -> new ResponseStatusException(
                                                HttpStatus.NOT_FOUND,
                                                "Order not found."));

                validateOwnership(order, email);

                return cancelCodOrder(order);
        }

        // SHARED COD CANCELLATION LOGIC

        private Order cancelCodOrder(Order order) {

                if ("CANCELLED".equalsIgnoreCase(
                                order.getStatus())) {

                        return order;
                }

                if (!"COD".equalsIgnoreCase(
                                order.getPaymentMethod())) {

                        throw new IllegalArgumentException(
                                        "This order is not a COD order.");
                }

                if (!List.of("PENDING", "CONFIRMED")
                                .contains(order.getStatus().toUpperCase(
                                                Locale.ROOT))) {

                        throw new IllegalArgumentException(
                                        "Only orders that have not shipped can be cancelled.");
                }

                if ("PAID".equalsIgnoreCase(
                                order.getPaymentStatus())) {

                        throw new IllegalArgumentException(
                                        "Paid orders require a refund process.");
                }

                // GROUP PRODUCT QUANTITIES
                Map<Long, Integer> quantities = new TreeMap<>();

                for (OrderItem item : order.getItems()) {

                        quantities.merge(
                                        item.getProduct().getId(),
                                        item.getQuantity(),
                                        Math::addExact);
                }

                // RESTORE RESERVED STOCK
                for (Map.Entry<Long, Integer> entry : quantities.entrySet()) {

                        Product product = productRepository
                                        .findByIdForUpdate(entry.getKey())
                                        .orElseThrow(() -> new IllegalArgumentException(
                                                        "Product not found."));

                        product.setStock(
                                        Math.addExact(
                                                        product.getStock(),
                                                        entry.getValue()));
                }

                order.setStatus("CANCELLED");

                Order savedOrder = orderRepository.save(order);

                // NEW: SYNCHRONIZE CANCELLATION TRACKING
                orderTrackingService.syncFromOrderStatus(savedOrder);

                return savedOrder;
        }

        // ADMIN ORDER STATUS

        @Transactional
        public Order updateOrderStatus(
                        Long id,
                        String status) {

                Order order = orderRepository
                                .findByIdForUpdate(id)
                                .orElseThrow(() -> new IllegalArgumentException(
                                                "Order not found."));

                if (status == null || status.isBlank()) {
                        throw new IllegalArgumentException(
                                        "Order status is required.");
                }

                String newStatus = status.trim().toUpperCase(Locale.ROOT);

                if ("CANCELLED".equals(newStatus)) {
                        return cancelCodOrder(order);
                }

                if (!"COD".equalsIgnoreCase(
                                order.getPaymentMethod())) {

                        throw new IllegalArgumentException(
                                        "Legacy online-payment orders require review.");
                }

                String currentStatus = order.getStatus().toUpperCase(Locale.ROOT);

                if (currentStatus.equals(newStatus)) {
                        return order;
                }

                if ("CANCELLED".equals(currentStatus)) {
                        throw new IllegalArgumentException(
                                        "Cancelled orders cannot be reopened.");
                }

                // KEEP EXISTING VALID STATUS TRANSITIONS
                boolean validTransition = ("CONFIRMED".equals(currentStatus)
                                && "SHIPPED".equals(newStatus))
                                ||
                                ("SHIPPED".equals(currentStatus)
                                                && "DELIVERED".equals(newStatus));

                if (!validTransition) {
                        throw new IllegalArgumentException(
                                        "Invalid order status transition.");
                }

                // COD MUST BE PAID BEFORE DELIVERY
                if ("DELIVERED".equals(newStatus)
                                && !"PAID".equalsIgnoreCase(
                                                order.getPaymentStatus())) {

                        throw new IllegalArgumentException(
                                        "Record COD cash collection before marking delivered.");
                }

                order.setStatus(newStatus);

                Order savedOrder = orderRepository.save(order);

                // NEW: UPDATE TRACKING AUTOMATICALLY
                orderTrackingService.syncFromOrderStatus(savedOrder);

                return savedOrder;
        }

        // ADMIN RECORDS CASH COLLECTION

        @Transactional
        public Order markCodPaymentReceived(Long id) {

                Order order = orderRepository
                                .findByIdForUpdate(id)
                                .orElseThrow(() -> new IllegalArgumentException(
                                                "Order not found."));

                if (!"COD".equalsIgnoreCase(
                                order.getPaymentMethod())) {

                        throw new IllegalArgumentException(
                                        "Not a COD order.");
                }

                if ("CANCELLED".equalsIgnoreCase(
                                order.getStatus())) {

                        throw new IllegalArgumentException(
                                        "Cannot collect payment for a cancelled order.");
                }

                if (!List.of("SHIPPED", "DELIVERED")
                                .contains(order.getStatus().toUpperCase(
                                                Locale.ROOT))) {

                        throw new IllegalArgumentException(
                                        "COD payment can be recorded after shipping.");
                }

                if ("PAID".equalsIgnoreCase(
                                order.getPaymentStatus())) {

                        return order;
                }

                order.setPaymentStatus("PAID");

                // Payment status does not change tracking stage.
                return orderRepository.save(order);
        }

        // CUSTOMER PAYMENT STATUS

        @Transactional(readOnly = true)
        public Map<String, Object> getPaymentStatus(
                        Long id,
                        String email) {

                Order order = orderRepository
                                .findById(id)
                                .orElseThrow(() -> new ResponseStatusException(
                                                HttpStatus.NOT_FOUND,
                                                "Order not found."));

                validateOwnership(order, email);

                return Map.of(
                                "orderId", order.getId(),
                                "orderStatus", order.getStatus(),
                                "paymentStatus", order.getPaymentStatus(),
                                "paymentMethod", order.getPaymentMethod());
        }

        // VERIFY ORDER OWNERSHIP

        private void validateOwnership(
                        Order order,
                        String email) {

                if (email == null ||
                                order.getEmail() == null ||
                                !order.getEmail().equalsIgnoreCase(email)) {

                        throw new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Order not found.");
                }
        }
}
