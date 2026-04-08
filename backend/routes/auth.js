const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const pool = require("../db/db");
const { signToken } = require("../middleware/auth");

/* =========================
   ADMIN / EMPLOYEE LOGIN
========================= */
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Username and password required"
      });
    }

    // Fetch user by username only (never compare password in SQL)
    const result = await pool.query(
      "SELECT id, username, role, password FROM users WHERE username=$1",
      [username]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const user = result.rows[0];

    // Securely compare hashed password
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    // Sign JWT token
    const token = signToken({ id: user.id, username: user.username, role: user.role });

    res.json({
      success: true,
      message: "Login successful",
      token,
      user: { id: user.id, username: user.username, role: user.role }
    });

  } catch (error) {
    console.error("❌ LOGIN ERROR:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/* =========================
   EVALUATOR LOGIN
========================= */
router.post("/evaluator-login", async (req, res) => {
  const { username, password } = req.body;

  try {
    if (!username || !password) {
      return res.status(400).json({ success: false, message: "Username and password are required" });
    }

    const result = await pool.query(
      `SELECT faculty_name, course, group_index, table_name, encoded_numbers, password
       FROM faculty_assignments WHERE faculty_name = $1`,
      [username]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ success: false, message: "Invalid username" });
    }

    const faculty = result.rows[0];

    // Securely compare hashed password
    const passwordMatch = await bcrypt.compare(password, faculty.password);
    if (!passwordMatch) {
      return res.status(401).json({ success: false, message: "Invalid password" });
    }

    const token = signToken({
      role: "evaluator",
      name: faculty.faculty_name,
      course: faculty.course
    });

    return res.json({
      success: true,
      token,
      faculty: {
        name: faculty.faculty_name,
        course: faculty.course,
        groupIndex: faculty.group_index,
        tableName: faculty.table_name,
        encodedNumbers: faculty.encoded_numbers
      }
    });

  } catch (err) {
    console.error("Evaluator login error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/* =========================
   FACULTY LOGIN
========================= */
router.post("/faculty-login", async (req, res) => {
  const { username, password } = req.body;

  try {
    if (!username || !password) {
      return res.status(400).json({ success: false, message: "Username and password required" });
    }

    const result = await pool.query(
      `SELECT id, username, role, password FROM users WHERE username = $1 AND role = 'faculty'`,
      [username]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ success: false, message: "Invalid faculty credentials" });
    }

    const faculty = result.rows[0];

    // Securely compare hashed password
    const passwordMatch = await bcrypt.compare(password, faculty.password);
    if (!passwordMatch) {
      return res.status(401).json({ success: false, message: "Invalid faculty credentials" });
    }

    const token = signToken({ id: faculty.id, username: faculty.username, role: faculty.role });

    res.json({
      success: true,
      message: "Faculty login successful",
      token,
      faculty: { id: faculty.id, username: faculty.username, role: faculty.role }
    });

  } catch (err) {
    console.error("Faculty login error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
