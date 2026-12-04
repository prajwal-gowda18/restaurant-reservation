package com.restaurant.reservation.service;

import java.util.List;

public interface CrudOps<T> {
    List<T> findAll();
    T get(Long id);
    T create(T entity);
    T update(Long id, T entity);
    void delete(Long id);
}
