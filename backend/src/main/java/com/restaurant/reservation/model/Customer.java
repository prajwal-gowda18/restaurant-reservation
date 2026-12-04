package com.restaurant.reservation.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "customers")
@Getter @Setter @NoArgsConstructor
public class Customer {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "customer_id")
    private Long customerId;

    @NotBlank(message = "Customer name is required.")
    @Size(min = 2, max = 80, message = "Customer name must be 2-80 characters.")
    @Column(name = "customer_name", nullable = false, length = 80)
    private String customerName;

    @NotBlank(message = "Phone is required.")
    @Pattern(regexp = "^\\+?[0-9]{7,15}$", message = "Phone must be 7-15 digits, with an optional leading +.")
    @Column(nullable = false, unique = true, length = 16)
    private String phone;

    @Email(message = "Enter a valid email address.")
    @Size(max = 100, message = "Email can be at most 100 characters.")
    @Column(length = 100)
    private String email;

    @Size(max = 255, message = "Notes can be at most 255 characters.")
    @Column(length = 255)
    private String notes;
}
