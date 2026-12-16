
package com.jewelstore.service;

import com.jewelstore.entity.InventoryTransaction;
import com.jewelstore.entity.Product;
import com.jewelstore.repository.InventoryTransactionRepository;
import com.jewelstore.repository.ProductRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class InventoryService {

    private final ProductRepository productRepository;
    private final InventoryTransactionRepository transactionRepository;

    public InventoryService(
            ProductRepository productRepository,
            InventoryTransactionRepository transactionRepository) {
        this.productRepository = productRepository;
        this.transactionRepository = transactionRepository;
    }

    @Transactional
    public InventoryTransaction adjustStock(
            Long productId,
            int quantityChange,
            String reason,
            String adjustedBy) {

        if (quantityChange == 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Quantity change cannot be zero");
        }

        if (reason == null || reason.trim().isEmpty()
                || reason.trim().length() > 300) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Reason is required (maximum 300 characters)");
        }

        Product product = productRepository
                .findByIdForStockUpdate(productId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Product not found"));

        int previousStock = product.getStock();
        long calculated = (long) previousStock + quantityChange;

        if (calculated < 0 || calculated > Integer.MAX_VALUE) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid adjustment: resulting stock is out of range");
        }

        int newStock = (int) calculated;

        product.setStock(newStock);
        productRepository.save(product);

        InventoryTransaction transaction = new InventoryTransaction();

        transaction.setProduct(product);
        transaction.setQuantityChange(quantityChange);
        transaction.setPreviousStock(previousStock);
        transaction.setNewStock(newStock);
        transaction.setReason(reason.trim());
        transaction.setAdjustedBy(adjustedBy);

        return transactionRepository.save(transaction);
    }

    @Transactional(readOnly = true)
    public List<InventoryTransaction> getHistory() {
        return transactionRepository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional(readOnly = true)
    public List<Product> getLowStockProducts(int threshold) {
        if (threshold < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Threshold must be zero or greater");
        }

        return productRepository.findAll().stream()
                .filter(p -> p.getStock() <= threshold)
                .toList();
    }
}
