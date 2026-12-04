package com.restaurant.reservation.controller;

import com.restaurant.reservation.model.Customer;
import com.restaurant.reservation.service.CustomerService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/customers")
public class CustomerController extends CrudController<Customer> {
    public CustomerController(CustomerService service) { super(service); }
}
