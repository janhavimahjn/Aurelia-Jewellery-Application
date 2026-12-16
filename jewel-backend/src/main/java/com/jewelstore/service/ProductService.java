
package com.jewelstore.service;

import com.jewelstore.entity.Category;
import com.jewelstore.entity.Product;
import com.jewelstore.repository.CategoryRepository;
import com.jewelstore.repository.ProductRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@Transactional
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public ProductService(
            ProductRepository productRepository,
            CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }

    @Transactional(readOnly = true)
    public List<Product> getAllProducts(
            String category, String search, Boolean featured) {

        List<Product> products;

        if (category != null && !category.isBlank()) {
            products = productRepository.findByCategory_NameIgnoreCase(category);
        } else if (Boolean.TRUE.equals(featured)) {
            products = productRepository.findByFeaturedTrue();
        } else if (search != null && !search.isBlank()) {
            products = productRepository.findByNameContainingIgnoreCase(search);
        } else {
            products = productRepository.findAll();
        }

        if (search != null && !search.isBlank()
                && category != null && !category.isBlank()) {
            String term = search.trim().toLowerCase();
            products = products.stream()
                    .filter(p -> p.getName().toLowerCase()
                            .contains(term))
                    .toList();
        }

        return products;
    }

    @Transactional(readOnly = true)
    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Product not found"));
    }

    public Product createProduct(Product product) {
        product.setCategory(
                getCategory(product.getCategory().getId()));
        return productRepository.save(product);
    }

    public Product updateProduct(Long id, Product updated) {
        Product existing = getProductById(id);

        existing.setName(updated.getName());
        existing.setDescription(updated.getDescription());
        existing.setPrice(updated.getPrice());
        existing.setImageUrl(updated.getImageUrl());
        existing.setStock(updated.getStock());
        existing.setFeatured(updated.isFeatured());
        existing.setCategory(
                getCategory(updated.getCategory().getId()));

        return productRepository.save(existing);
    }

    public void deleteProduct(Long id) {
        Product existing = getProductById(id);
        productRepository.delete(existing);
    }

    private Category getCategory(Long categoryId) {
        if (categoryId == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Category ID is required");
        }

        return categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Invalid category ID"));
    }
}
