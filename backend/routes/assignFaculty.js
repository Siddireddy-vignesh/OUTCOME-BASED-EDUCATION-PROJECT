const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const pool = require("../db/db");
const { authMiddleware } = require("../middleware/auth");

console.log("🔥 assignFaculty route file LOADED");

router.get("/assignfaculty-test", (req, res) => {
  res.json({ message: "ASSIGN FACULTY ROUTE WORKING" });
});

// Assign faculty — hash password before storing (SECURITY FIX)
router.post("/assignfaculty", authMiddleware, async (req, res) => {
  const { faculty, password, course, groupIndex, tableName, encodedNumbers } = req.body;

  try {
    if (!faculty || !password || !course || !tableName ||
        typeof groupIndex !== "number" || !Array.isArray(encodedNumbers)) {
      return res.status(400).json({
        success: false,
        message: "Faculty, password, course, groupIndex, tableName and encodedNumbers[] are required"
      });
    }

    await pool.query(`
      CREATE TABLE IF NOT EXISTS faculty_assignments (
        id SERIAL PRIMARY KEY,
        faculty_name VARCHAR(100) NOT NULL,
        password VARCHAR(255) NOT NULL,
        course VARCHAR(100) NOT NULL,
        group_index INT NOT NULL,
        table_name VARCHAR(100),
        encoded_numbers JSONB NOT NULL,
        assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(course, group_index)
      )
    `);

    const duplicateCheck = await pool.query(
      "SELECT 1 FROM faculty_assignments WHERE course = $1 AND group_index = $2",
      [course, groupIndex]
    );

    if (duplicateCheck.rows.length > 0) {
      return res.status(400).json({ success: false, message: "This group is already assigned for this course" });
    }

    // Hash password before storing — never store plaintext
    const hashedPassword = await bcrypt.hash(password, 10);

    await pool.query(
      `INSERT INTO faculty_assignments (faculty_name, password, course, group_index, table_name, encoded_numbers)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [faculty, hashedPassword, course, groupIndex, tableName, JSON.stringify(encodedNumbers)]
    );

    res.status(200).json({ success: true, message: "Faculty assigned successfully", assignedCount: encodedNumbers.length });

  } catch (err) {
    console.error("❌ Assign faculty error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
