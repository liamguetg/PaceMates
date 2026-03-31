# PaceMates (Strava-like) - Database Project

Authors: Liam Guetg, Evan Fung, Julian Renzetti

Class Project for CPSC 304 at UBC F2024

PaceMates is a Strava-inspired database-driven web app where runners can track events/routes, participate in challenges, and explore "social" competition results between friends. The project demonstrates full-stack integration: relational schema design + a Node.js/Express backend + a Bootstrap/JavaScript frontend.

---

## What it does

### Core app pages
- `starter/public/index.html`: CRUD-style interactions for the core entities (events, runners, challenges) and views for participation-related tables.
- `starter/public/page2.html`: interactive SQL query demonstrations using the same underlying PostgreSQL schema:
  - Route selection (safe dynamic `WHERE` filtering)
  - Event projection (user-selected columns)
  - Friend join queries (join + filter)
  - Grouping (e.g., "longest route per location")
  - Aggregations + `HAVING` (e.g., "most events participated in")
  - Nested aggregation (subquery-based comparisons)
  - Division-style query using `NOT EXISTS` (e.g., "runners who completed all challenges")

### Database-backed functionality
The app is powered by `starter/init_script_postgres.sql`, which:
- Creates the full relational schema (tables like `Runner`, `EventInfo`, `EventTypes`, `Route`, `Challenge`, `Participates`, `Competes`, etc.)
- Defines foreign keys and delete behaviors to keep the data consistent
- Includes a trigger (`update_runner_stats`) that automatically updates runner totals after inserting into `RunLog`
- Seeds sample data so the UI can be demonstrated immediately

---

## How it works (architecture)

### Frontend (UI layer)
- Built with HTML + Bootstrap for layout
- Uses vanilla JavaScript `fetch()` to call backend endpoints
- Renders query results into HTML tables dynamically

### Backend (API layer)
- `starter/server.js`: Express server + `express.static('public')` + mounts routes
- `starter/appController.js`: defines REST endpoints (GET/POST) for fetching and updating data
- `starter/appService.js`: contains SQL logic using:
  - PostgreSQL connection pooling
  - parameterized queries for user-provided inputs
  - a validated dynamic query builder for the route selection feature
  - `rowMode: 'array'` so list endpoints return `{ data: [...] }` where each row is an **array of column values in order** (same shape the vanilla JS tables expect)

### Data flow at a glance
1. User submits a form / clicks a button on the frontend
2. The frontend calls an endpoint in `appController.js`
3. `appController.js` delegates to `appService.js`
4. `appService.js` executes SQL against PostgreSQL and returns rows
5. The frontend displays results in tables

---

## Key technologies used

### Application stack
- Node.js + Express (REST API and static file hosting)
- PostgreSQL + `pg` (connection pooling, parameterized queries)
- HTML, Bootstrap, and vanilla JavaScript (`fetch`) for the UI

### SQL concepts demonstrated
- Relational schema design (PKs/FKs, constraints)
- Joins (including join-based filtering)
- Aggregation (`GROUP BY`) and `HAVING`
- Nested subqueries
- Division-style logic with `NOT EXISTS`
- Triggers for automatic derived state (`RunLog` → runner totals)

### Hosting and operations (production-style deployment)
The project can be run locally or deployed on AWS using:
- **Amazon RDS for PostgreSQL** for the managed database
- **Amazon EC2** (Ubuntu) for the application host
- **Nginx** as a reverse proxy to the Node process (public HTTP on port 80)
- **PM2** to keep the Node server running and restart it after reboots
- **TLS to RDS**: the `pg` client uses SSL when connecting to RDS (required by many RDS configurations)

Optional for local development: **Docker** to run PostgreSQL on your machine without a full install.

---

## How it is hosted (AWS overview)

At a high level, traffic flows like this: the browser talks to **Nginx on EC2**, which proxies to **Express on localhost**, and Express uses **`pg`** to query **RDS PostgreSQL**.

1. **RDS**: Create a PostgreSQL instance, restrict inbound **5432** to the EC2 security group, and run `starter/init_script_postgres.sql` against your target database (for example `postgres` or a dedicated database name you create).
2. **EC2**: Install Node.js, clone this repository, run `npm install` in `starter/`, and configure `starter/.env` with `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, and `PORT`.
3. **Process manager**: Start the app with PM2 (`pm2 start server.js`, `pm2 save`, `pm2 startup`).
4. **Nginx**: Proxy `/` to `http://127.0.0.1:<PORT>` and open **80** (and **443** if you add HTTPS) on the EC2 security group.

Secrets belong only on the server (for example `chmod 600 starter/.env`); do not commit `.env` or database passwords to Git.

---

## Experience & skills gained

This project strengthened my ability to:
- Design a normalized relational schema and enforce integrity with foreign keys
- Write and validate non-trivial SQL queries (joins, aggregation, nested queries, division patterns)
- Use PostgreSQL triggers to maintain derived statistics automatically
- Build a Node/Express API layer on top of PostgreSQL with connection pooling and safe dynamic SQL where appropriate
- Integrate a dynamic frontend UI with backend endpoints and render result sets safely
- Deploy a full-stack app on AWS (EC2 + RDS) with a reverse proxy and process supervision

---

## Setup & run instructions

### Prerequisites
- Node.js installed
- Access to a PostgreSQL instance (local Postgres, Docker, or Amazon RDS) with credentials to connect

### 1) Configure environment variables
Create a `.env` file inside `starter/` with the following variables:
- `DB_USER`
- `DB_PASSWORD`
- `DB_HOST`
- `DB_PORT`
- `DB_NAME`
- `PORT`

Important: do not commit real credentials to GitHub.

For **RDS**, the `pg` pool in `starter/appService.js` uses TLS (`ssl: { rejectUnauthorized: false }`), which matches typical RDS requirements. For **local Postgres without TLS**, you may need to relax or remove that `ssl` option so the app can connect.

### 2) Create/populate the database schema
Run `starter/init_script_postgres.sql` in your PostgreSQL environment. This script:
- drops and recreates the schema
- inserts sample data

### 3) Public IPv4 address:

http://3.235.30.96/

---


