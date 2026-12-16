
package com.jewelstore.config;

import com.jewelstore.entity.Category;
import com.jewelstore.entity.Product;
import com.jewelstore.repository.CategoryRepository;
import com.jewelstore.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;
import java.util.List;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner loadSampleData(
            CategoryRepository categoryRepository,
            ProductRepository productRepository) {

        return args -> {
            if (categoryRepository.count() == 0) {
                categoryRepository.saveAll(List.of(
                        new Category("Rings", "Minimal rings for every day"),
                        new Category("Necklaces", "Everyday necklaces and pendants"),
                        new Category("Earrings", "Modern earrings and studs"),
                        new Category("Bracelets", "Simple and elegant bracelets")));
            }

            if (productRepository.count() == 0) {
                Category rings = categoryRepository
                        .findByNameIgnoreCase("Rings").orElseThrow();

                Category necklaces = categoryRepository
                        .findByNameIgnoreCase("Necklaces").orElseThrow();

                Category earrings = categoryRepository
                        .findByNameIgnoreCase("Earrings").orElseThrow();

                Category bracelets = categoryRepository
                        .findByNameIgnoreCase("Bracelets").orElseThrow();

                productRepository.saveAll(List.of(
                        new Product(
                                "Golden Hour Ring",
                                "A minimalist ring for everyday styling.",
                                new BigDecimal("2499.00"),
                                rings,
                                "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=700",
                                20, true),
                        new Product(
                                "Classic Pendant",
                                "A delicate pendant with a timeless silhouette.",
                                new BigDecimal("3299.00"),
                                necklaces,
                                "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=700",
                                15, true),
                        new Product(
                                "Everyday Elegance",
                                "Simple earrings for daily wear.",
                                new BigDecimal("1899.00"),
                                earrings,
                                "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=700",
                                25, true),
                        new Product(
                                "Modern Bracelet",
                                "A clean, modern bracelet design.",
                                new BigDecimal("2199.00"),
                                bracelets,
                                "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=700",
                                12, false)));
            }
        };
    }
}
