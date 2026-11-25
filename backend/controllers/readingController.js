
const pool = require("../config/db");

const VALID_SLOTS = [
    "morning",
    "after_breakfast",
    "after_lunch",
    "after_dinner"
];

// Validate reading input
const validateReading = ({ reading_date, slot, value }) => {
    if (!reading_date || !slot || value === undefined ||
        value === null || value === "") {
        return "Date, time slot and glucose value are required.";
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(reading_date)) {
        return "Please enter a valid date.";
    }

    const date = new Date(`${reading_date}T00:00:00Z`);

    if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== reading_date
    ) {
        return "Please enter a valid date.";
    }

    const today = new Date().toISOString().slice(0, 10);

    if (reading_date > today) {
        return "Date cannot be in the future.";
    }

    if (!VALID_SLOTS.includes(slot)) {
        return "Please select a valid time slot.";
    }

    if (!Number.isInteger(Number(value))) {
        return "Value must be a whole number between 40 and 600 mg/dl.";
    }

    if (Number(value) < 40 || Number(value) > 600) {
        return "Value must be between 40 and 600 mg/dl.";
    }

    return null;
};

// CREATE READING
const createReading = async (req, res) => {
    try {
        const { reading_date, slot, value } = req.body;

        const validationError = validateReading({
            reading_date,
            slot,
            value
        });

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const countResult = await pool.query(
            `SELECT COUNT(*) 
             FROM readings
             WHERE user_id = $1 AND reading_date = $2`,
            [req.user.id, reading_date]
        );

        if (Number(countResult.rows[0].count) >= 4) {
            return res.status(400).json({
                success: false,
                message: "You can add only 4 readings per day."
            });
        }

        const result = await pool.query(
            `INSERT INTO readings
             (user_id, reading_date, slot, value)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [req.user.id, reading_date, slot, Number(value)]
        );

        return res.status(201).json({
            success: true,
            message: "Glucose reading added successfully.",
            reading: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                success: false,
                message: `You already have an ${req.body.slot} reading for this date.`
            });
        }

        console.error("Create reading error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to add glucose reading."
        });
    }
};

// GET ALL READINGS
const getReadings = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT *
             FROM readings
             WHERE user_id = $1
             ORDER BY reading_date DESC, created_at DESC`,
            [req.user.id]
        );

        return res.status(200).json({
            success: true,
            count: result.rows.length,
            readings: result.rows
        });

    } catch (error) {
        console.error("Get readings error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve readings."
        });
    }
};

// GET SINGLE READING
const getReadingById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^\d+$/.test(id) || Number(id) < 1) {
            return res.status(400).json({
                success: false,
                message: "Invalid reading ID."
            });
        }

        const result = await pool.query(
            `SELECT *
             FROM readings
             WHERE id = $1 AND user_id = $2`,
            [id, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Reading not found."
            });
        }

        return res.status(200).json({
            success: true,
            reading: result.rows[0]
        });

    } catch (error) {
        console.error("Get reading error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve reading."
        });
    }
};

// UPDATE READING
const updateReading = async (req, res) => {
    try {
        const { id } = req.params;
        const { reading_date, slot, value } = req.body;

        if (!/^\d+$/.test(id) || Number(id) < 1) {
            return res.status(400).json({
                success: false,
                message: "Invalid reading ID."
            });
        }

        const validationError = validateReading({
            reading_date,
            slot,
            value
        });

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const existing = await pool.query(
            `SELECT id FROM readings
             WHERE id = $1 AND user_id = $2`,
            [id, req.user.id]
        );

        if (existing.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Reading not found."
            });
        }

        const countResult = await pool.query(
            `SELECT COUNT(*)
             FROM readings
             WHERE user_id = $1
             AND reading_date = $2
             AND id != $3`,
            [req.user.id, reading_date, id]
        );

        if (Number(countResult.rows[0].count) >= 4) {
            return res.status(400).json({
                success: false,
                message: "You can add only 4 readings per day."
            });
        }

        const result = await pool.query(
            `UPDATE readings
             SET reading_date = $1,
                 slot = $2,
                 value = $3,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $4 AND user_id = $5
             RETURNING *`,
            [reading_date, slot, Number(value), id, req.user.id]
        );

        return res.status(200).json({
            success: true,
            message: "Glucose reading updated successfully.",
            reading: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                success: false,
                message: `You already have an ${req.body.slot} reading for this date.`
            });
        }

        console.error("Update reading error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to update glucose reading."
        });
    }
};

// DELETE READING
const deleteReading = async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^\d+$/.test(id) || Number(id) < 1) {
            return res.status(400).json({
                success: false,
                message: "Invalid reading ID."
            });
        }

        const result = await pool.query(
            `DELETE FROM readings
             WHERE id = $1 AND user_id = $2
             RETURNING id`,
            [id, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Reading not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Glucose reading deleted successfully."
        });

    } catch (error) {
        console.error("Delete reading error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to delete glucose reading."
        });
    }
};

module.exports = {
    createReading,
    getReadings,
    getReadingById,
    updateReading,
    deleteReading
};
