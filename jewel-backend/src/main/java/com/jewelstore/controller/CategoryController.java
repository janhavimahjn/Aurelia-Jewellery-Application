
package com.jewelstore.controller;

import com.jewelstore.entity.Category;
import com.jewelstore.repository.CategoryRepository;
import com.jewelstore.repository.ProductRepository;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    public CategoryController(
            CategoryRepository categoryRepository,
            ProductRepository productRepository) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
    }

    @GetMapping
    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public ResponseEntity<?> addCategory(
            @RequestBody Map<String, String> request) {

        String name = validateName(request.get("name"));
        String description = validateDescription(request.get("description"));

        if (categoryRepository.existsByNameIgnoreCase(name)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message",
                            "Category already exists"));
        }

        Category category = new Category(name, description);

        try {
            Category saved = categoryRepository.saveAndFlush(category);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(saved);
        } catch (DataIntegrityViolationException ex) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message",
                            "Category name already exists"));
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public Category updateCategory(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {

        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Category not found"));

        String name = validateName(request.get("name"));
        String description = validateDescription(request.get("description"));

        categoryRepository.findByNameIgnoreCase(name)
                .filter(found -> !found.getId().equals(id))
                .ifPresent(found -> {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT,
                            "Category name already exists");
                });

        category.setName(name);
        category.setDescription(description);

        return categoryRepository.saveAndFlush(category);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public ResponseEntity<?> deleteCategory(
            @PathVariable Long id) {

        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Category not found"));

        if (productRepository.existsByCategory_Id(id)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message",
                            "Cannot delete a category containing products"));
        }

        try {
            categoryRepository.delete(category);
            categoryRepository.flush();
            return ResponseEntity.noContent().build();
        } catch (DataIntegrityViolationException ex) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message",
                            "Category is still referenced by products"));
        }
    }

    private String validateName(String value) {
        if (value == null || value.trim().isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Category name is required");
        }

        String name = value.trim();

        if (name.length() > 60) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Category name must not exceed 60 characters");
        }

        return name;
    }

    private String validateDescription(String value) {
        String description = value == null ? "" : value.trim();

        if (description.length() > 300) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Description must not exceed 300 characters");
        }

        return description;
    }
}
