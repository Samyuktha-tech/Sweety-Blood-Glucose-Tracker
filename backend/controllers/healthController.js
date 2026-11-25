
const pool = require("../config/db");

const checkHealth = async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");

        res.status(200).json({
            success: true,
            message: "Sweety API is running.",
            database: "Connected",
            serverTime: result.rows[0].now
        });

    } catch (error) {
        console.error("Health check failed:", error.message);

        res.status(500).json({
            success: false,
            message: "Database connection failed."
        });
    }
};

module.exports = { checkHealth };
