
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import dotenv from "dotenv";
import pool from "./src/config/db.js";
import {
    clerkMiddleware,
    clerkClient,
    getAuth
} from "@clerk/express";
import resumeRoutes from './src/routes/resumeRoutes.js'
import companyRoutes from "./src/routes/companyRoutes.js";
import jobRoutes from "./src/routes/jobRoutes.js";

dotenv.config();

const app = express();

// Clerk Authentication Middleware
app.use(clerkMiddleware());

// Other Middleware
app.use(cors());
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json());
app.use('/api/resume', resumeRoutes)
app.use("/api/companies", companyRoutes);
app.use("/api/jobs", jobRoutes);

// Home Route
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Welcome to JobPilot AI Backend!",
        status: "Server is running"
    });
});

// Database Health Check
app.get("/api/health/db", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT NOW() AS current_time"
        );

        res.json({
            success: true,
            message: "PostgreSQL connected successfully!",
            database: "jobpilot_db",
            time: result.rows[0].current_time
        });
    } catch (error) {
        console.error("Database Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Database connection failed"
        });
    }
});

// Start Server
const PORT = process.env.PORT || 5000;

// Protected User Authentication Route

app.get("/api/auth/me", async (req, res) => {
    try {
        // 1. Verify authenticated user
        const { userId, isAuthenticated } = getAuth(req);

        if (!isAuthenticated) {
            return res.status(401).json({
                success: false,
                message: "Please login first."
            });
        }

        // 2. Get actual profile from Clerk
        const clerkUser = await clerkClient.users.getUser(userId);

        const email =
            clerkUser.primaryEmailAddress?.emailAddress;

        const fullName = [
            clerkUser.firstName,
            clerkUser.lastName
        ].filter(Boolean).join(" ") || clerkUser.username || "User";

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "User email not found in Clerk."
            });
        }

        // 3. Sync profile with PostgreSQL
        const result = await pool.query(
            `INSERT INTO users
                (clerk_user_id, full_name, email)
             VALUES ($1, $2, $3)
             ON CONFLICT (clerk_user_id)
             DO UPDATE SET
                full_name = EXCLUDED.full_name,
                email = EXCLUDED.email,
                updated_at = CURRENT_TIMESTAMP
             RETURNING
                id, clerk_user_id, full_name,
                email, created_at, updated_at`,
            [userId, fullName, email]
        );

        // 4. Return database profile
        res.json({
            success: true,
            message: "User authenticated and synced successfully!",
            user: result.rows[0]
        });

    } catch (error) {
        console.error("Auth Sync Error:", error);

        res.status(500).json({
            success: false,
            message: "Authentication or database sync failed."
        });
    }
});


app.listen(PORT, () => {
    console.log(`JobPilot AI running on port ${PORT}`);
});
