# Tools Issue Management System

React + Node/Express project built for the IndiCorp IT Solutions technical assessment, using MySQL on Aiven with plain mysql2 SQL queries.

## Tech Stack
- Frontend: React, React Router, Axios
- Backend: Node.js, Express, MySQL, JWT, Multer, bcryptjs
- Database access: mysql2/promise with parameterized SQL queries

## Features Implemented
1. Mechanic Registration + Login (Name, Email, Mobile, Password, Picture, Level)
2. Validation: password alphanumeric + special char, unique email, unique 10-digit mobile
3. Admin Login (credentials in backend/.env)
4. Admin can add tools (Name, Category, Image, Inventory Number, Quantity)
5. Tool list view with image, category, available quantity
6. Mechanic can issue tools and return them after work
7. Issue Register (full history, visible to admin)
8. Logout

## Database Setup (Aiven MySQL)

Use the Aiven MySQL connection details in `backend/.env`:

```env
DB_HOST=mysql-237005e-mohit.g.aivencloud.com
DB_PORT=16524
DB_USER=avnadmin
DB_PASSWORD=your_password
DB_NAME=defaultdb
JWT_SECRET=supersecretkey123
PORT=5000
ADMIN_EMAIL=admin@test.com
ADMIN_PASSWORD=Admin@123
```

Tables are created automatically on backend startup using `CREATE TABLE IF NOT EXISTS` queries in `backend/config/db.js`.

## Setup Instructions

### Backend
```bash
cd backend
npm install
npm start
```

Expected output:
```text
MySQL connected successfully
Database tables synced
Server running on port 5000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Frontend runs on http://localhost:3000 and backend runs on http://localhost:5000.

## Demo Flow
1. Go to `/register` and register a mechanic. Example password: `Pass@123`.
2. Login as mechanic at `/login`.
3. Open `/admin-login` and login as admin: `admin@test.com` / `Admin@123`.
4. Add tools from Admin Dashboard with image, inventory number, and quantity.
5. Mechanic opens Available Tools and clicks Issue.
6. Mechanic checks My Issued Tools and clicks Return.
7. Admin checks Issue Register to see the full history.

## Database Tables
- `mechanics`: id, name, email, mobile, password, level, picture, createdAt, updatedAt
- `tools`: id, name, category, image, inventoryNumber, totalQuantity, availableQuantity, createdAt, updatedAt
- `issue_records`: id, toolId, mechanicId, quantityIssued, issueDate, returnDate, status, purpose, createdAt, updatedAt

## Useful Files
- DB connection and table creation: `backend/config/db.js`
- Auth routes: `backend/routes/authRoutes.js`
- Tool routes: `backend/routes/toolRoutes.js`
- Issue/return routes: `backend/routes/issueRoutes.js`
- Table data routes: `backend/routes/tableRoutes.js`
- Frontend components: `frontend/src/components/`
- API base config: `frontend/src/api/axios.js`

## Live Change Pattern
If asked to add a new field, update:
1. `CREATE TABLE` SQL in `backend/config/db.js` for fresh databases.
2. Existing Aiven table with `ALTER TABLE` if the table already exists.
3. Insert/update/select queries in the relevant backend route.
4. Frontend form and display component.
