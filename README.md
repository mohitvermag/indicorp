# Tools Issue Management System

MERN-style project (React + Node/Express) built for the IndiCorp IT Solutions
technical assessment — using **MySQL** (Aiven) as the database via Sequelize ORM.

## Tech Stack
- Frontend: React, React Router, Axios
- Backend: Node.js, Express, MySQL (Sequelize ORM), JWT, Multer, bcryptjs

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

You already have a MySQL service running on Aiven. You just need the password:

1. Open your Aiven console -> `mysql-237005e` service -> Overview tab
2. Under "Connection information", click on the password field to reveal it
3. Copy: Host, Port, User (avnadmin), Password, Database name (defaultdb)

You do NOT need to create any tables manually — the app creates them
automatically on first run (see `sequelize.sync()` in `server.js`).

## Setup Instructions

### 1. Backend
```
cd backend
npm install
cp .env.example .env
```
Now open `.env` and paste your actual Aiven password into `DB_PASSWORD`.
The other values (host, port, user, database name) are already filled in
based on your Aiven service.

```
npm start
```
You should see:
```
MySQL connected successfully
Database tables synced
Server running on port 5000
```
If you see a connection error, double check the password and that your
Aiven service status is "Running".

### 2. Frontend
```
cd frontend
npm install
npm start
```
Frontend runs on http://localhost:3000 (no changes needed here — it only
talks to the backend over REST API).

### 3. Flow to Demo
1. Go to /register -> register a mechanic (try password like `Pass@123`)
2. Login as mechanic at /login
3. Open a new browser tab -> /admin-login -> login as admin
   (default: admin@toolsissue.com / Admin@123, editable in backend/.env)
4. In Admin Dashboard, add a few tools with images
5. Switch to mechanic tab -> Available Tools -> click Issue
6. Check "My Issued Tools" -> click Return
7. Check Issue Register from Admin Dashboard to see full history

## Database Tables (auto-created)
- `mechanics` — id, name, email, mobile, password (hashed), level, picture
- `tools` — id, name, category, image, inventoryNumber, totalQuantity, availableQuantity
- `issue_records` — id, toolId (FK), mechanicId (FK), quantityIssued, issueDate, returnDate, status

## Notes for Interviewer's Live Changes
- Models: `backend/models/` (Mechanic.js, Tool.js, IssueRecord.js, index.js for associations)
- Routes: `backend/routes/` (authRoutes, toolRoutes, issueRoutes)
- DB connection: `backend/config/db.js` (Sequelize + SSL config for Aiven)
- Validation logic: `backend/routes/authRoutes.js` (register route)
- Frontend forms: `frontend/src/components/`
- Styling: `frontend/src/App.css`

If asked to add a new field (e.g. "add a warranty date to tools"):
1. Add the column in `models/Tool.js`
2. Accept it in the POST route in `routes/toolRoutes.js`
3. Add the input field in `frontend/src/components/AddTool.js`
4. Display it in `frontend/src/components/ToolList.js`
