# Restaurant Table Reservation and Menu Management System

Angular 17 + Spring Boot 3 (Java 17) + MySQL 8. Manages menu categories, menu items, dining tables, customers and
reservations for one restaurant, with time-slot conflict checking.
Out of scope: online ordering, payments, delivery integration, POS billing, kitchen operations, security.

## Run it

**1. Database** – install MySQL 8. Either let Spring Boot create the tables, or run `database/schema.sql` then
`database/sample-data.sql` in MySQL Workbench.

**2. Backend** (needs JDK 17 and Maven)
```bash
cd backend
export DB_USERNAME=root          # Windows PowerShell: $env:DB_USERNAME="root"
export DB_PASSWORD=your_password
mvn spring-boot:run              # http://localhost:8080
```
If you skip the SQL scripts, the app creates the tables on first start. Run `sample-data.sql` afterwards for demo rows.

**3. Frontend** (needs Node 18+)
```bash
cd frontend
npm install
npm start                        # http://localhost:4200
```
The API address is set in `frontend/src/app/core/api.service.ts` (`API_URL`).

## Architecture
- **Angular**: standalone components, Router (lazy-loaded pages), reactive forms with field-level messages, one `CrudService<T>`
  base class for typed GET/POST/PUT/DELETE via `HttpClient`, an HTTP interceptor that turns API errors into toasts.
  Reusable components: navbar, data table (search built in), status badge, confirm dialog, field error, toasts.
- **Spring Boot**: controller → service → Spring Data JPA repository. All business rules live in services. Errors are JSON:
  `{timestamp, status, error, message, fieldErrors?}`.
- **MySQL**: InnoDB, auto-increment keys, foreign keys, unique and NOT NULL constraints, DECIMAL / DATE / TIME columns.

## ER diagram
```mermaid
erDiagram
    MENU_CATEGORIES ||--o{ MENU_ITEMS : "groups (1 to many)"
    CUSTOMERS ||--o{ RESERVATIONS : "makes (1 to many)"
    DINING_TABLES ||--o{ RESERVATIONS : "is booked in (1 to many)"
    MENU_CATEGORIES { bigint category_id PK  varchar category_name UK  varchar description  boolean active }
    MENU_ITEMS { bigint menu_item_id PK  varchar item_code UK  varchar item_name  bigint category_id FK  decimal price  varchar dietary_label  varchar availability_status }
    DINING_TABLES { bigint table_id PK  varchar table_number UK  int seating_capacity  varchar section_name  varchar table_status }
    CUSTOMERS { bigint customer_id PK  varchar customer_name  varchar phone UK  varchar email  varchar notes }
    RESERVATIONS { bigint reservation_id PK  varchar reservation_code UK  bigint customer_id FK  bigint table_id FK  date reservation_date  time start_time  time end_time  int guest_count  varchar status  varchar special_request }
```
Relationship markers: every `||--o{` is one-to-many (the "many" side is optional: a category, customer or table may have zero children).
`email`, `notes`, `description` and `special_request` are the optional (nullable) columns.

## REST API
| Resource | Endpoints |
|---|---|
| `/api/menu-categories` | GET, GET `/{id}`, POST, PUT `/{id}`, DELETE `/{id}` |
| `/api/menu-items` | same |
| `/api/dining-tables` | same |
| `/api/customers` | same |
| `/api/reservations` | same, plus `GET ?date=yyyy-MM-dd` filter |
| `/api/reservations/availability` | GET `?date=&startTime=&endTime=&guests=&excludeReservationId=` |
| `/api/reservations/{id}/check-in` · `/cancel` · `/complete` | PATCH |
| `/api/dashboard` | GET summary counts and today's reservations |

Status codes: 200 OK, 201 Created, 204 No Content (delete), 400 validation or rule violation, 404 not found, 409 conflict.
Import `postman/restaurant-reservation.postman_collection.json` (adjust the sample IDs to match your data).

## Business rules and delete / deactivate policy
| Rule | Result |
|---|---|
| Same table, same date, overlapping time (`existing.start < new.end` and `existing.end > new.start`) among BOOKED / CHECKED_IN reservations | 409 |
| Guest count above the table's seating capacity | 400 |
| End time not after start time; booking a date in the past; booking an INACTIVE table | 400 / 400 / 409 |
| Cancel a BOOKED reservation | Status CANCELLED; cancelled bookings are ignored by the overlap check, so the slot is free again |
| Check in (BOOKED only) | Status CHECKED_IN, table becomes OCCUPIED |
| Complete (CHECKED_IN only) | Status COMPLETED, table becomes AVAILABLE |
| Delete a table | Blocked with future reservations; blocked with any history (set it INACTIVE instead) |
| Deactivate a table | Blocked while it has future reservations |
| Delete a customer | Blocked with future reservations; blocked with any history |
| Delete a menu category | Blocked while it has items; mark it inactive instead (inactive categories can't get new items) |
| Edit a CANCELLED or COMPLETED reservation | 409 |
| Duplicate category name, item code, table number, customer phone | 409 |

## Test cases (fill in "Actual result" while testing)
| # | Test | Steps | Expected | Actual |
|---|---|---|---|---|
| 1 | Create/read | Add a category, an item and a table; open list and details | Records persist and show in lists | Pass / Fail |
| 2 | Update | Edit a customer's phone; refresh the page | New value persists | Pass / Fail |
| 3 | Delete/status | Delete an unused item; cancel a booking | Item removed; booking shows Cancelled | Pass / Fail |
| 4 | Invalid input | Save a customer with phone `abc` and an item with price `0` | Field messages in UI; 400 from API; no row saved | Pass / Fail |
| 5 | Register and book | Register a customer, book table T3 for 4 guests at 19:00–20:30 | Reservation created with code `RSV-…` | Pass / Fail |
| 6 | Overlap | Book T3 again 20:00–21:00 same date | Rejected: 409, "already reserved" | Pass / Fail |
| 7 | Capacity | Book 5 guests at a 4-seat table | Rejected: 400, exceeds capacity | Pass / Fail |
| 8 | Cancel frees slot | Cancel the test 5 booking, then re-book T3 20:00–21:00 | Re-booking succeeds | Pass / Fail |
| 9 | Delete guard | Delete a table/customer with a future booking | Rejected: 409 | Pass / Fail |

## Screenshot checklist
1 project structure and config files · 2 dashboard and navigation · 3 create form and saved record · 4 searchable list and detail panel ·
5 edit and persisted value · 6 cancel/delete and resulting list · 7 Postman GET, POST, PUT and DELETE/PATCH ·
8 MySQL Workbench: tables, sample rows and foreign keys (`SHOW CREATE TABLE reservations;`).

## Notes
- Never commit real DB passwords. The password is read from `DB_PASSWORD`.
- The code was written without running it against MySQL in the authoring environment, so run the test cases above and fix
  anything environment-specific (versions, ports) before you submit.
