const express = require("express");
const router = express.Router();
const pool = require("../db/db");
const { authMiddleware } = require("../middleware/auth");

/*
====================================
FACULTY FORM SUBMIT
====================================
*/
router.post("/faculty-form-submit", authMiddleware, async (req, res) => {
  const { facultyName, year, dept, sem, course } = req.body;

  try {
    // 1 Validate
    if (!year || !sem || !dept || !course) {
      return res.status(400).json({
        success: false,
        message: "Year, semester, department, and course are required"
      });
    }

    // 2️ Fetch students
    const result = await pool.query(
      `
      SELECT reg_no
      FROM public.students
      WHERE year = $1 AND dept = $2
      ORDER BY reg_no
      `,
      [year, dept]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No students found"
      });
    }

    const regNos = result.rows.map(r => r.reg_no);

    // 3️ Build table name
   const batch = regNos[0].substring(0, 3).toLowerCase();
;


    const safeCourse = course
      .toLowerCase()
      .replace(/\s+/g, "_")
      .replace(/[^a-z0-9_]/g, "");

    const tableName = `${batch}_${dept.toLowerCase()}_sem${sem}_${safeCourse}`;

    console.log("🔍 Looking for table:", tableName);


    // 🔹 STEP 2: CHECK TABLE EXISTS
    const tableCheck = await pool.query(
      `SELECT to_regclass($1) AS table_exists`,
      [tableName]
    );

    if (!tableCheck.rows[0].table_exists) {
      return res.status(404).json({
        success: false,
        message: "Student table not found"
      });
    }

    // 🔹 STEP 3: FETCH FACULTY ASSIGNMENT
    const facultyRes = await pool.query(
      `
      SELECT group_index, encoded_numbers
      FROM faculty_assignments
      WHERE faculty_name = $1 AND course = $2
      `,
      [facultyName, course]
    );

    if (facultyRes.rows.length === 0) {
      return res.status(403).json({
        success: false,
        message: "No group assigned to this faculty"
      });
    }

    const { group_index, encoded_numbers } = facultyRes.rows[0];

    // 🔹 STEP 4: RETURN DATA
    res.json({
      success: true,
      faculty: {
        name: facultyName,
        course,
        groupIndex: group_index
      },
      encodedNumbers: encoded_numbers, // ✅ JSON ARRAY
      tableName
    });

  } catch (err) {
    console.error("Faculty form submit error:", err);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
});

module.exports = router;
