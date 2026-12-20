# Employee Management System

Standalone Task 2 project using HTML, CSS, JavaScript, Express and MySQL.
## Live Demo Link
 https://sakshipant.github.io/task-2-employee-management/

## Features

- Employee create, read, update and delete
- Search, sort, department filter and pagination
- Dashboard totals and department chart
- Confirmation dialog, CSV export and dark mode
- Form and API validation

## Setup

1. Install Node.js and MySQL.
2. Open `schema.sql` in MySQL Workbench and execute it.
3. Copy `.env.example` to `.env` and enter your local MySQL password and database settings.
4. In the project terminal run `npm install`, then `npm start`.
5. Open http://localhost:3000 in your browser. Keep the terminal running.

The example uses the `employee_db` database. Existing employee rows in that database are retained.

## API

| Method | Path | Description |
| --- | --- | --- |
| GET | /employees | List employees |
| POST | /employees | Create employee |
| PUT | /employees/:id | Update employee |
| DELETE | /employees/:id | Delete employee |

Example JSON for POST and PUT:

```json
{
  "name": "Aman Sharma",
  "department": "IT",
  "role": "Developer",
  "salary": 45000,
  "join_date": "2026-12-18"
}
```

Import `Employee-Management.postman_collection.json` into Postman. Set the collection variable `employeeId` to the ID of a test record before updating or deleting it.

## Demo checklist

Add a test employee, view the list, edit the test employee, then delete it with the confirmation dialog. Capture screenshots for submission.
