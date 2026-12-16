
package com.jewelstore.controller;

import com.jewelstore.dto.ProfileResponse;
import com.jewelstore.dto.ProfileUpdateRequest;
import com.jewelstore.service.CustomerProfileService;

import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profile")
@PreAuthorize("hasRole('CUSTOMER')")
public class CustomerProfileController {

    private final CustomerProfileService service;

    public CustomerProfileController(
            CustomerProfileService service) {
        this.service = service;
    }

    @GetMapping("/me")
    public ProfileResponse getProfile(
            Authentication authentication) {

        return service.getProfile(
                authentication.getName());
    }

    @PutMapping("/me")
    public ProfileResponse updateProfile(
            Authentication authentication,
            @Valid @RequestBody ProfileUpdateRequest request) {

        return service.updateProfile(
                authentication.getName(),
                request);
    }
}
