package com.restaurant.reservation.controller;

import com.restaurant.reservation.model.MenuCategory;
import com.restaurant.reservation.service.MenuCategoryService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/menu-categories")
public class MenuCategoryController extends CrudController<MenuCategory> {
    public MenuCategoryController(MenuCategoryService service) { super(service); }
}
