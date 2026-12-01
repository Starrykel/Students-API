const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();
const port = 3003;

app.use(cors());
app.use(express.json());

// CREATE
app.post('/api/students', async (req, res) => {
    const { name, email, studentId, course, mealPlan } = req.body;

    if (!name || !email || !studentId || !course || !mealPlan) {
        return res.status(400).json({ error: 'All student fields are required.' });
    }

    try {
        const result = await pool.query(
            `INSERT INTO students(name, email, student_id, course, meal_plan)
             VALUES($1, $2, $3, $4, $5)
             RETURNING *;`,
            [name, email, studentId, course, mealPlan]
        );
        res.status(201).json({
            message: 'Student registered successfully',
            student: result.rows[0]
        });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({ error: 'Email or StudentId already exists' });
        }
        res.status(500).json({ error: error.message });
    }
});

// READ ALL
app.get('/api/students', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM students');
        res.status(200).json({ students: result.rows });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// UPDATE
app.put('/api/students/:studentId', async (req, res) => {
    const { studentId } = req.params;
    const { name, email, course, mealPlan } = req.body;

    try {
        const result = await pool.query(
            `UPDATE students
             SET name=$1, email=$2, course=$3, meal_plan=$4
             WHERE student_id=$5
             RETURNING *;`,
            [name, email, course, mealPlan, studentId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Student not found' });
        }

        res.status(200).json({
            message: 'Student updated successfully',
            student: result.rows[0]
        });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({ error: 'Email already exists' });
        }
        res.status(500).json({ error: error.message });
    }
});

// DELETE
app.delete('/api/students/:studentId', async (req, res) => {
    const { studentId } = req.params;

    try {
        const result = await pool.query(
            'DELETE FROM students WHERE student_id=$1 RETURNING *;',
            [studentId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Student not found' });
        }

        res.status(200).json({ message: 'Student deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});