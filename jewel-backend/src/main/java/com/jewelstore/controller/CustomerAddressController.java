
package com.jewelstore.controller;

import com.jewelstore.dto.AddressRequest;
import com.jewelstore.dto.AddressResponse;
import com.jewelstore.service.CustomerAddressService;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/addresses")
@PreAuthorize("hasRole('CUSTOMER')")
public class CustomerAddressController {

    private final CustomerAddressService service;

    public CustomerAddressController(
            CustomerAddressService service) {
        this.service = service;
    }

    @GetMapping
    public List<AddressResponse> getAddresses(
            Authentication authentication) {

        return service.getAddresses(
                authentication.getName());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AddressResponse addAddress(
            Authentication authentication,
            @Valid @RequestBody AddressRequest request) {

        return service.addAddress(
                authentication.getName(),
                request);
    }

    @PutMapping("/{id}")
    public AddressResponse updateAddress(
            @PathVariable Long id,
            Authentication authentication,
            @Valid @RequestBody AddressRequest request) {

        return service.updateAddress(
                authentication.getName(),
                id,
                request);
    }

    @PutMapping("/{id}/default")
    public AddressResponse setDefault(
            @PathVariable Long id,
            Authentication authentication) {

        return service.setDefault(
                authentication.getName(),
                id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteAddress(
            @PathVariable Long id,
            Authentication authentication) {

        service.deleteAddress(
                authentication.getName(),
                id);
    }
}
