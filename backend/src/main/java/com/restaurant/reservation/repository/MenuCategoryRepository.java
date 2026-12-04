package com.restaurant.reservation.repository;

import com.restaurant.reservation.model.MenuCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface MenuCategoryRepository extends JpaRepository<MenuCategory, Long> {
    Optional<MenuCategory> findByCategoryNameIgnoreCase(String name);
}
