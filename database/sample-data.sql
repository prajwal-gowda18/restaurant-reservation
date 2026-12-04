USE restaurant_db;

INSERT INTO menu_categories (category_name, description, active) VALUES
 ('Starters', 'Small plates to open the meal', 1),
 ('Mains', 'Hearty main courses', 1),
 ('Desserts', 'Sweet endings', 1),
 ('Beverages', 'Hot and cold drinks', 1);

INSERT INTO menu_items (item_code, item_name, category_id, price, dietary_label, availability_status) VALUES
 ('ST-001', 'Paneer Tikka', 1, 280.00, 'VEG', 'AVAILABLE'),
 ('ST-002', 'Chicken 65', 1, 320.00, 'NON_VEG', 'AVAILABLE'),
 ('MN-001', 'Veg Biryani', 2, 340.00, 'VEG', 'AVAILABLE'),
 ('MN-002', 'Butter Chicken', 2, 420.00, 'NON_VEG', 'AVAILABLE'),
 ('MN-003', 'Vegan Buddha Bowl', 2, 380.00, 'VEGAN', 'UNAVAILABLE'),
 ('DS-001', 'Gulab Jamun', 3, 160.00, 'VEG', 'AVAILABLE'),
 ('BV-001', 'Masala Chai', 4, 80.00, 'VEG', 'AVAILABLE'),
 ('BV-002', 'Fresh Lime Soda', 4, 110.00, 'VEGAN', 'AVAILABLE');

INSERT INTO dining_tables (table_number, seating_capacity, section_name, table_status) VALUES
 ('T1', 2, 'Window', 'AVAILABLE'),
 ('T2', 2, 'Window', 'AVAILABLE'),
 ('T3', 4, 'Main hall', 'AVAILABLE'),
 ('T4', 4, 'Main hall', 'AVAILABLE'),
 ('T5', 6, 'Terrace', 'AVAILABLE'),
 ('T6', 8, 'Private room', 'INACTIVE');

INSERT INTO customers (customer_name, phone, email, notes) VALUES
 ('Asha Rao', '9876543210', 'asha@example.com', 'Prefers window seating'),
 ('Vikram Shah', '9123456780', NULL, 'Nut allergy'),
 ('Meera Nair', '9988776655', 'meera@example.com', NULL),
 ('Rahul Iyer', '9000011111', NULL, NULL);

-- Dates are relative to today so the dashboard always has data.
INSERT INTO reservations (reservation_code, customer_id, table_id, reservation_date, start_time, end_time, guest_count, status, special_request) VALUES
 ('RSV-DEMO0001', 1, 1, CURDATE(), '19:00:00', '20:30:00', 2, 'BOOKED', 'Anniversary dinner'),
 ('RSV-DEMO0002', 2, 3, CURDATE(), '20:00:00', '21:30:00', 4, 'BOOKED', NULL),
 ('RSV-DEMO0003', 3, 5, CURDATE(), '13:00:00', '14:30:00', 5, 'CANCELLED', 'Cancelled by guest'),
 ('RSV-DEMO0004', 4, 4, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '19:30:00', '21:00:00', 3, 'BOOKED', NULL);
