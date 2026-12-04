package com.restaurant.reservation.repository;

import com.restaurant.reservation.model.Reservation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Collection;
import java.util.List;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {
    List<Reservation> findAllByOrderByReservationDateDescStartTimeAsc();
    List<Reservation> findByReservationDateOrderByStartTime(LocalDate date);

    boolean existsByDiningTable_TableId(Long tableId);
    boolean existsByCustomer_CustomerId(Long customerId);
    boolean existsByDiningTable_TableIdAndReservationDateGreaterThanEqualAndStatusIn(Long tableId, LocalDate date, Collection<String> statuses);
    boolean existsByCustomer_CustomerIdAndReservationDateGreaterThanEqualAndStatusIn(Long customerId, LocalDate date, Collection<String> statuses);

    /** Two intervals overlap when existing.start < new.end AND existing.end > new.start. */
    @Query("""
           select count(r) > 0 from Reservation r
           where r.diningTable.tableId = :tableId and r.reservationDate = :date
             and r.status in ('BOOKED','CHECKED_IN')
             and r.startTime < :end and r.endTime > :start
             and r.reservationId <> :excludeId
           """)
    boolean hasOverlap(@Param("tableId") Long tableId, @Param("date") LocalDate date,
                       @Param("start") LocalTime start, @Param("end") LocalTime end,
                       @Param("excludeId") Long excludeId);
}
