package com.restaurant.reservation.repository;

import com.restaurant.reservation.model.MenuItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface MenuItemRepository extends JpaRepository<MenuItem, Long> {
    Optional<MenuItem> findByItemCodeIgnoreCase(String code);
    boolean existsByCategory_CategoryId(Long categoryId);
    long countByAvailabilityStatus(String status);
}
