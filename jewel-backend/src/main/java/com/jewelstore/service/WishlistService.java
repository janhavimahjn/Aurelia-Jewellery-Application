
package com.jewelstore.service;

import com.jewelstore.entity.Product;
import com.jewelstore.entity.Wishlist;
import com.jewelstore.repository.ProductRepository;
import com.jewelstore.repository.WishlistRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class WishlistService {

    private final WishlistRepository wishlistRepository;
    private final ProductRepository productRepository;

    public WishlistService(
            WishlistRepository wishlistRepository,
            ProductRepository productRepository) {

        this.wishlistRepository = wishlistRepository;
        this.productRepository = productRepository;
    }

    public List<Wishlist> getWishlist(String email) {
        return wishlistRepository.findByEmail(email);
    }

    @Transactional
    public Wishlist addToWishlist(
            String email,
            Long productId) {

        return wishlistRepository
                .findByEmailAndProductId(email, productId)
                .orElseGet(() -> {

                    Product product = productRepository
                            .findById(productId)
                            .orElseThrow(() -> new IllegalArgumentException(
                                    "Product not found"));

                    Wishlist wishlist = new Wishlist();
                    wishlist.setEmail(email);
                    wishlist.setProduct(product);

                    return wishlistRepository.save(wishlist);
                });
    }

    @Transactional
    public void removeFromWishlist(
            String email,
            Long productId) {

        Wishlist wishlist = wishlistRepository
                .findByEmailAndProductId(email, productId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Product not found in wishlist"));

        wishlistRepository.delete(wishlist);
    }
}
