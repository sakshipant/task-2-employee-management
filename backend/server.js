const express = require('express');
const path = require('path');
const db = require('./db');
const app = express();
const port = Number(process.env.PORT || 3000);
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

function validateEmployee(body) {
    if (!body || typeof body !== 'object') return 'Employee details are required.';
    for (const field of ['name', 'department', 'role']) {
        if (typeof body[field] !== 'string' || !body[field].trim() || body[field].trim().length > 100)
            return `${field} must contain 1 to 100 characters.`;
    }
    const salary = Number(body.salary);
    if (!Number.isFinite(salary) || salary <= 0 || salary > 9999999999.99 || Math.abs(salary * 100 - Math.round(salary * 100)) > 0.001)
        return 'Enter a positive salary with up to two decimal places.';
    const date = body.join_date;
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date < '1000-01-01' ||
        !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date)
        return 'Enter a valid join date.';
    return null;
}
function values(body) {
    return [body.name.trim(), body.department.trim(), body.role.trim(), Number(body.salary), body.join_date];
}
function validId(id) { return /^\d+$/.test(id) && Number(id) > 0 && Number.isSafeInteger(Number(id)); }

app.get('/employees', async (req, res, next) => {
    try {
        const [rows] = await db.query('SELECT id, name, department, role, salary, join_date FROM employees ORDER BY id');
        res.json(rows);
    } catch (err) { next(err); }
});
app.post('/employees', async (req, res, next) => {
    const error = validateEmployee(req.body);
    if (error) return res.status(400).json({ message: error });
    try {
        const [result] = await db.query('INSERT INTO employees (name, department, role, salary, join_date) VALUES (?, ?, ?, ?, ?)', values(req.body));
        res.status(201).json({ message: 'Employee added', id: result.insertId });
    } catch (err) { next(err); }
});
app.put('/employees/:id', async (req, res, next) => {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid employee ID.' });
    const error = validateEmployee(req.body);
    if (error) return res.status(400).json({ message: error });
    try {
        const [result] = await db.query('UPDATE employees SET name=?, department=?, role=?, salary=?, join_date=? WHERE id=?', [...values(req.body), req.params.id]);
        if (!result.affectedRows) return res.status(404).json({ message: 'Employee not found.' });
        res.json({ message: 'Employee updated' });
    } catch (err) { next(err); }
});
app.delete('/employees/:id', async (req, res, next) => {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid employee ID.' });
    try {
        const [result] = await db.query('DELETE FROM employees WHERE id=?', [req.params.id]);
        if (!result.affectedRows) return res.status(404).json({ message: 'Employee not found.' });
        res.json({ message: 'Employee deleted' });
    } catch (err) { next(err); }
});
app.use((err, req, res, next) => {
    console.error(err.message);
    res.status(err.status === 400 ? 400 : 500).json({ message: err.status === 400 ? 'Invalid request.' : 'Database or server error.' });
});
async function start() {
    try {
        await db.query('SELECT 1');
        console.log('MySQL connected successfully!');
        app.listen(port, () => console.log(`Server running at http://localhost:${port}`));
    } catch (err) {
        console.error('Database connection failed:', err.message);
        process.exitCode = 1;
    }
}
start();
