# Employee Management System (Full-Stack CRUD)

A full-stack Employee Management System built with **Node.js**, **Express**, **MySQL**, and **HTML/CSS/Vanilla JavaScript**. It supports full CRUD operations (Create, Read, Update, Delete), search, sorting, pagination, and a delete confirmation modal.

## Features

- **Dashboard Summary:** View key employee metrics and overview.
- **Create Employee:** Add new employees with name, department, role, salary, and join date validation.
- **Read / Search / Sort:** Browse employees in a structured table with search, sort, and pagination support.
- **Update Employee:** Edit existing employee details directly via the form.
- **Delete Employee:** Remove employees safely with a confirmation modal (`Cancel` / `Delete`).
- **RESTful API:** Clean backend API connected to MySQL using `mysql2` connection pooling.

## Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** MySQL (`mysql2/promise`)
- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Environment Config:** `dotenv`
- **API Testing:** Postman

## Project Structure

```text
task-2-employee-management/
├── backend/
│   ├── db.js              # MySQL connection pool & .env config
│   └── server.js          # Express server, static serving & API routes
├── public/
│   ├── index.html         # Main UI layout
│   ├── script.js          # Frontend CRUD logic & API calls
│   └── style.css          # Styling
├── screenshots/           # App screenshots for documentation
│   ├── dashboard.png
│   ├── employee list.png
│   ├── Add employee.png
│   ├── Edit employee.png
│   └── Delete Confirmation.png
├── .env                   # Local environment variables (ignored in Git)
├── .gitignore
├── package.json
├── package-lock.json
├── schema.sql             # MySQL database schema
└── README.md