
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const swaggerUi = require("swagger-ui-express");
const pool = require("./db");
const errorHandler = require("./middleware/errorHandler");

const app = express();
app.set("trust proxy", 1);

app.use(helmet());

const allowedOrigins = (process.env.CORS_ORIGINS || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true);
      if (allowedOrigins.includes(origin)) return cb(null, true);
      if (/ngrok-free\.dev$/.test(origin) || /localhost:\d+$/.test(origin)) return cb(null, true);
      return cb(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);
app.use(express.json());

// Input sanitization: strip HTML/script tags from all string inputs to prevent stored XSS
app.use((req, res, next) => {
  if (req.body && typeof req.body === "object") {
    for (const key of Object.keys(req.body)) {
      if (typeof req.body[key] === "string") {
        req.body[key] = req.body[key]
          .replace(/<script[\s\S]*?<\/script>/gi, "")
          .replace(/<[^>]+>/g, "")
          .trim();
      }
    }
  }
  next();
});

// Request logging: one line per request, including the status code.
app.use((req, res, next) => {
  const startedAt = Date.now();

  res.on("finish", () => {
    console.log(
      `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - startedAt}ms)`
    );
  });

  next();
});

// Import route files
const authRoutes = require("./routes/auth");
const skillsRoutes = require("./routes/skills");
const memberSurveyRoutes = require("./routes/memberSurvey");
const presignupSurveyRoutes = require("./routes/presignupSurvey");
const assessmentRoutes = require("./routes/assessments");
const roleArchetypeRoutes = require("./routes/roleArchetypes");
const skillPassportRoutes = require("./routes/skillPassport");
const consentRoutes = require("./routes/consent");
const hiringPartnerRegistrationRoutes = require("./routes/hiringPartnerRegistration");
const contactRoutes = require("./routes/contact");

// Register API routes
app.use("/api/auth", authRoutes);
app.use("/api/skills", skillsRoutes);
app.use("/api/member-survey", memberSurveyRoutes);
app.use("/api/presignup-survey", presignupSurveyRoutes);
app.use("/api/assessments", assessmentRoutes);
app.use("/api/role-archetypes", roleArchetypeRoutes);
app.use("/api/passport", skillPassportRoutes);
app.use("/api/consent", consentRoutes);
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
  // Pre-signup survey endpoints (public — used before an account exists).
  paths: {
    "/api/presignup-survey": {
      post: {
        summary: "Record a pre-signup survey response",
        tags: ["Pre-signup Survey"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["status", "challenge"],
                properties: {
                  anonymous_session_id: { type: "string" },
                  status: { type: "string" },
                  challenge: { type: "string" },
                  referral_source: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Survey response recorded" },
          400: { description: "Invalid request" },
          500: { description: "Server error" },
        },
      },
    },
    "/api/presignup-survey/{anonymous_session_id}": {
      get: {
        summary: "Get a pre-signup survey response by anonymous session id",
        tags: ["Pre-signup Survey"],
        parameters: [
          {
            name: "anonymous_session_id",
            in: "path",
            required: true,
            schema: { type: "string" },
            description: "Anonymous session identifier",
          },
        ],
        responses: {
          200: { description: "Survey response retrieved" },
          404: { description: "Survey response not found" },
          500: { description: "Server error" },
        },
      },
    },
  },
};

if (process.env.NODE_ENV !== "production") {
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));
}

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

if (process.env.NODE_ENV !== "production") {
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
}

// Centralized error handling middleware
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`MERIT-CORE backend running on port ${PORT}`);
  console.log(`API documentation: http://localhost:${PORT}/api-docs`);
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(
      `Cannot start: port ${PORT} is already in use. Stop the other process (or set PORT), then start again.`
    );
  } else {
    console.error("Server failed to start:", error.message);
  }
});
