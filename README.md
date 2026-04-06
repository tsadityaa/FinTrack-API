# FinTrack API

A finance dashboard backend API with role-based access control, built with **Node.js**, **Express.js**, and **MongoDB (Mongoose)**.

---

## Features

- **JWT Authentication** — Register, login, token-based access
- **Role-Based Access Control** — Viewer / Analyst / Admin with middleware-enforced permissions
- **Financial Records CRUD** — Create, read, update, soft-delete with filtering & pagination
- **Dashboard Analytics** — Aggregated summary, category breakdown, monthly trends, recent activity
- **Input Validation** — `express-validator` with structured error responses
- **Security** — Helmet, CORS, rate limiting, bcrypt password hashing
- **Seed Script** — Populate demo data with one command

---

## Tech Stack

| Layer       | Technology           |
|-------------|----------------------|
| Runtime     | Node.js              |
| Framework   | Express.js           |
| Database    | MongoDB + Mongoose   |
| Auth        | JWT (jsonwebtoken)   |
| Validation  | express-validator    |
| Security    | Helmet, CORS, bcrypt |
| Rate Limit  | express-rate-limit   |

---

## Project Structure

```
src/
├── config/
│   ├── index.js          # Environment config
│   └── db.js             # MongoDB connection
├── models/
│   ├── User.js           # User schema (roles, password hashing)
│   └── FinancialRecord.js # Financial record schema (soft delete)
├── middleware/
│   ├── auth.js           # JWT authenticate + role authorize
│   ├── validate.js       # express-validator result handler
│   └── errorHandler.js   # Global error handler
├── controllers/
│   ├── auth.controller.js
│   ├── user.controller.js
│   ├── record.controller.js
│   └── dashboard.controller.js
├── routes/
│   ├── auth.routes.js
│   ├── user.routes.js
│   ├── record.routes.js
│   └── dashboard.routes.js
├── validators/
│   ├── auth.validator.js
│   ├── user.validator.js
│   └── record.validator.js
├── utils/
│   ├── ApiError.js       # Custom error class
│   └── ApiResponse.js    # Response wrapper
├── scripts/
│   └── seed.js           # Demo data seeder
├── app.js                # Express app setup
└── server.js             # Entry point
```

---

## Getting Started

### Prerequisites

- **Node.js** (v16+)
- **MongoDB** (running locally or via Atlas)

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd FinTrack-API

# Install dependencies
npm install

# Configure environment
cp .env .env.local   # Edit values as needed
```

### Environment Variables

| Variable       | Default                                   | Description           |
|----------------|-------------------------------------------|-----------------------|
| `PORT`         | `5000`                                    | Server port           |
| `MONGO_URI`    | `mongodb://localhost:27017/fintrack`       | MongoDB connection    |
| `JWT_SECRET`   | `fintrack_super_secret_key_change_in_production` | JWT signing key |
| `JWT_EXPIRES_IN` | `7d`                                    | Token expiry          |
| `NODE_ENV`     | `development`                             | Environment mode      |

### Running

```bash
# Development (with hot reload)
npm run dev

# Production
npm start

# Seed demo data
npm run seed
```

---

## Roles & Permissions

| Action                    | Viewer | Analyst | Admin |
|---------------------------|:------:|:-------:|:-----:|
| View dashboard summary    |   ✅   |   ✅   |  ✅   |
| View recent activity      |   ✅   |   ✅   |  ✅   |
| View category breakdown   |   ❌   |   ✅   |  ✅   |
| View monthly trends       |   ❌   |   ✅   |  ✅   |
| List/view records         |   ❌   |   ✅   |  ✅   |
| Create/update/delete records |  ❌  |   ❌   |  ✅   |
| Manage users              |   ❌   |   ❌   |  ✅   |

---

## API Reference

### Health Check

| Method | Endpoint       | Description         |
|--------|----------------|---------------------|
| GET    | `/api/health`  | Server status check |

---

### Authentication

| Method | Endpoint            | Access | Description              |
|--------|---------------------|--------|--------------------------|
| POST   | `/api/auth/register`| Public | Register (default: viewer)|
| POST   | `/api/auth/login`   | Public | Login, returns JWT       |
| GET    | `/api/auth/me`      | Auth   | Current user profile     |

**Register body:**
```json
{ "name": "John", "email": "john@example.com", "password": "pass123" }
```

**Login body:**
```json
{ "email": "john@example.com", "password": "pass123" }
```

**Auth header for protected routes:**
```
Authorization: Bearer <token>
```

---

### User Management (Admin Only)

| Method | Endpoint         | Description              |
|--------|------------------|--------------------------|
| GET    | `/api/users`     | List users (paginated)   |
| GET    | `/api/users/:id` | Get single user          |
| POST   | `/api/users`     | Create user (any role)   |
| PUT    | `/api/users/:id` | Update user              |
| DELETE | `/api/users/:id` | Deactivate user          |

**Query params:** `page`, `limit`, `role`, `isActive`

---

### Financial Records

| Method | Endpoint           | Access        | Description        |
|--------|--------------------|---------------|--------------------|
| GET    | `/api/records`     | Analyst/Admin | List with filters  |
| GET    | `/api/records/:id` | Analyst/Admin | Get single record  |
| POST   | `/api/records`     | Admin         | Create record      |
| PUT    | `/api/records/:id` | Admin         | Update record      |
| DELETE | `/api/records/:id` | Admin         | Soft delete        |

**Query params:** `type`, `category`, `startDate`, `endDate`, `page`, `limit`, `sort`

**Create body:**
```json
{
  "type": "expense",
  "amount": 150.00,
  "category": "Groceries",
  "date": "2025-03-15",
  "description": "Weekly grocery shopping"
}
```

---

### Dashboard Analytics

| Method | Endpoint                       | Access        | Description              |
|--------|--------------------------------|---------------|--------------------------|
| GET    | `/api/dashboard/summary`       | All roles     | Total income/expenses/net|
| GET    | `/api/dashboard/category-summary` | Analyst/Admin | Per-category breakdown |
| GET    | `/api/dashboard/trends`        | Analyst/Admin | Monthly trends (12 mo)  |
| GET    | `/api/dashboard/recent`        | All roles     | Recent transactions      |

**Query params for recent:** `limit` (default: 10)

---

## Seed Data

Run `npm run seed` to create:

| User     | Email                | Password    | Role    |
|----------|----------------------|-------------|---------|
| Admin    | admin@fintrack.com   | admin123    | admin   |
| Analyst  | analyst@fintrack.com | analyst123  | analyst |
| Viewer   | viewer@fintrack.com  | viewer123   | viewer  |

Plus ~40-60 financial records across 12 months with various categories.

---

## Error Handling

All errors follow a consistent format:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Please provide a valid email address" }
  ]
}
```

| Status | Meaning                     |
|--------|-----------------------------|
| 400    | Validation / Bad request    |
| 401    | Unauthorized / Invalid token|
| 403    | Forbidden (insufficient role)|
| 404    | Resource not found          |
| 409    | Conflict (duplicate)        |
| 429    | Rate limit exceeded         |
| 500    | Internal server error       |

---

## Design Decisions & Assumptions

1. **Soft Delete** — Financial records use `deletedAt` timestamps rather than hard deletion, preserving audit history
2. **Password Security** — Passwords are bcrypt-hashed (10 salt rounds); never returned in API responses
3. **Self-registration** — Public users register as `viewer` by default; only admins can assign elevated roles
4. **Self-deactivation protection** — Admins cannot deactivate their own account
5. **Rate Limiting** — 100 requests per 15 minutes per IP on all `/api` routes
6. **Pagination** — Default 10 items per page on list endpoints
7. **Case-insensitive category filter** — Category search uses regex for partial matching
8. **MongoDB** — Chosen for its flexible schema and powerful aggregation framework for analytics

---
