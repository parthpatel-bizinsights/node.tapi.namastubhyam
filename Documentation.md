# Tapi Namastubhyam Backend Documentation

## 1. Executive Summary & Project Purpose

The **Tapi Namastubhyam Backend API** is a dedicated service built to support the digital initiatives of the **Tapi Namastubhyam** platform. It provides RESTful/RPC-style API endpoints to handle two core business workflows:

1. **Aarti Bookings:** Facilitates devotee registration, slot scheduling (morning, evening, special), occasion tracking, and status lifecycle management.
2. **Volunteer Management:** Handles volunteer onboarding, availability scheduling (weekdays, weekends, both, flexible), interest category tagging (stored as JSON arrays), and application status workflow.

---

## 2. Technology Stack & Dependencies

| Category         | Technology    | Version             | Purpose                                  |
| ---------------- | ------------- | ------------------- | ---------------------------------------- |
| **Runtime**      | Node.js       | >= 18.x recommended | JavaScript server-side runtime           |
| **Framework**    | Express.js    | `^5.2.1`            | HTTP web server & routing                |
| **Database**     | MySQL         | 5.7+ / 8.0+         | Relational data persistence              |
| **ORM**          | Sequelize     | `^6.37.8`           | Object-Relational Mapping & model layer  |
| **CLI Tooling**  | Sequelize CLI | `^6.6.5`            | Database schema migrations & seeding     |
| **DB Driver**    | MySQL2        | `^3.23.0`           | High-performance MySQL connection driver |
| **Cross-Origin** | CORS          | `^2.8.6`            | Cross-Origin Resource Sharing handling   |
| **Environment**  | Dotenv        | `^17.4.2`           | Loading environment configurations       |
| **Development**  | Nodemon       | `^3.1.14`           | Auto-reloading dev server                |

---

## 3. Project Directory Structure

```plaintext
node.tapi_namstubhyam/
├── config/
│   └── config.json                     # Database connection profiles (dev, test, prod)
├── constans/                           # Application constants (Note: folder naming)
│   ├── httpCode.constant.js            # Business error/success code identifiers
│   └── httpStatus.constant.js          # Standard HTTP status code numbers
├── migrations/                         # Sequelize migration scripts
│   ├── 20260717000001-create-aarti-bookings.js
│   └── 20260717000002-create-volunteers.js
├── models/                             # Sequelize data models
│   ├── AartiBooking.js                 # Aarti booking schema & model
│   ├── Volunteer.js                    # Volunteer schema & model
│   └── index.js                        # Dynamic model loader & association setup
├── seeders/                            # Database seeders directory (optional seed data)
├── src/
│   ├── controller/                     # Business logic & request controllers
│   │   ├── bookingController.js        # Logic for create, list, & get booking by ID
│   │   └── volunteerController.js      # Logic for create, list, & get volunteer by ID
│   └── routes/                         # Express route definitions
│       ├── booking.route.js            # /bookings route definitions
│       ├── index.route.js              # Aggregate router (/bookings, /volunteers)
│       └── volunteer.route.js          # /volunteers route definitions
├── utils/                              # Shared utility helpers
│   ├── error.util.js                   # Custom apiError class
│   └── response.util.js                # Standardized apiResponse wrapper class
├── .gitignore                          # Git ignore rules
├── HANDOVER.md                         # Project handover documentation (this file)
├── package.json                        # Node dependencies and npm scripts
├── package-lock.json                   # Dependency lockfile
└── server.js                           # Express server initialization & error handler
```

---

## 4. Architecture & Design Patterns

```
+-------------------------------------------------------------------------------+
|                               Incoming Request                                |
+-------------------------------------------------------------------------------+
                                       |
                                       v
                             [ server.js ]
                 (CORS, express.json, Base Router Mount)
                                       |
                                       v
                       [ /tapi-namastubhyam ]
                                       |
         +-----------------------------+-----------------------------+
         |                                                           |
         v                                                           v
  [ /bookings ]                                               [ /volunteers ]
(booking.route.js)                                          (volunteer.route.js)
         |                                                           |
         v                                                           v
[ bookingController.js ]                                    [ volunteerController.js ]
         |                                                           |
         +-----------------------------+-----------------------------+
                                       |
                                       v
                             [ models (Sequelize) ]
                            - AartiBooking.js
                            - Volunteer.js
                                       |
                                       v
                                [ MySQL DB ]
                         (db_tapi_namstubhyam)
```

### 4.1 Response & Error Encapsulation

All endpoints return consistent JSON envelopes using standard utilities:

#### Standard Success Envelope (`apiResponse`):

```json
{
  "http_status": 200,
  "http_code": "OK",
  "message": "Bookings fetched",
  "data": { ... }
}
```

#### Standard Error Envelope (`apiError`):

```json
{
  "http_status": 400,
  "http_code": "VALIDATION",
  "message": "name, phone, date, and time are required",
  "data": null
}
```

---

## 5. Database Schema & Data Dictionary

The application connects to the MySQL database `db_tapi_namstubhyam`.

### 5.1 `aarti_bookings` Table

Tracks devotee requests to attend or host Aarti ceremonies.

| Column Name        | Data Type      | Nullable | Default           | Description / Rules                                                              |
| ------------------ | -------------- | -------- | ----------------- | -------------------------------------------------------------------------------- |
| `aartibooking_id`  | `INT`          | No       | Auto Increment    | Primary Key                                                                      |
| `name`             | `VARCHAR(100)` | No       | —                 | Devotee's full name                                                              |
| `phone`            | `VARCHAR(15)`  | No       | —                 | Mobile / phone contact number                                                    |
| `email`            | `VARCHAR(150)` | Yes      | `NULL`            | Devotee's email address                                                          |
| `date`             | `DATE`         | No       | —                 | Booking date (`YYYY-MM-DD`). Cannot be in past.                                  |
| `time`             | `ENUM`         | No       | —                 | `'morning'`, `'evening'`, `'special'`                                            |
| `participants`     | `INT`          | Yes      | `1`               | Number of participants                                                           |
| `occasion`         | `ENUM`         | Yes      | `NULL`            | `'birthday'`, `'anniversary'`, `'festival'`, `'prayer'`, `'memorial'`, `'other'` |
| `special_requests` | `TEXT`         | Yes      | `NULL`            | Custom devotee notes / requests                                                  |
| `status`           | `ENUM`         | No       | `'pending'`       | `'pending'`, `'confirmed'`, `'cancelled'`                                        |
| `createdAt`        | `DATETIME`     | No       | Current Timestamp | Record creation timestamp                                                        |
| `updatedAt`        | `DATETIME`     | No       | Current Timestamp | Record update timestamp                                                          |

### 5.2 `volunteers` Table

Stores applications from individuals seeking to participate in volunteer work.

| Column Name    | Data Type      | Nullable | Default           | Description / Rules                                                |
| -------------- | -------------- | -------- | ----------------- | ------------------------------------------------------------------ |
| `volunteer_id` | `INT`          | No       | Auto Increment    | Primary Key                                                        |
| `name`         | `VARCHAR(100)` | No       | —                 | Applicant's full name                                              |
| `phone`        | `VARCHAR(15)`  | No       | —                 | Contact number                                                     |
| `email`        | `VARCHAR(150)` | Yes      | `NULL`            | Contact email                                                      |
| `age`          | `INT`          | Yes      | `NULL`            | Applicant age                                                      |
| `occupation`   | `VARCHAR(100)` | Yes      | `NULL`            | Applicant's profession / occupation                                |
| `availability` | `ENUM`         | No       | —                 | `'weekdays'`, `'weekends'`, `'both'`, `'flexible'`                 |
| `interests`    | `JSON`         | Yes      | `[]`              | Array of interest tags e.g. `["River Cleaning", "Blood Donation"]` |
| `experience`   | `TEXT`         | Yes      | `NULL`            | Prior volunteering experience                                      |
| `motivation`   | `TEXT`         | Yes      | `NULL`            | Reason / motivation for volunteering                               |
| `status`       | `ENUM`         | No       | `'pending'`       | `'pending'`, `'approved'`, `'rejected'`                            |
| `createdAt`    | `DATETIME`     | No       | Current Timestamp | Record creation timestamp                                          |
| `updatedAt`    | `DATETIME`     | No       | Current Timestamp | Record update timestamp                                            |

---

## 6. Setup & Local Development Guide

### 6.1 Prerequisites

- Node.js (v18.x or v20.x LTS recommended)
- MySQL Server (v5.7 or v8.0)
- npm

### 6.2 Installation Steps

1. **Clone the repository:**

   ```bash
   git clone <repo-url>
   cd node.tapi_namstubhyam
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Verify Database Connectivity:**
   Check database credentials in `config/config.json` for the appropriate environment (`development`, `test`, or `production`).

4. **Run Database Migrations:**
   Execute migrations to construct the database schema:

   ```bash
   npx sequelize-cli db:migrate
   ```

   _(To rollback a migration: `npx sequelize-cli db:migrate:undo`)_

5. **Start Development Server:**
   ```bash
   npm run dev
   ```
   The server will start on port `3030`. Console output:
   ```
   app is Runnig In Port 3030
   ```
