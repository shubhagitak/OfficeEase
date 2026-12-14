# OfficeEase – Office Supply Request Management System

OfficeEase is a MERN stack web application that helps employees request office supplies and allows administrators to manage requests and inventory.

## Features

- Employee and Admin Login
- Employee Dashboard
- Submit Office Supply Requests
- Track Request Status
- Admin Dashboard
- Approve or Reject Requests
- Manage Office Supply Inventory
- Update Stock Availability

## Technologies Used

**Frontend:** React.js, Vite, Tailwind CSS, Axios

**Backend:** Node.js, Express.js

**Database:** MongoDB, Mongoose

**Authentication:** JWT, bcrypt

## Project Structure

```text
OfficeEase/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
│
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── context/
    │   ├── layouts/
    │   ├── pages/
    │   └── services/
    └── package.json
```

## Installation and Setup

**1. Clone the repository**

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd OfficeEase
```

**2. Install backend dependencies**

```bash
cd backend
npm install
```

**3. Configure environment variables**

Create a `.env` file inside the backend folder and add:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173
```

**4. Start the backend**

```bash
npm run dev
```

**5. Install and start the frontend**

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed in the terminal.

## Future Improvements

- Email Notifications
- Supply Request Reports
- Improved Inventory Tracking

