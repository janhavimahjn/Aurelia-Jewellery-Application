
package com.jewelstore.repository;

import com.jewelstore.entity.OrderTrackingHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OrderTrackingHistoryRepository
        extends JpaRepository<OrderTrackingHistory, Long> {

    List<OrderTrackingHistory> findByOrderIdOrderByCreatedAtAscIdAsc(Long orderId);
}
