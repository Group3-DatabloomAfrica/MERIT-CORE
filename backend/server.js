
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const pool = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

// Import route files
const authRoutes = require("./routes/auth");
const skillsRoutes = require("./routes/skills");
const memberSurveyRoutes = require("./routes/memberSurvey");
const hiringPartnerRegistrationRoutes = require("./routes/hiringPartnerRegistration");
const contactRoutes = require("./routes/contact");

// Register API routes
app.use("/api/auth", authRoutes);
app.use("/api/skills", skillsRoutes);
app.use("/api/member-survey", memberSurveyRoutes);
app.use("/api/hiring-partner-registration", hiringPartnerRegistrationRoutes);
app.use("/api/contact", contactRoutes);

// Swagger API documentation
const swaggerDocument = {
  openapi: "3.0.0",
  info: {
    title: "MERIT-CORE API",
    version: "1.0.0",
    description:
      "API for managing accounts, skills, automated assessments, and partner enquiries.",
  },
  servers: [
    {
      url: "http://localhost:5000",
      description: "Local development server",
    },
  ],
  // No REST paths are documented yet for the Phase 1 automated-assessment scope.
  paths: {},
};

// Swagger documentation endpoint
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Homepage
app.get("/", (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>MERIT-CORE API</title>
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <style>
          body {
            font-family: Arial, sans-serif;
            max-width: 850px;
            margin: 40px auto;
            padding: 0 20px;
            line-height: 1.6;
          }
          h1 { color: #243b64; }
          li { margin-bottom: 8px; }
        </style>
      </head>
      <body>
        <h1>MERIT-CORE API is running</h1>
        <p>Use the links below to test the backend.</p>
        <ul>
          <li><a href="/api-docs">API documentation (Swagger)</a></li>
          <li><a href="/api/test-db">Test database connection</a></li>
        </ul>
      </body>
    </html>
  `);
});

// Database connection test endpoint
app.get("/api/test-db", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        current_database() AS database_name,
        current_user AS database_user,
        NOW() AS connected_at
    `);

    res.json({
      success: true,
      message: "Database connected successfully",
      database: result.rows[0].database_name,
      user: result.rows[0].database_user,
      connectedAt: result.rows[0].connected_at,
      environment: process.env.NODE_ENV,
    });
  } catch (error) {
    console.error("Database connection test failed:", error.message);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`MERIT-CORE backend running on port ${PORT}`);
  console.log(`API documentation: http://localhost:${PORT}/api-docs`);
});
