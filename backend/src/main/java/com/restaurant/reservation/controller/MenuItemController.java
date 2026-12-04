package com.restaurant.reservation.controller;

import com.restaurant.reservation.model.MenuItem;
import com.restaurant.reservation.service.MenuItemService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/menu-items")
public class MenuItemController extends CrudController<MenuItem> {
    public MenuItemController(MenuItemService service) { super(service); }
}
