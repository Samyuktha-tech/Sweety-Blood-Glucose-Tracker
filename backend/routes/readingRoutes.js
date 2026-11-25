
const express = require("express");
const router = express.Router();

const authenticateUser = require("../middleware/authMiddleware");

const {
    createReading,
    getReadings,
    getReadingById,
    updateReading,
    deleteReading
} = require("../controllers/readingController");

// All reading routes require authentication
router.use(authenticateUser);

router.post("/", createReading);

router.get("/", getReadings);

router.get("/:id", getReadingById);

router.put("/:id", updateReading);

router.delete("/:id", deleteReading);

module.exports = router;
