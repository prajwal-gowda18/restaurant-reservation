package com.restaurant.reservation.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Table(name = "menu_items")
@Getter @Setter @NoArgsConstructor
public class MenuItem {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "menu_item_id")
    private Long menuItemId;

    @NotBlank(message = "Item code is required.")
    @Pattern(regexp = "^[A-Za-z0-9-]{2,20}$", message = "Item code must be 2-20 letters, digits or hyphens.")
    @Column(name = "item_code", nullable = false, unique = true, length = 20)
    private String itemCode;

    @NotBlank(message = "Item name is required.")
    @Size(max = 100, message = "Item name can be at most 100 characters.")
    @Column(name = "item_name", nullable = false, length = 100)
    private String itemName;

    @NotNull(message = "Category is required.")
    @ManyToOne(optional = false)
    @JoinColumn(name = "category_id", nullable = false)
    private MenuCategory category;

    @NotNull(message = "Price is required.")
    @DecimalMin(value = "0.01", message = "Price must be greater than zero.")
    @DecimalMax(value = "99999.99", message = "Price is too high.")
    @Column(nullable = false, precision = 8, scale = 2)
    private BigDecimal price;

    @NotBlank(message = "Dietary label is required.")
    @Pattern(regexp = "VEG|NON_VEG|VEGAN|EGG", message = "Dietary label must be VEG, NON_VEG, VEGAN or EGG.")
    @Column(name = "dietary_label", nullable = false, length = 15)
    private String dietaryLabel;

    @NotBlank(message = "Availability is required.")
    @Pattern(regexp = "AVAILABLE|UNAVAILABLE", message = "Availability must be AVAILABLE or UNAVAILABLE.")
    @Column(name = "availability_status", nullable = false, length = 15)
    private String availabilityStatus;
}
