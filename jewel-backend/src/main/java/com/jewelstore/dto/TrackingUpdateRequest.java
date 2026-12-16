
package com.jewelstore.dto;

import com.jewelstore.entity.TrackingStatus;
import java.time.LocalDateTime;

public record TrackingUpdateRequest(
        TrackingStatus status,
        String note,
        String courierName,
        String trackingNumber,
        LocalDateTime estimatedDelivery) {
}
