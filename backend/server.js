require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const path = require('path');

const app = express();
app.use(express.json());

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined
});

// All categories (for the dropdown)
app.get('/api/categories', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM categories ORDER BY name');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// All expenses, joined with their category name
app.get('/api/expenses', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT e.id, e.title, e.amount, e.created_at, c.name AS category
       FROM expenses e
       JOIN categories c ON e.category_id = c.id
       ORDER BY e.id DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add an expense
app.post('/api/expenses', async (req, res) => {
  const { title, amount, category_id } = req.body;
  if (!title || !amount || !category_id) {
    return res.status(400).json({ error: 'Title, amount and category are required' });
  }
  try {
    await pool.query(
      'INSERT INTO expenses (title, amount, category_id) VALUES (?, ?, ?)',
      [title, amount, category_id]
    );
    res.status(201).json({ message: 'Added' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete an expense
app.delete('/api/expenses/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM expenses WHERE id = ?', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.use(express.static(path.join(__dirname, '../frontend')));

if (require.main === module) {
  app.listen(3000, () => console.log('Running on http://localhost:3000'));
}

module.exports = app;