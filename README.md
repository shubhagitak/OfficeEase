# OfficeEase — Office Supply Request Management System

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) application designed for organizations to streamline workplace stationery and supply requests, role-based approvals, and inventory tracking.

---

## Project Overview

**OfficeEase** replaces informal emails, chat messages, and manual spreadsheets with a centralized SaaS portal where employees can browse available office supplies, submit prioritized requests, and monitor status updates, while administrators manage inventory, review requests, add remarks, and track fulfillment.

## Problem Statement

Organizations frequently lose visibility into office supply consumption, leading to stockouts of critical essentials (printer toner, A4 paper, pens, folders), duplicate purchases, and slow approval loops. OfficeEase provides a structured lifecycle (`Pending → Approved → Fulfilled` or `Rejected`) backed by MongoDB stock validation and role-based access control.

---

## Features

### Public Landing Page
- Corporate SaaS landing page with responsive navigation bar (`Home`, `Supplies`, `Benefits`, `About`, `Contact`).
- Hero section with workplace illustration and quick CTAs (`Login`, `Register`).
- Live Featured Office Supplies grid powered by `GET /api/supplies`.
- Benefits breakdown, workflow overview, contact inquiry form, and footer.

### Authentication & Authorization
- Employee self-registration (`name`, `email`, `department`, `password`, `confirmPassword`) with duplicate-email checks and `bcryptjs` password hashing.
- JWT-based login and session restoration via `GET /api/auth/me`.
- Protected frontend routes and Express middleware (`protect`, `authorize('admin')`).
- Strict role isolation: employees cannot access administrator routes or approve/reject their own requests.

### Employee Portal
- **Dashboard:** Personalized welcome banner, summary metrics (`Total`, `Pending`, `Approved`, `Rejected`, `Fulfilled`), recent requests, and quick-request catalog cards.
- **Create Supply Request:** Item selection with live stock display, quantity validation, priority (`Low`, `Medium`, `High`), and reason/description.
- **My Requests:** Searchable, filterable request table/cards displaying Request ID, item name, quantity, request date, priority, status badge, administrator remarks, and a detail modal.
- **Supply Catalog:** Search and filter supplies by category with real-time stock badges.

### Administrator Console
- **Overview Dashboard:** Metrics for Total, Pending, Approved, Fulfilled, and Rejected requests, Total Employees, Low-Stock Alerts panel, and Recent Request Activity.
- **Manage Requests:** Search across employee names, supplies, reasons, and IDs; filter by status and priority; view details; approve, reject, or mark approved requests as fulfilled with remarks. Automatic atomic stock deduction on approval and restoration if an approved request is cancelled/rejected.
- **Manage Office Supplies:** Add new supply items, edit details, adjust stock quantities, delete unreferenced items, and filter low-stock supplies.
- **Team Directory:** View registered employees/admins, departments, and request counts.

---

## Technologies Used

- **Frontend:** React 18, Vite, React Router DOM, Tailwind CSS v4, Axios, Lucide React
- **Backend:** Node.js, Express.js, CORS, dotenv
- **Database & ODM:** MongoDB, Mongoose
- **Security & Auth:** JSON Web Tokens (`jsonwebtoken`), `bcryptjs`

---

## Project Architecture

```text
OfficeEase/
├── backend/
│   ├── config/
│   │   └── db.js                   # MongoDB connection setup
│   ├── controllers/
│   │   ├── adminController.js      # Dashboard analytics & user directory
│   │   ├── authController.js       # Register, login, profile verification
│   │   ├── requestController.js    # Supply request lifecycle & stock sync
│   │   └── supplyController.js     # Inventory CRUD & low-stock filtering
│   ├── middleware/
│   │   ├── authMiddleware.js       # JWT protect & role authorize guards
│   │   └── errorMiddleware.js      # Centralized Mongoose/JWT/App error handler
│   ├── models/
│   │   ├── User.js                 # User schema with bcrypt pre-save hook
│   │   ├── Supply.js               # Office supply schema & categories
│   │   └── Request.js              # Request schema with User & Supply refs
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js
│   │   ├── requestRoutes.js
│   │   └── supplyRoutes.js
│   ├── utils/
│   │   ├── AppError.js
│   │   ├── generateToken.js
│   │   ├── seed.js                 # Database seed script
│   │   └── seedData.js             # Initial office supplies dataset
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── assets/                 # SVG illustrations & category visuals
│   │   ├── components/             # Reusable common, auth, employee & admin UI
│   │   ├── context/                # AuthContext & ToastContext
│   │   ├── hooks/                  # useAuth & useToast
│   │   ├── layouts/                # Responsive DashboardLayout
│   │   ├── pages/                  # Landing, Auth, Employee & Admin views
│   │   ├── services/               # Axios client & domain API modules
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## Database Schema Overview

### `User`
| Field | Type | Constraints / Notes |
| --- | --- | --- |
| `name` | String | Required, 2–80 chars |
| `email` | String | Required, unique, lowercase, validated email |
| `password` | String | Required, min 6 chars, hashed via `bcryptjs`, `select: false` |
| `role` | String | Enum: `employee` (default), `admin` |
| `department` | String | Optional, default `'General'` |
| `createdAt`, `updatedAt` | Date | Managed via `{ timestamps: true }` |

### `Supply`
| Field | Type | Constraints / Notes |
| --- | --- | --- |
| `name` | String | Required, unique, 2–100 chars |
| `description` | String | Required, 5–500 chars |
| `category` | String | Enum: `Writing Instruments`, `Paper & Notebooks`, `Desk Accessories`, `Filing & Storage`, `Printer Supplies`, `Stationery & Other` |
| `image` | String | Optional image URL |
| `availableQuantity` | Number | Required, integer `>= 0` |
| `lowStockThreshold` | Number | Integer `>= 0`, default `10` |
| `unit` | String | Unit label (e.g., `boxes`, `reams`, `units`) |
| `createdAt`, `updatedAt` | Date | Managed via `{ timestamps: true }` |

### `Request`
| Field | Type | Constraints / Notes |
| --- | --- | --- |
| `employeeId` | ObjectId | Ref: `User`, required |
| `supplyId` | ObjectId | Ref: `Supply`, required |
| `quantity` | Number | Required, integer `1–1000` |
| `priority` | String | Enum: `Low`, `Medium` (default), `High` |
| `reason` | String | Required, 3–500 chars |
| `status` | String | Enum: `Pending` (default), `Approved`, `Rejected`, `Fulfilled` |
| `adminRemarks` | String | Optional administrator notes, max 500 chars |
| `createdAt`, `updatedAt` | Date | Managed via `{ timestamps: true }` |

---

## API Documentation

Base URL: `http://localhost:5000/api`

### Health Check
- `GET /health` — Returns API and MongoDB connection status.

### Authentication
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Register a new employee account (`name`, `email`, `password`, `confirmPassword`, optional `department`) |
| `POST` | `/auth/login` | Public | Authenticate user and receive JWT (`email`, `password`) |
| `GET` | `/auth/me` | Protected | Get currently authenticated user profile |

### Supplies
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/supplies` | Public | List supplies (supports `?category=`, `?search=`, `?lowStock=true`) |
| `GET` | `/supplies/:id` | Public | Get details of a single supply item |
| `POST` | `/supplies` | Admin | Create a new supply item |
| `PUT` | `/supplies/:id` | Admin | Update supply details or stock quantity |
| `DELETE` | `/supplies/:id` | Admin | Delete a supply item (blocked if active Pending/Approved requests exist) |

### Supply Requests
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/requests` | Protected | Submit a new supply request (`supplyId`, `quantity`, `priority`, `reason`) |
| `GET` | `/requests/my` | Protected | Get logged-in employee's requests & summary stats (`?status=`, `?priority=`, `?search=`) |
| `GET` | `/requests/:id` | Protected | Get request details (employees can only view their own requests) |
| `GET` | `/requests` | Admin | Get all employee requests (`?status=`, `?priority=`, `?search=`) |
| `PATCH` | `/requests/:id/status` | Admin | Update request status (`Approved`, `Rejected`, `Fulfilled`) and `adminRemarks` |

### Admin Analytics & Users
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/admin/dashboard` | Admin | Dashboard stats, low-stock items, and recent request activity |
| `GET` | `/admin/users` | Admin | List registered users with total and pending request counts |

---

## Installation Instructions

### Prerequisites
- **Node.js** v18+ and **npm**
- **MongoDB** (local MongoDB Community Server or MongoDB Atlas URI)

### 1. Install Dependencies
```bash
# Backend dependencies
cd backend
npm install

# Frontend dependencies
cd ../frontend
npm install
```

### 2. Environment Variable Setup

Create `backend/.env` from `backend/.env.example`:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/officeease
JWT_SECRET=replace_with_a_strong_random_secret
CLIENT_URL=http://localhost:5173
```

Create `frontend/.env` from `frontend/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Seed Initial Data (Recommended)
Ensure MongoDB is running, then run the seed script from `backend/`:
```bash
cd backend
npm run seed
```
This seeds 10 realistic office supply items, sample requests, and local development accounts (customizable via `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_EMPLOYEE_EMAIL`, and `SEED_EMPLOYEE_PASSWORD` environment variables).

---

## Running the Application

Start the backend and frontend in separate terminals:

**Terminal 1 — Backend API:**
```bash
cd backend
npm run dev
```
Server runs on `http://localhost:5000`.

**Terminal 2 — Frontend App:**
```bash
cd frontend
npm run dev
```
Frontend runs on `http://localhost:5173`.

---
OfficeEase – Office Supply Request Management System

About the Project

OfficeEase is a web-based application developed to simplify the process of requesting and managing office supplies. It provides a common platform where employees can request the items they need and administrators can manage requests and maintain inventory.

The main goal of this project is to reduce manual work and make office supply management more organized and efficient.

Features

Employee

Register and log in securely.

View available office supplies.

Submit supply requests with quantity and priority.

Track request status.

View administrator remarks.

Check previous requests.

Administrator

View all employee requests.

Approve or reject requests.

Add remarks to requests.

Update requests as fulfilled.

Add, edit and delete office supplies.

Manage available stock.

View employee details and dashboard statistics.

Technologies Used

Frontend: React.js, Vite, Tailwind CSS

Backend: Node.js, Express.js

Database: MongoDB, Mongoose

Authentication: JWT, bcryptjs

Other Tools: Axios, React Router, Lucide React

Project Structure

OfficeEase/
├── frontend/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── layouts/
│       ├── context/
│       ├── services/
│       └── App.jsx
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   └── server.js
│
└── README.md

Installation and Setup

1. Clone the repository

git clone https://github.com/shubhagitak/Office_Supply_RequestApp.git
cd OfficeEase

2. Install backend dependencies

cd backend
npm install

3. Install frontend dependencies

cd ../frontend
npm install

4. Configure environment variables

Create .env files using the provided .env.example files.

Backend:

PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173

Frontend:

VITE_API_URL=http://localhost:5000/api

5. Start the backend

cd backend
npm run dev

6. Start the frontend in a separate terminal

cd frontend
npm run dev

Open http://localhost:5173 in your browser.

AI Development Tool – Code0

Code0 was used as an AI-assisted development tool during the development process.

Some development activities included:

Understanding the project structure and application flow.

Assisting with React component development.

Reviewing backend API implementation.

Identifying and debugging errors.

Improving code readability and handling common errors.

The suggestions provided by Code0 were reviewed and tested before being incorporated into the application.

Future Enhancements

Email notifications for request updates.

Downloadable request reports.

Advanced inventory analytics.

Request history tracking.