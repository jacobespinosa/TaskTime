import "dotenv/config";
import express from "express";
import cors from "cors";
import pool from "./db/pool.js"

const app = express();
const PORT = process.env.PORT || 3001;
app.use(cors({
    origin: "http://localhost:5173"
}))
const projectRoutes = require('./routes/projectRoutes.js');

app.use(express.json());

app.use("/projects", projectRoutes);

app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "ok"
    });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

app.get("/api/db-test", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT NOW() AS current_time"
        );

        res.status(200).json({
            status: "connected",
            databaseTime: result.rows[0].current_time
        });
    } catch (error) {
        console.error("Database connection failed:", error);

        res.status(500).json({
            status: "error",
            message: "Database connection failed"
        });
    }
});


app.get("/api/db-schema-test", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT table_name
            FROM information_schema.tables
            WHERE table_schema = 'public'
              AND table_name = ANY($1::text[])
            ORDER BY table_name
        `, [[
            "profiles",
            "projects",
            "tasks",
            "sessions",
            "weekly_goals"
        ]]);

        res.json({
            tables: result.rows.map(row => row.table_name)
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Database schema check failed"
        });
    }
});


