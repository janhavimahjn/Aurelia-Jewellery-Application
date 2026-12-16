
package com.jewelstore.service;

import com.jewelstore.dto.TrackingResponse;
import com.jewelstore.dto.TrackingUpdateRequest;
import com.jewelstore.entity.Order;
import com.jewelstore.entity.OrderTracking;
import com.jewelstore.entity.OrderTrackingHistory;
import com.jewelstore.entity.TrackingStatus;
import com.jewelstore.repository.OrderRepository;
import com.jewelstore.repository.OrderTrackingRepository;
import com.jewelstore.repository.OrderTrackingHistoryRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Locale;

@Service
public class OrderTrackingService {

    private final OrderRepository orderRepository;
    private final OrderTrackingRepository trackingRepository;
    private final OrderTrackingHistoryRepository historyRepository;

    public OrderTrackingService(
            OrderRepository orderRepository,
            OrderTrackingRepository trackingRepository,
            OrderTrackingHistoryRepository historyRepository) {

        this.orderRepository = orderRepository;
        this.trackingRepository = trackingRepository;
        this.historyRepository = historyRepository;
    }

    private Order findOrder(Long orderId) {
        return orderRepository.findById(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Order not found"));
    }

    // MAP EXISTING ORDER STATUS TO TRACKING STATUS

    private TrackingStatus initialStatus(Order order) {

        String status = String.valueOf(order.getStatus())
                .toUpperCase(Locale.ROOT);

        return switch (status) {
            case "CONFIRMED" -> TrackingStatus.CONFIRMED;
            case "SHIPPED" -> TrackingStatus.SHIPPED;
            case "DELIVERED" -> TrackingStatus.DELIVERED;
            case "CANCELLED" -> TrackingStatus.CANCELLED;
            default -> TrackingStatus.PLACED;
        };
    }

    private int stage(TrackingStatus status) {
        return switch (status) {
            case PLACED -> 0;
            case CONFIRMED -> 1;
            case PACKED -> 2;
            case SHIPPED -> 3;
            case OUT_FOR_DELIVERY -> 4;
            case DELIVERED -> 5;
            case CANCELLED -> -1;
        };
    }

    // INITIALIZE TRACKING IF MISSING

    private OrderTracking initializeTracking(Order order) {

        return trackingRepository.findByOrderId(order.getId())
                .orElseGet(() -> {

                    OrderTracking tracking = new OrderTracking();

                    tracking.setOrderId(order.getId());
                    tracking.setStatus(initialStatus(order));

                    OrderTracking saved = trackingRepository.saveAndFlush(tracking);

                    addHistory(
                            order.getId(),
                            saved.getStatus(),
                            "Order tracking initialized");

                    return saved;
                });
    }

    // SAVE A HISTORY EVENT

    private void addHistory(
            Long orderId,
            TrackingStatus status,
            String note) {

        OrderTrackingHistory history = new OrderTrackingHistory();

        history.setOrderId(orderId);
        history.setStatus(status);
        history.setNote(note);

        historyRepository.saveAndFlush(history);
    }

    // CONVERT TO RESPONSE DTO

    private TrackingResponse toResponse(OrderTracking tracking) {

        List<TrackingResponse.TrackingEvent> events = historyRepository
                .findByOrderIdOrderByCreatedAtAscIdAsc(
                        tracking.getOrderId())
                .stream()
                .map(event -> new TrackingResponse.TrackingEvent(
                        event.getStatus(),
                        event.getNote(),
                        event.getCreatedAt()))
                .toList();

        return new TrackingResponse(
                tracking.getOrderId(),
                tracking.getStatus(),
                tracking.getCourierName(),
                tracking.getTrackingNumber(),
                tracking.getEstimatedDelivery(),
                tracking.getUpdatedAt(),
                events);
    }

    // SYNCHRONIZE WITH MAIN ORDER STATUS

    @Transactional
    public void syncFromOrderStatus(Order order) {

        OrderTracking tracking = initializeTracking(order);

        TrackingStatus current = tracking.getStatus();
        TrackingStatus next = initialStatus(order);

        if (current == next) {
            return;
        }

        // Cancellation is authoritative.
        if (next == TrackingStatus.CANCELLED) {
            tracking.setStatus(TrackingStatus.CANCELLED);

            trackingRepository.saveAndFlush(tracking);

            addHistory(
                    order.getId(),
                    TrackingStatus.CANCELLED,
                    "Order cancelled");

            return;
        }

        // Never reopen a terminal tracking state.
        if (current == TrackingStatus.CANCELLED ||
                current == TrackingStatus.DELIVERED) {
            return;
        }

        // Preserve PACKED while main order is CONFIRMED.
        // Preserve OUT_FOR_DELIVERY while main order is SHIPPED.
        if (stage(current) >= stage(next)) {
            return;
        }

        tracking.setStatus(next);

        trackingRepository.saveAndFlush(tracking);

        addHistory(
                order.getId(),
                next,
                "Order status updated to " +
                        next.name().replace("_", " "));
    }

    // CUSTOMER TRACKING

    @Transactional
    public TrackingResponse getCustomerTracking(
            Long orderId,
            String customerEmail) {

        Order order = findOrder(orderId);

        if (customerEmail == null ||
                order.getEmail() == null ||
                !order.getEmail().equalsIgnoreCase(
                        customerEmail)) {

            throw new AccessDeniedException(
                    "You cannot view another customer's order");
        }

        syncFromOrderStatus(order);

        OrderTracking tracking = initializeTracking(order);

        return toResponse(tracking);
    }

    // ADMIN TRACKING

    @Transactional
    public TrackingResponse getAdminTracking(Long orderId) {

        Order order = findOrder(orderId);

        syncFromOrderStatus(order);

        return toResponse(initializeTracking(order));
    }

    // ADMIN UPDATE TRACKING

    @Transactional
    public TrackingResponse updateTracking(
            Long orderId,
            TrackingUpdateRequest request) {

        if (request == null || request.status() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Tracking status is required");
        }

        Order order = findOrder(orderId);

        syncFromOrderStatus(order);

        OrderTracking tracking = initializeTracking(order);

        TrackingStatus current = tracking.getStatus();
        TrackingStatus next = request.status();

        if (current == TrackingStatus.CANCELLED ||
                current == TrackingStatus.DELIVERED) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Tracking is already in a terminal state");
        }

        if (next == TrackingStatus.CANCELLED) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Use the existing order cancellation workflow");
        }

        if (stage(next) < stage(current)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cannot move tracking backwards");
        }

        String orderStatus = String.valueOf(order.getStatus())
                .toUpperCase(Locale.ROOT);

        if ("CANCELLED".equals(orderStatus)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot track a cancelled order");
        }

        // Require order confirmation before PACKED.
        if (stage(next) >= stage(TrackingStatus.PACKED)
                && !List.of(
                        "CONFIRMED", "SHIPPED", "DELIVERED").contains(orderStatus)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Confirm the order before packing");
        }

        // SHIPPED and later stages require the main
        // order to be SHIPPED or DELIVERED.
        if (stage(next) >= stage(TrackingStatus.SHIPPED)
                && !List.of("SHIPPED", "DELIVERED")
                        .contains(orderStatus)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Mark the order SHIPPED in Order Management first");
        }

        // Delivered requires main order to be DELIVERED.
        if (next == TrackingStatus.DELIVERED &&
                !"DELIVERED".equals(orderStatus)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Mark the order DELIVERED in Order Management first");
        }

        boolean statusChanged = current != next;

        if (statusChanged) {
            tracking.setStatus(next);
        }

        if (request.courierName() != null) {
            tracking.setCourierName(
                    request.courierName().trim());
        }

        if (request.trackingNumber() != null) {
            tracking.setTrackingNumber(
                    request.trackingNumber().trim());
        }

        if (request.estimatedDelivery() != null) {
            tracking.setEstimatedDelivery(
                    request.estimatedDelivery());
        }

        trackingRepository.saveAndFlush(tracking);

        if (statusChanged) {
            addHistory(
                    orderId,
                    next,
                    request.note() == null ||
                            request.note().isBlank()
                                    ? "Tracking updated by admin"
                                    : request.note().trim());
        }

        return toResponse(tracking);
    }
}
