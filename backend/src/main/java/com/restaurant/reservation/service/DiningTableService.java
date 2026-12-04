package com.restaurant.reservation.service;

import com.restaurant.reservation.exception.ApiException;
import com.restaurant.reservation.model.DiningTable;
import com.restaurant.reservation.model.Reservation;
import com.restaurant.reservation.repository.DiningTableRepository;
import com.restaurant.reservation.repository.ReservationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DiningTableService implements CrudOps<DiningTable> {
    private final DiningTableRepository repo;
    private final ReservationRepository reservations;

    public List<DiningTable> findAll() { return repo.findAll(Sort.by("tableNumber")); }

    public DiningTable get(Long id) {
        return repo.findById(id).orElseThrow(() -> ApiException.notFound("Dining table", id));
    }

    private void ensureUnique(String number, Long selfId) {
        repo.findByTableNumberIgnoreCase(number.trim()).ifPresent(t -> {
            if (!t.getTableId().equals(selfId))
                throw ApiException.conflict("Table number '" + number.trim() + "' already exists.");
        });
    }

    @Transactional
    public DiningTable create(DiningTable t) {
        t.setTableId(null);
        t.setTableNumber(t.getTableNumber().trim());
        ensureUnique(t.getTableNumber(), null);
        return repo.save(t);
    }

    @Transactional
    public DiningTable update(Long id, DiningTable in) {
        DiningTable t = get(id);
        ensureUnique(in.getTableNumber(), id);
        if ("INACTIVE".equals(in.getTableStatus()) && hasFutureBookings(id))
            throw ApiException.conflict("Table has future reservations. Cancel or move them before deactivating it.");
        t.setTableNumber(in.getTableNumber().trim());
        t.setSeatingCapacity(in.getSeatingCapacity());
        t.setSectionName(in.getSectionName());
        t.setTableStatus(in.getTableStatus());
        return repo.save(t);
    }

    private boolean hasFutureBookings(Long id) {
        return reservations.existsByDiningTable_TableIdAndReservationDateGreaterThanEqualAndStatusIn(
                id, LocalDate.now(), List.of(Reservation.BOOKED, Reservation.CHECKED_IN));
    }

    /** Rule: no delete with future reservations; tables with booking history are deactivated instead. */
    @Transactional
    public void delete(Long id) {
        get(id);
        if (hasFutureBookings(id))
            throw ApiException.conflict("Table has future reservations and cannot be deleted.");
        if (reservations.existsByDiningTable_TableId(id))
            throw ApiException.conflict("Table has reservation history. Set its status to INACTIVE instead of deleting it.");
        repo.deleteById(id);
    }
}
