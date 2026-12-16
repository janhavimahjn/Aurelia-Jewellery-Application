
package com.jewelstore.repository;

import com.jewelstore.entity.OrderTracking;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface OrderTrackingRepository
        extends JpaRepository<OrderTracking, Long> {

    Optional<OrderTracking> findByOrderId(Long orderId);
}
