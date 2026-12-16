
package com.jewelstore.repository;

import com.jewelstore.entity.CustomerAddress;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CustomerAddressRepository
        extends JpaRepository<CustomerAddress, Long> {

    List<CustomerAddress> findByUserIdOrderByIdAsc(
            Long userId);

    Optional<CustomerAddress> findByIdAndUserId(
            Long id,
            Long userId);

    long countByUserId(Long userId);
}
