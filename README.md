# PaceMates (Strava-like) - Database Project

Authors: Liam Guetg, Evan Fung, Julian Renzetti

Class Project for CPSC 304 at UBC F2024

PaceMates is a Strava-inspired database-driven web app where runners can track events/routes, participate in challenges, and explore "social" competition results between friends. The project was built for a database course and demonstrates full-stack integration: relational schema design in Oracle + a Node.js/Express backend + a Bootstrap/JavaScript frontend.

---

## What it does

### Core app pages
- `starter/public/index.html`: CRUD-style interactions for the core entities (events, runners, challenges) and views for participation-related tables.
- `starter/public/page2.html`: interactive SQL query demonstrations using the same underlying Oracle schema:
  - Route selection (safe dynamic `WHERE` filtering)
  - Event projection (user-selected columns)
  - Friend join queries (join + filter)
  - Grouping (e.g., "longest route per location")
  - Aggregations + `HAVING` (e.g., "most events participated in")
  - Nested aggregation (subquery-based comparisons)
  - Division-style query using `NOT EXISTS` (e.g., "runners who completed all challenges")

### Database-backed functionality
The app is powered by `starter/init_script.sql`, which:
- Creates the full relational schema (tables like `Runner`, `EventInfo`, `EventTypes`, `Route`, `Challenge`, `Participates`, `Competes`, etc.)
- Defines foreign keys and delete behaviors to keep the data consistent
- Includes a trigger (`update_runner_stats`) that automatically updates runner totals after inserting into `RunLog`
- Seeds sample data so the UI can be demonstrated immediately

---

## How it works (architecture)

### Frontend (UI layer)
- Built with HTML + Bootstrap for layout
- Uses vanilla JavaScript `fetch()` to call backend endpoints
- Renders Oracle query results into HTML tables dynamically

### Backend (API layer)
- `starter/server.js`: Express server + `express.static('public')` + mounts routes
- `starter/appController.js`: defines REST endpoints (GET/POST) for fetching and updating data
- `starter/appService.js`: contains the Oracle SQL logic using:
  - `oracledb` connection pooling
  - parameterized queries for user-provided inputs
  - a validated dynamic query builder for the route selection feature

### Data flow at a glance
1. User submits a form / clicks a button on the frontend
2. The frontend calls an endpoint in `appController.js`
3. `appController.js` delegates to `appService.js`
4. `appService.js` executes SQL against Oracle and returns rows
5. The frontend displays results in tables

---

## Key technologies used

- Node.js + Express
- Oracle Database
- `oracledb` (Oracle connectivity + connection pooling)
- SQL (DDL/DML) concepts demonstrated in the project:
  - relational schema design (PKs/FKs, constraints)
  - joins (including join-based filtering)
  - aggregation (`GROUP BY`) and `HAVING`
  - nested subqueries
  - division-style logic with `NOT EXISTS`
  - triggers for automatic derived state
- Frontend: Bootstrap + vanilla JavaScript

---

## Setup & run instructions

### Prerequisites
- Node.js installed
- Oracle client libraries available (e.g., Oracle Instant Client)
- Access to an Oracle instance with credentials to connect

### 1) Configure environment variables
Create a `.env` file inside `starter/` with the following variables:
- `ORACLE_USER`
- `ORACLE_PASS`
- `ORACLE_HOST`
- `ORACLE_PORT`
- `ORACLE_DBNAME`
- `PORT`

Important: do not commit real credentials to GitHub.

### 2) Create/populate the database schema
Run `starter/init_script.sql` in your Oracle environment (SQL Developer / SQL*Plus). This script:
- drops and recreates the schema
- inserts sample data

### 3) Start the server
From the repo root:
```sh
cd starter
npm install
node server.js
```

Open:
- `http://localhost:<PORT>/index.html`
- `http://localhost:<PORT>/page2.html`

---

## Experience & skills gained

This project strengthened my ability to:
- Design a normalized relational schema and enforce integrity with foreign keys
- Write and validate non-trivial SQL queries (joins, aggregation, nested queries, division patterns)
- Use Oracle features like triggers to maintain derived statistics automatically
- Build a Node/Express API layer on top of Oracle data access with connection pooling
- Integrate a dynamic frontend UI with backend endpoints and render result sets safely

