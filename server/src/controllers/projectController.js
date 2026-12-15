import pool from "../db/pool.js";
import { isValidUUID, validProjectObject } from "../utils/validationHelpers.js";
import { mapProject } from "../utils/projectMapper.js";

export const getProjects = async (req, res) => {
    const user_id = req.user.id;

    try {
        const result = await pool.query(
            `SELECT p.*, COALESCE(SUM(duration_seconds), 0) AS time_spent 
            FROM projects AS p 
            LEFT JOIN sessions AS s 
                ON p.project_id = s.project_id
                AND p.user_id = s.user_id
            WHERE p.user_id = $1 
            GROUP BY p.project_id 
            ORDER BY p.project_name ASC`,
            [user_id]
        );

        const projects = result.rows.map(mapProject);

        return res.status(200).json(projects);
    } catch (error) {
        console.error("Database query error:", error);

        res.status(500).json({
            error: "Internal server error"
        });
    }
}

export const getProject = async (req, res) => {
    try {
        const project_id = req.params.id;
        const user_id = req.user.id;

        if (!isValidUUID(project_id)) {
            return res.status(400).json({
                error: "Invalid project ID"
            })
        }

        const result = await pool.query(
            `SELECT p.*, COALESCE(SUM(s.duration_seconds), 0) AS time_spent
            FROM projects AS p
            LEFT JOIN sessions AS s
                ON p.project_id = s.project_id
                AND p.user_id = s.user_id
            WHERE p.project_id = $1
            AND p.user_id = $2
            GROUP BY p.project_id`,
            [project_id, user_id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Project not found"
            });
        }

        const project = mapProject(result.rows[0]);

        return res.status(200).json(project);
    } catch (error) {
        console.error("Database query error:", error);

        res.status(500).json({
            error: "Internal server error"
        })
    }
}

export const createProject = async (req, res) => {
    const user_id = req.user.id;

    if (!validProjectObject(req.body)) {
        return res.status(400).json({
            error: 'Invalid project data'
        });
    }

    const {
        name,
        color,
        progressTracking,
    } = req.body;

    const isTrackingEnabled = progressTracking != null;
    const progressGoal = progressTracking?.goalValue ?? null;
    const progressUnit = progressTracking?.unit ?? null;

    try {
        const result = await pool.query(
            `INSERT INTO projects (user_id, project_name, project_color, progress_tracking, progress_goal, unit) 
            VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
            [user_id, name, color, isTrackingEnabled, progressGoal, progressUnit]
        )

        const project = mapProject(result.rows[0]);

        return res.status(201).json(project);

    } catch (error) {
        console.error("Database query error:", error);

        res.status(500).json({
            error: "Internal server error"
        });
    }
}

export const deleteProject = async (req, res) => {
    const project_id = req.params.id;
    const user_id = req.user.id;

    if (!isValidUUID(project_id)) {
        return res.status(400).json({
            error: "Invalid project ID"
        })
    }

    try {
        const result = await pool.query(
            `DELETE FROM projects AS p 
            WHERE p.project_id = $2
            AND p.user_id = $1`,
        [user_id, project_id]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                error: "Project not found"
            });
        }

        return res.status(204).end();
    } catch (error) {
        console.error("Database query error:", error);

        res.status(500).json({
            error: "Internal server error"
        });
    }
}

export const updateProject = async (req, res) => {
    const project_id = req.params.id;
    const user_id = req.user.id;

    if (!isValidUUID(project_id)) {
        return res.status(400).json({
            error: "Invalid project ID"
        })
    }

    if (!validProjectObject(req.body)) {
        return res.status(400).json({
            error: 'Invalid project data'
        });
    }

    const {
        name,
        color,
        progressTracking,
        isArchived,
    } = req.body;

    const isTrackingEnabled = progressTracking != null;
    const progressGoal = progressTracking?.goalValue ?? null;
    const progressValue = progressTracking?.currentValue ?? 0;
    const progressUnit = progressTracking?.unit ?? null;

    try {
        const result = await pool.query(
            `UPDATE projects AS p
            SET project_name = $3,
                project_color = $4,
                progress_tracking = $5,
                progress_goal = $6,
                current_progress = $7,
                unit = $8,
                is_archived = $9
            WHERE p.project_id = $2 AND p.user_id = $1
            RETURNING p.*,
                ( SELECT COALESCE(SUM(s.duration_seconds), 0)
                FROM sessions AS s
                WHERE p.project_id = s.project_id
                AND s.user_id = p.user_id ) AS time_spent`,
            [user_id, project_id, name, color, isTrackingEnabled, 
            progressGoal, progressValue, progressUnit, isArchived]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                error: "Project not found"
            });
        }

        const project = mapProject(result.rows[0]);

        res.status(200).json(project);
    } catch (error) {
        console.error("Database query error:", error);

        res.status(500).json({
            error: "Internal server error"
        });
    }
}