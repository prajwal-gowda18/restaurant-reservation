package com.restaurant.reservation.service;

import com.restaurant.reservation.exception.ApiException;
import com.restaurant.reservation.model.Customer;
import com.restaurant.reservation.model.Reservation;
import com.restaurant.reservation.repository.CustomerRepository;
import com.restaurant.reservation.repository.ReservationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomerService implements CrudOps<Customer> {
    private final CustomerRepository repo;
    private final ReservationRepository reservations;

    public List<Customer> findAll() { return repo.findAll(Sort.by("customerName")); }

    public Customer get(Long id) {
        return repo.findById(id).orElseThrow(() -> ApiException.notFound("Customer", id));
    }

    private void ensureUnique(String phone, Long selfId) {
        repo.findByPhone(phone).ifPresent(c -> {
            if (!c.getCustomerId().equals(selfId))
                throw ApiException.conflict("A customer with phone " + phone + " is already registered.");
        });
    }

    @Transactional
    public Customer create(Customer c) {
        c.setCustomerId(null);
        ensureUnique(c.getPhone(), null);
        return repo.save(c);
    }

    @Transactional
    public Customer update(Long id, Customer in) {
        Customer c = get(id);
        ensureUnique(in.getPhone(), id);
        c.setCustomerName(in.getCustomerName());
        c.setPhone(in.getPhone());
        c.setEmail(in.getEmail());
        c.setNotes(in.getNotes());
        return repo.save(c);
    }

    /** Rule: no delete with future reservations; customers with booking history are kept for records. */
    @Transactional
    public void delete(Long id) {
        get(id);
        if (reservations.existsByCustomer_CustomerIdAndReservationDateGreaterThanEqualAndStatusIn(
                id, LocalDate.now(), List.of(Reservation.BOOKED, Reservation.CHECKED_IN)))
            throw ApiException.conflict("Customer has future reservations. Cancel them first.");
        if (reservations.existsByCustomer_CustomerId(id))
            throw ApiException.conflict("Customer has reservation history and cannot be deleted.");
        repo.deleteById(id);
    }
}
