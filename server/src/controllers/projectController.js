import pool from "../db/pool.js";

export const getProjects = async (req, res) => {
    const user_id = req.user.id;

    try {
        const result = await pool.query(
            'SELECT * FROM projects WHERE user_id = $1 ORDER BY project_name ASC',
            [user_id]
        );

        return res.status(200).json(result.rows);
    } catch (error) {
        console.error("Database query error:", error);

        res.status(500).json({
            error: "Internal server error"
        });
    }
}