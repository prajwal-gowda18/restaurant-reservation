package com.restaurant.reservation.service;

import com.restaurant.reservation.exception.ApiException;
import com.restaurant.reservation.model.*;
import com.restaurant.reservation.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ReservationService implements CrudOps<Reservation> {
    private static final long NONE = -1L;

    private final ReservationRepository repo;
    private final CustomerRepository customers;
    private final DiningTableRepository tables;

    public List<Reservation> findAll() { return repo.findAllByOrderByReservationDateDescStartTimeAsc(); }

    public List<Reservation> findByDate(LocalDate date) {
        return date == null ? findAll() : repo.findByReservationDateOrderByStartTime(date);
    }

    public Reservation get(Long id) {
        return repo.findById(id).orElseThrow(() -> ApiException.notFound("Reservation", id));
    }

    public List<DiningTable> availability(LocalDate date, LocalTime start, LocalTime end, int guests, Long excludeId) {
        if (!end.isAfter(start)) throw ApiException.badRequest("End time must be after start time.");
        return tables.findAvailable(date, start, end, guests, excludeId == null ? NONE : excludeId);
    }

    /** All booking rules live here so every entry point (UI, Postman) is checked the same way. */
    private void applyRules(Reservation r, Long selfId) {
        Long cid = r.getCustomer().getCustomerId();
        Long tid = r.getDiningTable().getTableId();
        if (cid == null || tid == null) throw ApiException.badRequest("Customer and table must be selected.");
        r.setCustomer(customers.findById(cid).orElseThrow(() -> ApiException.notFound("Customer", cid)));
        DiningTable table = tables.findById(tid).orElseThrow(() -> ApiException.notFound("Dining table", tid));
        r.setDiningTable(table);

        if (!r.getEndTime().isAfter(r.getStartTime()))
            throw ApiException.badRequest("End time must be after start time.");
        if (selfId == null && r.getReservationDate().isBefore(LocalDate.now()))
            throw ApiException.badRequest("Reservation date cannot be in the past.");
        if ("INACTIVE".equals(table.getTableStatus()))
            throw ApiException.conflict("Table " + table.getTableNumber() + " is inactive and cannot be booked.");
        if (r.getGuestCount() > table.getSeatingCapacity())
            throw ApiException.badRequest("Guest count (" + r.getGuestCount() + ") exceeds the capacity of table "
                    + table.getTableNumber() + " (" + table.getSeatingCapacity() + ").");
        if (repo.hasOverlap(tid, r.getReservationDate(), r.getStartTime(), r.getEndTime(), selfId == null ? NONE : selfId))
            throw ApiException.conflict("Table " + table.getTableNumber() + " is already reserved during that time slot.");
    }

    @Transactional
    public Reservation create(Reservation in) {
        in.setReservationId(null);
        applyRules(in, null);
        in.setStatus(Reservation.BOOKED);
        in.setReservationCode("RSV-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        return repo.save(in);
    }

    @Transactional
    public Reservation update(Long id, Reservation in) {
        Reservation r = get(id);
        if (!isActive(r))
            throw ApiException.conflict("A " + r.getStatus().toLowerCase().replace('_', ' ') + " reservation cannot be edited.");
        applyRules(in, id);
        r.setCustomer(in.getCustomer());
        r.setDiningTable(in.getDiningTable());
        r.setReservationDate(in.getReservationDate());
        r.setStartTime(in.getStartTime());
        r.setEndTime(in.getEndTime());
        r.setGuestCount(in.getGuestCount());
        r.setSpecialRequest(in.getSpecialRequest());
        return repo.save(r);
    }

    private boolean isActive(Reservation r) {
        return Reservation.BOOKED.equals(r.getStatus()) || Reservation.CHECKED_IN.equals(r.getStatus());
    }

    /** Cancelling frees the interval because overlap checks ignore CANCELLED reservations. */
    @Transactional
    public Reservation cancel(Long id) {
        Reservation r = get(id);
        if (!Reservation.BOOKED.equals(r.getStatus()))
            throw ApiException.conflict("Only a BOOKED reservation can be cancelled (current status: " + r.getStatus() + ").");
        r.setStatus(Reservation.CANCELLED);
        return repo.save(r);
    }

    @Transactional
    public Reservation checkIn(Long id) {
        Reservation r = get(id);
        if (!Reservation.BOOKED.equals(r.getStatus()))
            throw ApiException.conflict("Only a BOOKED reservation can be checked in (current status: " + r.getStatus() + ").");
        r.setStatus(Reservation.CHECKED_IN);
        r.getDiningTable().setTableStatus("OCCUPIED");
        tables.save(r.getDiningTable());
        return repo.save(r);
    }

    @Transactional
    public Reservation complete(Long id) {
        Reservation r = get(id);
        if (!Reservation.CHECKED_IN.equals(r.getStatus()))
            throw ApiException.conflict("Only a CHECKED_IN reservation can be completed.");
        r.setStatus(Reservation.COMPLETED);
        r.getDiningTable().setTableStatus("AVAILABLE");
        tables.save(r.getDiningTable());
        return repo.save(r);
    }

    @Transactional
    public void delete(Long id) {
        Reservation r = get(id);
        if (Reservation.CHECKED_IN.equals(r.getStatus()))
            throw ApiException.conflict("A checked-in reservation cannot be deleted. Complete it first.");
        repo.delete(r);
    }
}
