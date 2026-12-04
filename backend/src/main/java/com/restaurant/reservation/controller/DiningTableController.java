package com.restaurant.reservation.controller;

import com.restaurant.reservation.model.DiningTable;
import com.restaurant.reservation.service.DiningTableService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dining-tables")
public class DiningTableController extends CrudController<DiningTable> {
    public DiningTableController(DiningTableService service) { super(service); }
}
