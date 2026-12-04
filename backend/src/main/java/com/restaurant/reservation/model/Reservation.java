package com.restaurant.reservation.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "reservations",
        indexes = @Index(name = "idx_res_table_date", columnList = "table_id, reservation_date"))
@Getter @Setter @NoArgsConstructor
public class Reservation {
    public static final String BOOKED = "BOOKED";
    public static final String CHECKED_IN = "CHECKED_IN";
    public static final String CANCELLED = "CANCELLED";
    public static final String COMPLETED = "COMPLETED";

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "reservation_id")
    private Long reservationId;

    @Column(name = "reservation_code", nullable = false, unique = true, length = 20)
    private String reservationCode;

    @NotNull(message = "Customer is required.")
    @ManyToOne(optional = false)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @NotNull(message = "Table is required.")
    @ManyToOne(optional = false)
    @JoinColumn(name = "table_id", nullable = false)
    private DiningTable diningTable;

    @NotNull(message = "Reservation date is required.")
    @Column(name = "reservation_date", nullable = false)
    private LocalDate reservationDate;

    @NotNull(message = "Start time is required.")
    @Column(name = "start_time", nullable = false)
    private LocalTime startTime;

    @NotNull(message = "End time is required.")
    @Column(name = "end_time", nullable = false)
    private LocalTime endTime;

    @NotNull(message = "Guest count is required.")
    @Min(value = 1, message = "Guest count must be at least 1.")
    @Max(value = 50, message = "Guest count is too high.")
    @Column(name = "guest_count", nullable = false)
    private Integer guestCount;

    @Column(nullable = false, length = 15)
    private String status = BOOKED;

    @Size(max = 255, message = "Special request can be at most 255 characters.")
    @Column(name = "special_request", length = 255)
    private String specialRequest;
}
