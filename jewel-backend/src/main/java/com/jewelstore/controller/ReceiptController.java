
package com.jewelstore.controller;

import com.jewelstore.service.ReceiptService;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;

@RestController
@RequestMapping("/api/receipts")
public class ReceiptController {

    private final ReceiptService receiptService;

    public ReceiptController(ReceiptService receiptService) {
        this.receiptService = receiptService;
    }

    @GetMapping("/{orderId}")
    public ResponseEntity<byte[]> getReceipt(
            @PathVariable Long orderId,
            @RequestParam(defaultValue = "false") boolean download,
            Authentication authentication) throws IOException {

        byte[] pdf = receiptService.generateReceipt(
                orderId, authentication.getName());

        String disposition = download
                ? "attachment"
                : "inline";

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        disposition +
                                "; filename=\"Aurelia-Receipt-" +
                                orderId + ".pdf\"")
                .body(pdf);
    }
}
