
package com.jewelstore.dto;

public record AddressResponse(
        Long id,
        String label,
        String fullName,
        String phone,
        String addressLine1,
        String addressLine2,
        String city,
        String state,
        String pincode,
        boolean defaultAddress) {
}
