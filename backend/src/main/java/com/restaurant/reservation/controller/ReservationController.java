package com.restaurant.reservation.controller;

import com.restaurant.reservation.model.DiningTable;
import com.restaurant.reservation.model.Reservation;
import com.restaurant.reservation.service.ReservationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@RestController
@RequestMapping("/api/reservations")
@RequiredArgsConstructor
public class ReservationController {
    private final ReservationService service;

    /** Optional ?date=yyyy-MM-dd filter for the daily reservation list. */
    @GetMapping
    public List<Reservation> list(@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return service.findByDate(date);
    }

    /** Tables that are free for the slot and big enough for the party. */
    @GetMapping("/availability")
    public List<DiningTable> availability(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam @DateTimeFormat(pattern = "HH:mm[:ss]") LocalTime startTime,
            @RequestParam @DateTimeFormat(pattern = "HH:mm[:ss]") LocalTime endTime,
            @RequestParam(defaultValue = "1") int guests,
            @RequestParam(required = false) Long excludeReservationId) {
        return service.availability(date, startTime, endTime, guests, excludeReservationId);
    }

    @GetMapping("/{id}")
    public Reservation get(@PathVariable Long id) { return service.get(id); }

    @PostMapping
    public ResponseEntity<Reservation> create(@Valid @RequestBody Reservation body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(body));
    }

    @PutMapping("/{id}")
    public Reservation update(@PathVariable Long id, @Valid @RequestBody Reservation body) { return service.update(id, body); }

    @PatchMapping("/{id}/cancel")
    public Reservation cancel(@PathVariable Long id) { return service.cancel(id); }

    @PatchMapping("/{id}/check-in")
    public Reservation checkIn(@PathVariable Long id) { return service.checkIn(id); }

    @PatchMapping("/{id}/complete")
    public Reservation complete(@PathVariable Long id) { return service.complete(id); }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
