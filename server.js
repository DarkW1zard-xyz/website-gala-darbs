// server.js — Express API for tickets (MySQL)
require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const { query } = require('./db');

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);

app.use(helmet());
app.use(cors());
app.use(express.json());

// Serve static files (frontend) from project root — optional
app.use(express.static(__dirname));

app.get('/api/ping', (req, res) => res.json({ ok: true }));

// List tickets (most recent first)
app.get('/api/tickets', async (req, res) => {
  try{
    const rows = await query('SELECT id, name, subject, priority, message, created FROM tickets ORDER BY created DESC');
    res.json(rows);
  }catch(err){
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// Get single ticket
app.get('/api/tickets/:id', async (req, res) => {
  try{
    const rows = await query('SELECT id, name, subject, priority, message, created FROM tickets WHERE id = ? LIMIT 1', [req.params.id]);
    if(rows.length === 0) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  }catch(err){
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// Create ticket
app.post('/api/tickets', async (req, res) => {
  try{
    const { id, name, subject, priority, message, created } = req.body;
    if(!id || !subject || !message || !created) return res.status(400).json({ error: 'Missing required fields' });
    await query('INSERT INTO tickets (id, name, subject, priority, message, created) VALUES (?, ?, ?, ?, ?, ?)', [id, name || null, subject, priority || 'medium', message, created]);
    res.status(201).json({ ok: true });
  }catch(err){
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// Delete ticket
app.delete('/api/tickets/:id', async (req, res) => {
  try{
    await query('DELETE FROM tickets WHERE id = ?', [req.params.id]);
    res.json({ ok: true });
  }catch(err){
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

app.listen(PORT, ()=>{
  console.log(`Server started on http://localhost:${PORT}`);
});
