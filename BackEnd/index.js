import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";

import careerRoute from "./api/career.js";
import contactRoute from "./api/contact.js";
import partnersubmitRoute from "./api/partnersubmit.js";
import aboutusRoute from "./api/aboutus.js";
import mailRoute from "./api/mail.js";
import blogRoute from "./api/blogRoutes.js";
import pageRoute from "./api/portfolioRoutes.js";
import uploadRoutes from "./api/upload.js";
import authRoutes from "./api/auth.js";

import connectToDatabase from "./config/db.js";

// Load environment variables
dotenv.config();

// Connect to database
await connectToDatabase();

// Verify env variables
console.log(
  "EMAIL_USER:",
  process.env.EMAIL_USER ? "Loaded ✅" : "Missing ❌"
);
console.log(
  "EMAIL_PASS:",
  process.env.EMAIL_PASS ? "Loaded ✅" : "Missing ❌"
);
console.log(
  "FRONTEND_URL:",
  process.env.FRONTEND_URL ? "Loaded ✅" : "Missing ❌"
);

// Initialize Express app
const app = express();

/**
 * Normalize URLs
 * Example:
 * /api//auth///login -> /api/auth/login
 */
app.use((req, res, next) => {
  if (req.url) {
    req.url = req.url.replace(/\/{2,}/g, "/");
  }
  next();
});

/**
 * CORS Configuration
 */
const corsOptions = {
  origin: true, // Reflect request origin
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Requested-With",
    "Accept",
  ],
  credentials: true,
};

// Apply CORS early
app.use(cors(corsOptions));

// Handle preflight requests
app.options(/.*/, cors(corsOptions));

/**
 * Body Parsers
 */
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

/**
 * Static Uploads
 * Access:
 * https://your-domain.com/uploads/file.jpg
 */
app.use(
  "/uploads",
  express.static(path.join(process.cwd(), "uploads"))
);

/**
 * API Routes
 */
app.use("/api/contact", contactRoute);
app.use("/api/career", careerRoute);
app.use("/api/partnersubmit", partnersubmitRoute);
app.use("/api/aboutus", aboutusRoute);
app.use("/api/mail", mailRoute);
app.use("/api/blogs", blogRoute);
app.use("/api/portfolio", pageRoute);
app.use("/api/upload", uploadRoutes);
app.use("/api/auth", authRoutes);

console.log("Route registered: /api/contact ✅");
console.log("Route registered: /api/career ✅");
console.log("Route registered: /api/partnersubmit ✅");
console.log("Route registered: /api/aboutus ✅");
console.log("Route registered: /api/mail ✅");
console.log("Route registered: /api/blogs ✅");
console.log("Route registered: /api/portfolio ✅");
console.log("Route registered: /api/upload ✅");
console.log("Route registered: /api/auth ✅");

/**
 * Health Check Route
 */
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Backend API is running",
    status: "healthy",
    timestamp: new Date().toISOString(),
  });
});

/**
 * 404 Handler
 */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "Route not found",
    path: req.originalUrl,
  });
});

/**
 * Global Error Handler
 * Must be LAST middleware
 */
app.use((err, req, res, next) => {
  console.error("GLOBAL ERROR:");
  console.error(err.stack);

  res.status(err.status || 500).json({
    success: false,
    error: "Something went wrong",
    details:
      process.env.NODE_ENV === "development"
        ? err.message
        : undefined,
  });
});

/**
 * Export for serverless platforms
 */
export default app;

/**
 * Start server
 * Works on Render, Railway, VPS, Localhost
 * Skips listening on Vercel serverless runtime
 */
if (process.env.VERCEL !== "1") {
  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
}