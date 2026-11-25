
const pool = require("../config/db");
const bcrypt = require("bcrypt");

const seedDatabase = async () => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const email = process.env.SEED_USER_EMAIL;
        const password = process.env.SEED_USER_PASSWORD;

        if (!email || !password) {
            throw new Error(
                "SEED_USER_EMAIL and SEED_USER_PASSWORD are required in .env"
            );
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const userResult = await client.query(
            `INSERT INTO users (name, email, password_hash)
             VALUES ($1, $2, $3)
             ON CONFLICT (email)
             DO UPDATE SET name = EXCLUDED.name
             RETURNING id`,
            ["Sweety Demo User", email.toLowerCase(), passwordHash]
        );

        const userId = userResult.rows[0].id;

        const sampleReadings = [
            ["morning", 105],
            ["after_breakfast", 140],
            ["after_lunch", 125],
            ["after_dinner", 115]
        ];

        for (const [slot, value] of sampleReadings) {
            await client.query(
                `INSERT INTO readings
                    (user_id, reading_date, slot, value)
                 VALUES ($1, CURRENT_DATE, $2, $3)
                 ON CONFLICT (user_id, reading_date, slot)
                 DO UPDATE SET value = EXCLUDED.value`,
                [userId, slot, value]
            );
        }

        await client.query("COMMIT");

        console.log("Database seeded successfully!");
        console.log("Demo user:", email);
    } catch (error) {
        await client.query("ROLLBACK");
        console.error("Seed error:", error.message);
        process.exitCode = 1;
    } finally {
        client.release();
        await pool.end();
    }
};

seedDatabase();
