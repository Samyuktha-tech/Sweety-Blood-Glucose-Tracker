
const { Pool, types } = require("pg");
require("dotenv").config();

// Keep PostgreSQL DATE values as strings.
// This prevents timezone-related date shifting.
types.setTypeParser(1082, (value) => value);

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    ssl: {
        rejectUnauthorized: false
    }
});

module.exports = pool;
