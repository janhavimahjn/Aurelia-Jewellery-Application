
package com.jewelstore.controller;

import com.jewelstore.entity.Wishlist;
import com.jewelstore.service.WishlistService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {

    private final WishlistService wishlistService;

    public WishlistController(WishlistService wishlistService) {
        this.wishlistService = wishlistService;
    }

    @GetMapping
    public ResponseEntity<List<Wishlist>> getWishlist(
            Authentication authentication) {

        return ResponseEntity.ok(
                wishlistService.getWishlist(
                        authentication.getName()));
    }

    @PostMapping("/{productId}")
    public ResponseEntity<Wishlist> addToWishlist(
            @PathVariable Long productId,
            Authentication authentication) {

        return ResponseEntity.ok(
                wishlistService.addToWishlist(
                        authentication.getName(),
                        productId));
    }

    @DeleteMapping("/{productId}")
    public ResponseEntity<Void> removeFromWishlist(
            @PathVariable Long productId,
            Authentication authentication) {

        wishlistService.removeFromWishlist(
                authentication.getName(),
                productId);

        return ResponseEntity.noContent().build();
    }
}
