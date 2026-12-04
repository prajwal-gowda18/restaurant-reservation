package com.restaurant.reservation.repository;

import com.restaurant.reservation.model.DiningTable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

public interface DiningTableRepository extends JpaRepository<DiningTable, Long> {
    Optional<DiningTable> findByTableNumberIgnoreCase(String number);
    long countByTableStatus(String status);
    long countByTableStatusNot(String status);

    @Query("""
           select t from DiningTable t
           where t.tableStatus <> 'INACTIVE' and t.seatingCapacity >= :guests
             and t.tableId not in (
               select r.diningTable.tableId from Reservation r
               where r.reservationDate = :date and r.status in ('BOOKED','CHECKED_IN')
                 and r.startTime < :end and r.endTime > :start and r.reservationId <> :excludeId)
           order by t.seatingCapacity, t.tableNumber
           """)
    List<DiningTable> findAvailable(@Param("date") LocalDate date, @Param("start") LocalTime start,
                                    @Param("end") LocalTime end, @Param("guests") int guests,
                                    @Param("excludeId") Long excludeId);
}
