-- Restaurant Table Reservation and Menu Management System
-- MySQL 8 / InnoDB. Run in MySQL Workbench, or let Spring Boot create the tables (ddl-auto=update).
CREATE DATABASE IF NOT EXISTS restaurant_db CHARACTER SET utf8mb4;
USE restaurant_db;

CREATE TABLE IF NOT EXISTS menu_categories (
  category_id    BIGINT       NOT NULL AUTO_INCREMENT,
  category_name  VARCHAR(60)  NOT NULL,
  description    VARCHAR(255) NULL,
  active         TINYINT(1)   NOT NULL DEFAULT 1,
  PRIMARY KEY (category_id),
  UNIQUE KEY uq_category_name (category_name)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS menu_items (
  menu_item_id        BIGINT        NOT NULL AUTO_INCREMENT,
  item_code           VARCHAR(20)   NOT NULL,
  item_name           VARCHAR(100)  NOT NULL,
  category_id         BIGINT        NOT NULL,
  price               DECIMAL(8,2)  NOT NULL,
  dietary_label       VARCHAR(15)   NOT NULL,
  availability_status VARCHAR(15)   NOT NULL,
  PRIMARY KEY (menu_item_id),
  UNIQUE KEY uq_item_code (item_code),
  CONSTRAINT fk_item_category FOREIGN KEY (category_id) REFERENCES menu_categories (category_id),
  CONSTRAINT ck_item_price CHECK (price > 0),
  CONSTRAINT ck_item_diet CHECK (dietary_label IN ('VEG','NON_VEG','VEGAN','EGG')),
  CONSTRAINT ck_item_avail CHECK (availability_status IN ('AVAILABLE','UNAVAILABLE'))
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS dining_tables (
  table_id         BIGINT      NOT NULL AUTO_INCREMENT,
  table_number     VARCHAR(10) NOT NULL,
  seating_capacity INT         NOT NULL,
  section_name     VARCHAR(40) NOT NULL,
  table_status     VARCHAR(15) NOT NULL,
  PRIMARY KEY (table_id),
  UNIQUE KEY uq_table_number (table_number),
  CONSTRAINT ck_table_capacity CHECK (seating_capacity BETWEEN 1 AND 20),
  CONSTRAINT ck_table_status CHECK (table_status IN ('AVAILABLE','OCCUPIED','INACTIVE'))
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS customers (
  customer_id   BIGINT       NOT NULL AUTO_INCREMENT,
  customer_name VARCHAR(80)  NOT NULL,
  phone         VARCHAR(16)  NOT NULL,
  email         VARCHAR(100) NULL,
  notes         VARCHAR(255) NULL,
  PRIMARY KEY (customer_id),
  UNIQUE KEY uq_customer_phone (phone)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS reservations (
  reservation_id   BIGINT       NOT NULL AUTO_INCREMENT,
  reservation_code VARCHAR(20)  NOT NULL,
  customer_id      BIGINT       NOT NULL,
  table_id         BIGINT       NOT NULL,
  reservation_date DATE         NOT NULL,
  start_time       TIME         NOT NULL,
  end_time         TIME         NOT NULL,
  guest_count      INT          NOT NULL,
  status           VARCHAR(15)  NOT NULL DEFAULT 'BOOKED',
  special_request  VARCHAR(255) NULL,
  PRIMARY KEY (reservation_id),
  UNIQUE KEY uq_reservation_code (reservation_code),
  KEY idx_res_table_date (table_id, reservation_date),
  CONSTRAINT fk_res_customer FOREIGN KEY (customer_id) REFERENCES customers (customer_id),
  CONSTRAINT fk_res_table FOREIGN KEY (table_id) REFERENCES dining_tables (table_id),
  CONSTRAINT ck_res_time CHECK (end_time > start_time),
  CONSTRAINT ck_res_guests CHECK (guest_count >= 1),
  CONSTRAINT ck_res_status CHECK (status IN ('BOOKED','CHECKED_IN','CANCELLED','COMPLETED'))
) ENGINE=InnoDB;
