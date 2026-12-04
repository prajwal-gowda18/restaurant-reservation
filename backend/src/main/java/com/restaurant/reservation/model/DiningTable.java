package com.restaurant.reservation.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "dining_tables")
@Getter @Setter @NoArgsConstructor
public class DiningTable {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "table_id")
    private Long tableId;

    @NotBlank(message = "Table number is required.")
    @Size(max = 10, message = "Table number can be at most 10 characters.")
    @Column(name = "table_number", nullable = false, unique = true, length = 10)
    private String tableNumber;

    @NotNull(message = "Seating capacity is required.")
    @Min(value = 1, message = "Seating capacity must be at least 1.")
    @Max(value = 20, message = "Seating capacity can be at most 20.")
    @Column(name = "seating_capacity", nullable = false)
    private Integer seatingCapacity;

    @NotBlank(message = "Section is required.")
    @Size(max = 40, message = "Section can be at most 40 characters.")
    @Column(name = "section_name", nullable = false, length = 40)
    private String sectionName;

    @NotBlank(message = "Table status is required.")
    @Pattern(regexp = "AVAILABLE|OCCUPIED|INACTIVE", message = "Table status must be AVAILABLE, OCCUPIED or INACTIVE.")
    @Column(name = "table_status", nullable = false, length = 15)
    private String tableStatus;
}
