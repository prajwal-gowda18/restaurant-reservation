package com.restaurant.reservation.service;

import com.restaurant.reservation.model.Reservation;
import com.restaurant.reservation.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DashboardService {
    private final ReservationRepository reservations;
    private final DiningTableRepository tables;
    private final CustomerRepository customers;
    private final MenuItemRepository items;

    public Map<String, Object> summary() {
        List<Reservation> today = reservations.findByReservationDateOrderByStartTime(LocalDate.now());
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("todayTotal", today.size());
        m.put("todayBooked", today.stream().filter(r -> Reservation.BOOKED.equals(r.getStatus())).count());
        m.put("todayCheckedIn", today.stream().filter(r -> Reservation.CHECKED_IN.equals(r.getStatus())).count());
        m.put("todayCancelled", today.stream().filter(r -> Reservation.CANCELLED.equals(r.getStatus())).count());
        m.put("totalTables", tables.count());
        m.put("activeTables", tables.countByTableStatusNot("INACTIVE"));
        m.put("occupiedTables", tables.countByTableStatus("OCCUPIED"));
        m.put("customers", customers.count());
        m.put("menuItems", items.count());
        m.put("availableMenuItems", items.countByAvailabilityStatus("AVAILABLE"));
        m.put("todayReservations", today);
        return m;
    }
}
