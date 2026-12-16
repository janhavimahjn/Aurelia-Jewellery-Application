
package com.jewelstore.repository;

import com.jewelstore.entity.Product;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ProductRepository
                extends JpaRepository<Product, Long> {

        List<Product> findByCategory_NameIgnoreCase(String category);

        List<Product> findByNameContainingIgnoreCase(String name);

        List<Product> findByFeaturedTrue();

        boolean existsByCategory_Id(Long categoryId);

        @Lock(LockModeType.PESSIMISTIC_WRITE)
        @Query("SELECT p FROM Product p WHERE p.id = :id")
        Optional<Product> findByIdForUpdate(
                        @Param("id") Long id);

        @Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
        @Query("SELECT p FROM Product p WHERE p.id = :id")
        Optional<Product> findByIdForStockUpdate(
                        @Param("id") Long id);
}
