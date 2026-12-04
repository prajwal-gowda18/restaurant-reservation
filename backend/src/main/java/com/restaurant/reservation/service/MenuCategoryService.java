package com.restaurant.reservation.service;

import com.restaurant.reservation.exception.ApiException;
import com.restaurant.reservation.model.MenuCategory;
import com.restaurant.reservation.repository.MenuCategoryRepository;
import com.restaurant.reservation.repository.MenuItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MenuCategoryService implements CrudOps<MenuCategory> {
    private final MenuCategoryRepository repo;
    private final MenuItemRepository items;

    public List<MenuCategory> findAll() { return repo.findAll(Sort.by("categoryName")); }

    public MenuCategory get(Long id) {
        return repo.findById(id).orElseThrow(() -> ApiException.notFound("Menu category", id));
    }

    private void ensureUnique(String name, Long selfId) {
        repo.findByCategoryNameIgnoreCase(name.trim()).ifPresent(c -> {
            if (!c.getCategoryId().equals(selfId))
                throw ApiException.conflict("A category named '" + name.trim() + "' already exists.");
        });
    }

    @Transactional
    public MenuCategory create(MenuCategory c) {
        c.setCategoryId(null);
        c.setCategoryName(c.getCategoryName().trim());
        ensureUnique(c.getCategoryName(), null);
        return repo.save(c);
    }

    @Transactional
    public MenuCategory update(Long id, MenuCategory in) {
        MenuCategory c = get(id);
        ensureUnique(in.getCategoryName(), id);
        c.setCategoryName(in.getCategoryName().trim());
        c.setDescription(in.getDescription());
        c.setActive(in.isActive());
        return repo.save(c);
    }

    /** Rule: a category that still has menu items cannot be deleted; mark it inactive instead. */
    @Transactional
    public void delete(Long id) {
        get(id);
        if (items.existsByCategory_CategoryId(id))
            throw ApiException.conflict("This category still has menu items. Mark it inactive instead of deleting it.");
        repo.deleteById(id);
    }
}
