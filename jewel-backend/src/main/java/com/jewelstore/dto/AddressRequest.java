
package com.jewelstore.dto;

import jakarta.validation.constraints.*;

public record AddressRequest(
        @NotBlank @Size(max = 30) String label,

        @NotBlank @Size(max = 100) String fullName,

        @NotBlank @Pattern(regexp = "^[6-9][0-9]{9}$", message = "Enter a valid 10-digit phone number") String phone,

        @NotBlank @Size(max = 500) String addressLine1,

        @Size(max = 500) String addressLine2,

        @NotBlank @Size(max = 100) String city,

        @NotBlank @Size(max = 100) String state,

        @NotBlank @Pattern(regexp = "^[0-9]{6}$", message = "Pincode must contain 6 digits") String pincode,

        boolean defaultAddress) {
}
