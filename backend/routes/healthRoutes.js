
const express = require("express");

const router = express.Router();

const {
    checkHealth
} = require("../controllers/healthController");

// GET /api/health
router.get("/health", checkHealth);

module.exports = router;
