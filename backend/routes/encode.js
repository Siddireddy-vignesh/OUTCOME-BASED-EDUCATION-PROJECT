const express = require("express");
const router = require("express").Router();
const pool = require("../db/db");
const { authMiddleware } = require("../middleware/auth");

// ENCODE REGISTER NUMBERS Store in course-wise table
router.post("/encode", authMiddleware, async (req, res) => {
  console.log("🔥 Encode API called", req.body);

  try {
    const { regNos, tableName, year, semester } = req.body;

    const prefix = "AB";
    const startNumber = 30000;

    // Validation
    if (!tableName || !Array.isArray(regNos) || regNos.length === 0) {
      return res.status(400).json({
        success: false,
        message: "tableName and regNos array are required"
      });
    }

    if (!year || !semester) {
      return res.status(400).json({
        success: false,
        message: "Year and Semester are required"
      });
    }

    // Generate encoded numbers
    const encodedArr = regNos.map((reg, index) => {
      const sequence = String(startNumber + index).padStart(5, "0");
      return `${prefix}${year}S${semester}${sequence}`;
    });

    // Create column if not exists
    await pool.query(`
      ALTER TABLE public.${tableName}
      ADD COLUMN IF NOT EXISTS encoded_reg_no VARCHAR(10)
    `);

    // Update encoded numbers
    for (let i = 0; i < regNos.length; i++) {
      await pool.query(
        `
        UPDATE public.${tableName}
        SET encoded_reg_no = $1
        WHERE TRIM(reg_no) = $2
        `,
        [encodedArr[i], String(regNos[i]).trim()]
      );
    }

    res.status(200).json({
      success: true,
      encodedArr
    });

  } catch (err) {
    console.error("Encode error:", err);
    res.status(500).json({
      success: false,
      message: "Error encoding register numbers"
    });
  }
});

module.exports = router;