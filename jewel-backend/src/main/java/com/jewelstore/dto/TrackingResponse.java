
package com.jewelstore.dto;

import com.jewelstore.entity.TrackingStatus;
import java.time.LocalDateTime;
import java.util.List;

public record TrackingResponse(
        Long orderId,
        TrackingStatus status,
        String courierName,
        String trackingNumber,
        LocalDateTime estimatedDelivery,
        LocalDateTime updatedAt,
        List<TrackingEvent> history) {
    public record TrackingEvent(
            TrackingStatus status,
            String note,
            LocalDateTime createdAt) {
    }
}
