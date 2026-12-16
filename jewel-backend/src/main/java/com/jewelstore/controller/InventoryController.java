
package com.jewelstore.controller;

import com.jewelstore.entity.InventoryTransaction;
import com.jewelstore.entity.Product;
import com.jewelstore.service.InventoryService;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/admin/inventory")
@PreAuthorize("hasRole('ADMIN')")
public class InventoryController {

    private final InventoryService inventoryService;

    public InventoryController(InventoryService inventoryService) {
        this.inventoryService = inventoryService;
    }

    public record StockAdjustmentRequest(
            Integer quantityChange,
            String reason) {
    }

    @GetMapping("/history")
    public List<InventoryTransaction> getHistory() {
        return inventoryService.getHistory();
    }

    @GetMapping("/low-stock")
    public List<Product> getLowStock(
            @RequestParam(defaultValue = "5") int threshold) {
        return inventoryService.getLowStockProducts(threshold);
    }

    @PostMapping("/{productId}/adjust")
    public InventoryTransaction adjustStock(
            @PathVariable Long productId,
            @RequestBody StockAdjustmentRequest request,
            Authentication authentication) {
        if (request.quantityChange() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Quantity change is required");
        }

        return inventoryService.adjustStock(
                productId,
                request.quantityChange(),
                request.reason(),
                authentication.getName());
    }
}
