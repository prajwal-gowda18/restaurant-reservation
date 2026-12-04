package com.restaurant.reservation.controller;

import com.restaurant.reservation.service.CrudOps;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Shared GET (list), GET by id, POST, PUT and DELETE. Controllers only delegate to services. */
public abstract class CrudController<T> {
    private final CrudOps<T> service;

    protected CrudController(CrudOps<T> service) { this.service = service; }

    @GetMapping
    public List<T> list() { return service.findAll(); }

    @GetMapping("/{id}")
    public T get(@PathVariable Long id) { return service.get(id); }

    @PostMapping
    public ResponseEntity<T> create(@Valid @RequestBody T body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(body));
    }

    @PutMapping("/{id}")
    public T update(@PathVariable Long id, @Valid @RequestBody T body) { return service.update(id, body); }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
