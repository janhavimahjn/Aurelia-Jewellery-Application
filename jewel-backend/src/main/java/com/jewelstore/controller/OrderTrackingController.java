
package com.jewelstore.controller;

import com.jewelstore.dto.TrackingResponse;
import com.jewelstore.dto.TrackingUpdateRequest;
import com.jewelstore.service.OrderTrackingService;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/orders")
public class OrderTrackingController {

    private final OrderTrackingService trackingService;

    public OrderTrackingController(
            OrderTrackingService trackingService) {

        this.trackingService = trackingService;
    }

    // CUSTOMER TRACKING
    @GetMapping("/{orderId}/tracking")
    @PreAuthorize("hasRole('CUSTOMER')")
    public TrackingResponse getCustomerTracking(
            @PathVariable Long orderId,
            Authentication authentication) {

        return trackingService.getCustomerTracking(
                orderId,
                authentication.getName());
    }

    // ADMIN VIEW TRACKING
    @GetMapping("/admin/{orderId}/tracking")
    @PreAuthorize("hasRole('ADMIN')")
    public TrackingResponse getAdminTracking(
            @PathVariable Long orderId) {

        return trackingService.getAdminTracking(orderId);
    }

    // ADMIN UPDATE TRACKING
    @PutMapping("/admin/{orderId}/tracking")
    @PreAuthorize("hasRole('ADMIN')")
    public TrackingResponse updateTracking(
            @PathVariable Long orderId,
            @RequestBody TrackingUpdateRequest request) {

        return trackingService.updateTracking(
                orderId,
                request);
    }
}
