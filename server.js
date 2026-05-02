const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// In-memory user storage (replace with database in production)
const users = [];

// Middleware
app.use(cors());
app.use(express.json());

// Basic route
app.get("/", (req, res) => {
  res.json({ message: "Welcome to NexTix Backend API" });
});

// Auth routes
app.post("/api/auth/signup", (req, res) => {
  const { name, email, password } = req.body;

  // Basic validation
  if (!name || !email || !password) {
    return res.status(400).json({ error: "All fields are required" });
  }

  // Check if user already exists
  const existingUser = users.find((user) => user.email === email);
  if (existingUser) {
    return res.status(400).json({ error: "User already exists" });
  }

  // Create user (in production, hash password)
  const user = { id: users.length + 1, name, email, password };
  users.push(user);

  res
    .status(201)
    .json({
      message: "User created successfully",
      user: { id: user.id, name, email },
    });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;

  // Find user
  const user = users.find((u) => u.email === email && u.password === password);
  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  // Mock token (in production, use JWT)
  const token = `mock-token-${user.id}`;
  res.json({
    message: "Login successful",
    token,
    user: { id: user.id, name: user.name, email },
  });
});

// API routes
app.get("/api/movies", (req, res) => {
  // Placeholder for movies endpoint
  res.json({ movies: [] });
});

app.get("/api/theatres", (req, res) => {
  // Placeholder for theatres endpoint
  res.json({ theatres: [] });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
