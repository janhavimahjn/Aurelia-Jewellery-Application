
package com.jewelstore.service;

import com.jewelstore.dto.ProfileResponse;
import com.jewelstore.dto.ProfileUpdateRequest;
import com.jewelstore.entity.User;
import com.jewelstore.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CustomerProfileService {

    private final UserRepository userRepository;

    public CustomerProfileService(
            UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    private User findCustomer(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Customer not found"));
    }

    private ProfileResponse toResponse(User user) {
        return new ProfileResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getPhone());
    }

    @Transactional(readOnly = true)
    public ProfileResponse getProfile(String email) {
        return toResponse(findCustomer(email));
    }

    @Transactional
    public ProfileResponse updateProfile(
            String email,
            ProfileUpdateRequest request) {

        User user = findCustomer(email);

        user.setName(request.name().trim());

        user.setPhone(
                request.phone() == null ||
                        request.phone().isBlank()
                                ? null
                                : request.phone().trim());

        return toResponse(userRepository.save(user));
    }
}
