package com.restaurant.reservation.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "menu_categories")
@Getter @Setter @NoArgsConstructor
public class MenuCategory {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "category_id")
    private Long categoryId;

    @NotBlank(message = "Category name is required.")
    @Size(max = 60, message = "Category name can be at most 60 characters.")
    @Column(name = "category_name", nullable = false, unique = true, length = 60)
    private String categoryName;

    @Size(max = 255, message = "Description can be at most 255 characters.")
    @Column(length = 255)
    private String description;

    @Column(nullable = false)
    private boolean active = true;
}
