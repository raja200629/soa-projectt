# RecurringFlex — Recurring Revenue & Subscription Lifecycle Management Engine (PS009)

A full-stack microservices platform built with **Spring Boot 3.5**, **Spring Cloud Gateway**, **Netflix Eureka**, **OpenFeign**, **Spring Security + JWT**, **PostgreSQL**, and **React + Vite + Tailwind CSS**.

---

## Architecture

```
React Frontend (5173)
        │
        ▼
API Gateway (8080) ──► Eureka Discovery Server (8761)
        │
        ├──► USER-SERVICE (8081)         ──► PostgreSQL (recurringflex_user)
        ├──► SUBSCRIPTION-SERVICE (8082) ──► PostgreSQL (recurringflex_subscription)
        └──► PAYMENT-SERVICE (8083)      ──► PostgreSQL (recurringflex_payment)
```

All frontend traffic goes through the API Gateway (`http://localhost:8080`). Services register with Eureka (`http://localhost:8761`), and `SUBSCRIPTION-SERVICE` communicates with `PAYMENT-SERVICE` via OpenFeign load-balanced through Eureka.

---

## Default Development Credentials

Seeded automatically on startup by `UserDataInitializer`:

| Role | Email | Password |
| :--- | :--- | :--- |
| **ADMIN** | `admin@recurringflex.com` | `Admin@123` |
| **USER** | `user@recurringflex.com` | `User@123` |

Default Subscription Plans (seeded by `DataInitializer`):
- **BASIC** — `₹99/month`, 1 device, 30 days
- **PRO** *(Recommended)* — `₹299/month`, 3 devices, 30 days
- **PREMIUM** — `₹599/month`, 5 devices, 30 days

---

## Prerequisites (Local Execution Without Docker)

- **Java 21** (`C:\Program Files\Java\jdk-21`)
- **Apache Maven 3.9+**
- **Node.js 20+** & **npm**
- **PostgreSQL** running on `localhost:5432` with username `postgres` and password `raja@2006`, plus databases:
  - `recurringflex_user`
  - `recurringflex_subscription`
  - `recurringflex_payment`

Create databases if not already created:
```sql
CREATE DATABASE recurringflex_user;
CREATE DATABASE recurringflex_subscription;
CREATE DATABASE recurringflex_payment;
```

---

## Running Locally (Windows PowerShell)

Start all 5 backend microservices and the React frontend together:
```powershell
.\start-all.ps1
```

Stop all running services:
```powershell
.\stop-all.ps1
```

Or run services individually in separate terminals:
```powershell
# 1. Eureka Server (8761)
mvn -f recurringflex-eureka/recurringflex-eureka/pom.xml spring-boot:run

# 2. User Service (8081)
mvn -f recurringflex-user-service/recurringflex-user-service/pom.xml spring-boot:run

# 3. Payment Service (8083)
mvn -f recurringflex-payment-service/recurringflex-payment-service/pom.xml spring-boot:run

# 4. Subscription Service (8082)
mvn -f recurringflex-subscription-service/recurringflex-subscription-service/pom.xml spring-boot:run

# 5. API Gateway (8080)
mvn -f recurringflex-gateway/recurringflex-gateway/pom.xml spring-boot:run

# 6. React Frontend (5173)
cd frontend && npm install && npm run dev
```

---

## Running with Docker Compose

```bash
cp .env.example .env
docker compose up --build
```

Access:
- **Frontend**: http://localhost:5173
- **API Gateway**: http://localhost:8080
- **Eureka Dashboard**: http://localhost:8761

---

## Running Backend Tests

```powershell
mvn -f recurringflex-user-service/recurringflex-user-service/pom.xml test
mvn -f recurringflex-payment-service/recurringflex-payment-service/pom.xml test
mvn -f recurringflex-subscription-service/recurringflex-subscription-service/pom.xml test
mvn -f recurringflex-gateway/recurringflex-gateway/pom.xml test
```

---

## Key API Endpoints (via API Gateway `http://localhost:8080`)

### Auth & Users
- `POST /api/auth/register` — Register new user (returns `201`)
- `POST /api/auth/login` — Authenticate and receive JWT + profile
- `GET /api/users/profile` — Get authenticated user profile
- `PUT /api/users/profile` — Update name & phone
- `GET /api/users` *(ADMIN)* — List all users

### Plans & Subscriptions
- `GET /api/plans` — List active plans (public)
- `GET /api/plans/all` *(ADMIN)* — List all plans
- `POST /api/plans` *(ADMIN)* — Create plan
- `PUT /api/plans/{id}` *(ADMIN)* — Update plan
- `PATCH /api/plans/{id}/toggle` *(ADMIN)* — Activate/deactivate plan
- `DELETE /api/plans/{id}` *(ADMIN)* — Delete plan
- `POST /api/subscriptions` — Subscribe (authorizes payment first; failed payment does not activate)
- `GET /api/subscriptions/active` — Get current active subscription
- `GET /api/subscriptions/my` — Get user subscription history
- `POST /api/subscriptions/{id}/renew` — Manual renewal
- `POST /api/subscriptions/{id}/upgrade` — Upgrade/switch plan
- `PATCH /api/subscriptions/{id}/auto-renew` — Toggle auto-renew
- `POST /api/subscriptions/{id}/cancel` — Immediate or end-of-period cancellation
- `POST /api/subscriptions/{id}/force-expire` — Simulate expiry for scheduler demo
- `POST /api/subscriptions/process-expirations` — Trigger expiry & auto-renew batch
- `GET /api/subscriptions` *(ADMIN)* & `GET /api/subscriptions/stats` *(ADMIN)*

### Mock Payments
- `POST /api/payments/authorize` — Authorize mock payment (`SUCCESS`, `FAILED`, `INSUFFICIENT_BALANCE`, `TIMEOUT`)
- `POST /api/payments/{transactionId}/refund` — Refund a successful payment
- `GET /api/payments/my` — Current user's payment history
- `GET /api/payments` *(ADMIN)* & `GET /api/payments/stats` *(ADMIN)*
