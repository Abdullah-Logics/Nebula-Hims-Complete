# 🌌 Nebula HIMS — Hospital Information Management System

A full-stack Hospital Information Management System built with **Next.js 16** (frontend) and **Node.js + Express** (backend), connected to **Microsoft SQL Server**.

---

## 📁 Project Structure

```
nebula-hims/
├── backend/                   # Express REST API
│   ├── config/
│   │   └── db.js              # MSSQL connection pool
│   ├── middleware/
│   │   └── auth.js            # JWT authentication middleware
│   ├── routes/
│   │   ├── auth.js            # Login endpoint
│   │   ├── patients.js
│   │   ├── employees.js
│   │   ├── departments.js
│   │   ├── appointments.js
│   │   ├── admissions.js
│   │   ├── beds.js
│   │   ├── medicines.js
│   │   ├── pharmacy.js
│   │   ├── prescriptions.js
│   │   ├── consultations.js
│   │   ├── vitals.js
│   │   └── queries.js         # Complex queries / reports
│   ├── .env.example
│   ├── .gitignore
│   └── server.js
│
├── frontend/                  # Next.js 16 App Router
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx           # Redirects to /login
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   ├── dashboard/page.tsx
│   │   ├── patients/
│   │   ├── appointments/
│   │   ├── admissions/
│   │   ├── beds/
│   │   ├── medicines/
│   │   ├── consultations/
│   │   ├── vitals/
│   │   ├── employees/
│   │   └── patient-dashboard/
│   ├── components/
│   │   ├── ui/                # shadcn/ui components
│   │   ├── dashboard/
│   │   ├── patients/
│   │   ├── admissions/
│   │   ├── appointments/
│   │   ├── beds/
│   │   ├── nebula/            # Medicines / pharmacy
│   │   ├── vitals/
│   │   └── patient-portal/
│   ├── lib/
│   │   ├── api.ts             # ✅ Centralized API client
│   │   └── utils.ts
│   ├── hooks/
│   │   ├── use-auth.ts        # ✅ Auth context hook
│   │   └── use-toast.ts
│   ├── context/
│   │   └── auth-context.tsx   # ✅ Auth provider
│   └── next.config.mjs
│
└── database/
    ├── schema.sql             # Full DB schema
    ├── View.sql               # SQL Views
    └── Nebula_Quries.sql      # Stored procedures & triggers
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Microsoft SQL Server (local or remote)
- npm

---

### 1. Database Setup

Open SQL Server Management Studio (SSMS) and run the scripts **in this order**:

```sql
-- 1. Create the database and all tables
-- Run: database/schema.sql

-- 2. Create views, stored procedures, and triggers
-- Run: database/View.sql

-- 3. (Optional) Insert sample data / queries
-- Run: database/Nebula_Quries.sql
```

---

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment file and fill in your DB credentials
cp .env.example .env
```

Edit `.env`:
```env
DB_SERVER=localhost
DB_DATABASE=Nebula_HIMS
DB_USER=sa
DB_PASSWORD=your_password
DB_PORT=1433
PORT=5000
JWT_SECRET=your_super_secret_jwt_key_here
```

Start the API server:
```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

API will be running at: **http://localhost:5000**

---

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy environment file
cp .env.local.example .env.local
```

Edit `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Start the frontend:
```bash
# Development
npm run dev

# Production build
npm run build && npm start
```

Frontend will be running at: **http://localhost:3000**

---

## 🔑 Default Credentials (after seeding)

| Role     | Username    | Password    |
|----------|-------------|-------------|
| Admin    | admin       | admin123    |
| Doctor   | doctor1     | doctor123   |
| Patient  | patient1    | patient123  |

> **Note:** Employees (admins, doctors, nurses) go to `/dashboard`. Patients go to `/patient-dashboard`.

---

## 🌐 API Endpoints

| Method | Endpoint                        | Description                    |
|--------|---------------------------------|--------------------------------|
| POST   | /api/auth/login                 | Login (employee or patient)    |
| GET    | /api/patients                   | All patients                   |
| POST   | /api/patients                   | Register patient               |
| GET    | /api/appointments               | All appointments               |
| POST   | /api/appointments               | Book appointment               |
| GET    | /api/admissions                 | All admissions                 |
| POST   | /api/admissions                 | Admit patient                  |
| DELETE | /api/admissions/:id             | Discharge patient              |
| GET    | /api/beds                       | All beds with status           |
| GET    | /api/medicines                  | Medicine inventory             |
| GET    | /api/pharmacy/low-stock         | Low stock alerts               |
| PUT    | /api/pharmacy/:id/restock       | Restock medicine               |
| GET    | /api/prescriptions              | All prescriptions              |
| POST   | /api/prescriptions              | Create prescription            |
| GET    | /api/consultations              | All consultations              |
| GET    | /api/vitals                     | All vitals                     |
| GET    | /api/employees                  | All employees                  |
| GET    | /api/departments                | All departments                |
| GET    | /api/q/patients/bill/:pid       | Patient bill (stored proc)     |
| GET    | /api/q/pharmacy/revenue         | Revenue analytics              |
| GET    | /api/q/appointments/today       | Today's appointments           |

---

## 👥 Team

- 24L-0603 Hafiz Muhammad Zain Sharif
- 24L-0558 Abdullah Bin Usman
- 24L-0521 Hira Waseem
- 24L-0522 Adeena Fatima
