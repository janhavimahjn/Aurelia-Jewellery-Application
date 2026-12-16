
package com.jewelstore.dto;

import jakarta.validation.constraints.*;

public record ProfileUpdateRequest(
        @NotBlank @Size(max = 100) String name,

        @Pattern(regexp = "^$|^[6-9][0-9]{9}$", message = "Enter a valid 10-digit Indian phone number") String phone) {
}
