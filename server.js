const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Basic route
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to NexTix Backend API' });
});

// API routes
app.get('/api/movies', (req, res) => {
  // Placeholder for movies endpoint
  res.json({ movies: [] });
});

app.get('/api/theatres', (req, res) => {
  // Placeholder for theatres endpoint
  res.json({ theatres: [] });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});