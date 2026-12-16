
package com.jewelstore.repository;

import com.jewelstore.entity.Wishlist;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface WishlistRepository
        extends JpaRepository<Wishlist, Long> {

    List<Wishlist> findByEmail(String email);

    Optional<Wishlist> findByEmailAndProductId(
            String email,
            Long productId);

    boolean existsByEmailAndProductId(
            String email,
            Long productId);
}
