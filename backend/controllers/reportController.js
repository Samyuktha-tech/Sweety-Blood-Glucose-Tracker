
const pool = require("../config/db");

// Helper: Get report statistics for a user and date range
const getReportSummary = async (userId, startDate, endDate) => {
    const result = await pool.query(
        `SELECT
            MAX(value) AS max_value,
            MIN(value) AS min_value,
            ROUND(AVG(value)::numeric, 1) AS average_value,
            COUNT(*) AS total_readings
         FROM readings
         WHERE user_id = $1
         AND reading_date >= $2
         AND reading_date < $3`,
        [userId, startDate, endDate]
    );

    const row = result.rows[0];

    return {
        max: row.max_value === null ? null : Number(row.max_value),
        min: row.min_value === null ? null : Number(row.min_value),
        average: row.average_value === null ? null : Number(row.average_value),
        count: Number(row.total_readings)
    };
};

const getDailyReport = async (req, res) => {
    try {
        const { date } = req.query;

        // Validate date format
        if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid date in YYYY-MM-DD format"
            });
        }

        // Validate actual calendar date
        const parsedDate = new Date(`${date}T00:00:00.000Z`);

        if (
            Number.isNaN(parsedDate.getTime()) ||
            parsedDate.toISOString().slice(0, 10) !== date
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid calendar date"
            });
        }

        // Prevent future dates
        const dateCheck = await pool.query(
            "SELECT $1::date <= CURRENT_DATE AS is_valid",
            [date]
        );

        if (!dateCheck.rows[0].is_valid) {
            return res.status(400).json({
                success: false,
                message: "Future dates are not allowed"
            });
        }

        // Get daily statistics
        const summaryResult = await pool.query(
            `SELECT
                MAX(value) AS max_value,
                MIN(value) AS min_value,
                ROUND(AVG(value)::numeric, 1) AS average_value,
                COUNT(*) AS total_readings
             FROM readings
             WHERE user_id = $1
             AND reading_date = $2::date`,
            [req.user.id, date]
        );

        const row = summaryResult.rows[0];

        // Get individual readings
        const readingsResult = await pool.query(
            `SELECT id, reading_date, slot, value
             FROM readings
             WHERE user_id = $1
             AND reading_date = $2::date
             ORDER BY
                CASE slot
                    WHEN 'morning' THEN 1
                    WHEN 'after_breakfast' THEN 2
                    WHEN 'after_lunch' THEN 3
                    WHEN 'after_dinner' THEN 4
                END`,
            [req.user.id, date]
        );

        return res.status(200).json({
            success: true,
            report: "Daily Report",
            date,
            summary: {
                max: row.max_value === null ? null : Number(row.max_value),
                min: row.min_value === null ? null : Number(row.min_value),
                average: row.average_value === null ? null : Number(row.average_value),
                count: Number(row.total_readings)
            },
            readings: readingsResult.rows
        });

    } catch (error) {
        console.error("Daily report error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to generate daily report"
        });
    }
};


// 2. Month-to-Date Report
const getMonthToDateReport = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                MAX(value) AS max_value,
                MIN(value) AS min_value,
                ROUND(AVG(value)::numeric, 1) AS average_value,
                COUNT(*) AS total_readings
             FROM readings
             WHERE user_id = $1
             AND reading_date >= DATE_TRUNC('month', CURRENT_DATE)::date
             AND reading_date <= CURRENT_DATE`,
            [req.user.id]
        );

        const row = result.rows[0];

        return res.status(200).json({
            success: true,
            report: "Month-to-Date Report",
            summary: {
                max: row.max_value === null ? null : Number(row.max_value),
                min: row.min_value === null ? null : Number(row.min_value),
                average: row.average_value === null ? null : Number(row.average_value),
                count: Number(row.total_readings)
            }
        });
    } catch (error) {
        console.error("Month-to-date report error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to generate month-to-date report"
        });
    }
};

// 3. Previous Month Report
const getPreviousMonthReport = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                MAX(value) AS max_value,
                MIN(value) AS min_value,
                ROUND(AVG(value)::numeric, 1) AS average_value,
                COUNT(*) AS total_readings
             FROM readings
             WHERE user_id = $1
             AND reading_date >= (
                DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '1 month'
             )::date
             AND reading_date < DATE_TRUNC('month', CURRENT_DATE)::date`,
            [req.user.id]
        );

        const row = result.rows[0];

        return res.status(200).json({
            success: true,
            report: "Previous Month Report",
            summary: {
                max: row.max_value === null ? null : Number(row.max_value),
                min: row.min_value === null ? null : Number(row.min_value),
                average: row.average_value === null ? null : Number(row.average_value),
                count: Number(row.total_readings)
            }
        });
    } catch (error) {
        console.error("Previous month report error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to generate previous month report"
        });
    }
};

module.exports = {
    getDailyReport,
    getMonthToDateReport,
    getPreviousMonthReport
};
