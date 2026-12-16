
package com.jewelstore.service;

import com.jewelstore.dto.AddressRequest;
import com.jewelstore.dto.AddressResponse;
import com.jewelstore.entity.CustomerAddress;
import com.jewelstore.entity.User;
import com.jewelstore.repository.CustomerAddressRepository;
import com.jewelstore.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class CustomerAddressService {

    private final CustomerAddressRepository addressRepository;
    private final UserRepository userRepository;

    public CustomerAddressService(
            CustomerAddressRepository addressRepository,
            UserRepository userRepository) {

        this.addressRepository = addressRepository;
        this.userRepository = userRepository;
    }

    private User findUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Customer not found"));
    }

    private CustomerAddress findAddress(
            Long id,
            Long userId) {

        return addressRepository
                .findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Address not found"));
    }

    private AddressResponse toResponse(CustomerAddress a) {
        return new AddressResponse(
                a.getId(),
                a.getLabel(),
                a.getFullName(),
                a.getPhone(),
                a.getAddressLine1(),
                a.getAddressLine2(),
                a.getCity(),
                a.getState(),
                a.getPincode(),
                a.isDefaultAddress());
    }

    private void applyRequest(
            CustomerAddress address,
            AddressRequest request) {

        address.setLabel(request.label().trim());
        address.setFullName(request.fullName().trim());
        address.setPhone(request.phone().trim());

        address.setAddressLine1(
                request.addressLine1().trim());

        address.setAddressLine2(
                request.addressLine2() == null
                        ? ""
                        : request.addressLine2().trim());

        address.setCity(request.city().trim());
        address.setState(request.state().trim());
        address.setPincode(request.pincode().trim());
    }

    private List<CustomerAddress> findAllForUser(
            Long userId) {

        return addressRepository
                .findByUserIdOrderByIdAsc(userId);
    }

    private void clearDefaults(Long userId) {
        List<CustomerAddress> addresses = findAllForUser(userId);

        for (CustomerAddress address : addresses) {
            if (address.isDefaultAddress()) {
                address.setDefaultAddress(false);
            }
        }

        addressRepository.flush();
    }

    @Transactional(readOnly = true)
    public List<AddressResponse> getAddresses(
            String email) {

        User user = findUser(email);

        return findAllForUser(user.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public AddressResponse addAddress(
            String email,
            AddressRequest request) {

        User user = findUser(email);

        boolean firstAddress = addressRepository.countByUserId(user.getId()) == 0;

        boolean makeDefault = firstAddress || request.defaultAddress();

        if (makeDefault) {
            clearDefaults(user.getId());
        }

        CustomerAddress address = new CustomerAddress();

        address.setUser(user);
        applyRequest(address, request);
        address.setDefaultAddress(makeDefault);

        return toResponse(
                addressRepository.save(address));
    }

    @Transactional
    public AddressResponse updateAddress(
            String email,
            Long id,
            AddressRequest request) {

        User user = findUser(email);

        CustomerAddress address = findAddress(id, user.getId());

        boolean wasDefault = address.isDefaultAddress();

        applyRequest(address, request);

        if (request.defaultAddress()) {
            clearDefaults(user.getId());
            address.setDefaultAddress(true);
        } else if (wasDefault) {
            // Keep the existing default unless another
            // address is explicitly selected.
            address.setDefaultAddress(true);
        } else {
            address.setDefaultAddress(false);
        }

        return toResponse(
                addressRepository.save(address));
    }

    @Transactional
    public AddressResponse setDefault(
            String email,
            Long id) {

        User user = findUser(email);

        CustomerAddress address = findAddress(id, user.getId());

        clearDefaults(user.getId());

        address.setDefaultAddress(true);

        return toResponse(
                addressRepository.save(address));
    }

    @Transactional
    public void deleteAddress(
            String email,
            Long id) {

        User user = findUser(email);

        CustomerAddress address = findAddress(id, user.getId());

        boolean wasDefault = address.isDefaultAddress();

        addressRepository.delete(address);
        addressRepository.flush();

        if (wasDefault) {
            List<CustomerAddress> remaining = findAllForUser(user.getId());

            if (!remaining.isEmpty()) {
                remaining.get(0)
                        .setDefaultAddress(true);
            }
        }
    }
}
