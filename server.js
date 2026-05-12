require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const connectDB = require("./src/config/db");

// Import routes
const authRoutes = require("./src/modules/auth/auth.routes");
const adminRoutes = require("./src/modules/admin/admin.routes");
const moviesRoutes = require("./src/modules/movies/movies.routes");
const eventsRoutes = require("./src/modules/events/events.routes");
const diningRoutes = require("./src/modules/dining/dining.routes");
const activitiesRoutes = require("./src/modules/activities/activities.routes");
const playsRoutes = require("./src/modules/plays/plays.routes");
const sportsRoutes = require("./src/modules/sports/sports.routes");
const partnerRoutes = require("./src/modules/partner/partner.routes");

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Trust Proxy (Important for Render/Vercel) ───────────────────────────────
// This allows Express to trust the X-Forwarded-* headers from the proxy
app.set('trust proxy', 1);

// ─── Security & Middleware ────────────────────────────────────────────────────
app.use(helmet());
const allowedOrigins = [
  "http://localhost:5173", // Vite default
  "http://localhost:3000",
  "https://nex-tix-frontend.vercel.app",
];
app.use(cors({
  origin: function (origin, callback) {
    // allow requests with no origin (like Postman)
    if (!origin) return callback(null, true);

    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    } else {
      console.log("Blocked by CORS:", origin);
      return callback(new Error("Not allowed by CORS"));
    }
  },
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Database Connection ──────────────────────────────────────────────────────
connectDB();

// ─── Routes ───────────────────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to NexTix API",
    version: "1.0.0",
    endpoints: {
      auth: "/api/auth",
      admin: "/api/admin",
      movies: "/api/movies",
      events: "/api/events",
      dining: "/api/dining",
      activities: "/api/activities",
      plays: "/api/plays",
      sports: "/api/sports",
      partner: "/api/partner",
    },
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/movies", moviesRoutes);
app.use("/api/events", eventsRoutes);
app.use("/api/dining", diningRoutes);
app.use("/api/activities", activitiesRoutes);
app.use("/api/plays", playsRoutes);
app.use("/api/sports", sportsRoutes);
app.use("/api/partner", partnerRoutes);

// ─── 404 Handler ──────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(err.statusCode || 500).json({
    error: err.message || "Internal server error",
  });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

module.exports = app;
