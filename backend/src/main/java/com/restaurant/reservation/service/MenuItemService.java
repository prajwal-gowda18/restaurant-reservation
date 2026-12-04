package com.restaurant.reservation.service;

import com.restaurant.reservation.exception.ApiException;
import com.restaurant.reservation.model.MenuCategory;
import com.restaurant.reservation.model.MenuItem;
import com.restaurant.reservation.repository.MenuCategoryRepository;
import com.restaurant.reservation.repository.MenuItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MenuItemService implements CrudOps<MenuItem> {
    private final MenuItemRepository repo;
    private final MenuCategoryRepository categories;

    public List<MenuItem> findAll() { return repo.findAll(Sort.by("itemName")); }

    public MenuItem get(Long id) {
        return repo.findById(id).orElseThrow(() -> ApiException.notFound("Menu item", id));
    }

    private MenuCategory category(MenuItem in) {
        Long cid = in.getCategory().getCategoryId();
        if (cid == null) throw ApiException.badRequest("Category is required.");
        return categories.findById(cid).orElseThrow(() -> ApiException.notFound("Menu category", cid));
    }

    private void ensureUnique(String code, Long selfId) {
        repo.findByItemCodeIgnoreCase(code).ifPresent(i -> {
            if (!i.getMenuItemId().equals(selfId))
                throw ApiException.conflict("Item code '" + code + "' is already used.");
        });
    }

    @Transactional
    public MenuItem create(MenuItem in) {
        in.setMenuItemId(null);
        in.setItemCode(in.getItemCode().toUpperCase());
        ensureUnique(in.getItemCode(), null);
        MenuCategory c = category(in);
        if (!c.isActive()) throw ApiException.conflict("Category '" + c.getCategoryName() + "' is inactive. Choose an active category.");
        in.setCategory(c);
        return repo.save(in);
    }

    @Transactional
    public MenuItem update(Long id, MenuItem in) {
        MenuItem m = get(id);
        String code = in.getItemCode().toUpperCase();
        ensureUnique(code, id);
        m.setItemCode(code);
        m.setItemName(in.getItemName());
        m.setCategory(category(in));
        m.setPrice(in.getPrice());
        m.setDietaryLabel(in.getDietaryLabel());
        m.setAvailabilityStatus(in.getAvailabilityStatus());
        return repo.save(m);
    }

    @Transactional
    public void delete(Long id) { get(id); repo.deleteById(id); }
}
