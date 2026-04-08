const express = require("express");
const router = express.Router();
const pool = require("../db/db");
const { authMiddleware } = require("../middleware/auth");

// Validates dynamically built table names to prevent SQL injection
function isValidTableName(name) {
  return /^[a-z0-9]{2,6}_[a-z0-9_]{2,20}_sem\d_[a-z0-9_]{2,60}$/.test(name);
}

/* ======================================
   1️⃣ GET QUESTIONS + META
====================================== */
router.post("/get-questions", authMiddleware, async (req, res) => {

  const { tableName } = req.body;

  try {

    const mappingTable = `${tableName}_mapping`;

    const result = await pool.query(
      `
      SELECT question, mapping
      FROM ${mappingTable}
      `
    );

    const questions = result.rows.map(row => {

      const raw = row.mapping.split(",");

      return {
        question: row.question,
        co: raw[0],
        bloom: raw[1],
        max: Number(raw[2])
      };

    });

    res.json({ questions });

  } catch (err) {

    console.error("GET QUESTIONS ERROR:", err);
    res.status(500).json({ message: "Server error" });

  }

});


/* ======================================
   2️⃣ UPDATE GAINED MARK
====================================== */
router.post("/update-mark", authMiddleware, async (req, res) => {

  const { tableName, encodedRegNo, question, gained } = req.body;

  try {

    if (!tableName || !encodedRegNo || !question) {
      return res.status(400).json({ message: "Missing data" });
    }

    const mappingTable = `${tableName}_mapping`;

    /* Get max marks from mapping table */
    const map = await pool.query(
      `
      SELECT mapping
      FROM ${mappingTable}
      WHERE question = $1
      `,
      [question]
    );

    if (!map.rows.length) {
      return res.status(404).json({
        message: "Question mapping not found"
      });
    }

    const parts = map.rows[0].mapping.split(",");
    const max = Number(parts[2]);

    const gainedNum = Number(gained);

    if (gainedNum > max) {
      return res.status(400).json({
        message: `Marks for ${question} cannot exceed ${max}`
      });
    }

    if (gainedNum < 0) {
      return res.status(400).json({
        message: "Marks cannot be negative"
      });
    }

    /* Store only marks */
    await pool.query(
      `
      UPDATE ${tableName}
      SET "${question}" = $1
      WHERE encoded_reg_no = $2
      `,
      [gainedNum, encodedRegNo]
    );

    res.json({ success: true });

  } catch (err) {

    console.error("UPDATE MARK ERROR:", err);
    res.status(500).json({ message: "Server error" });

  }

});
/* ======================================
   COMPLETE STUDENT
====================================== */
router.post("/complete-student", authMiddleware, async (req, res) => {

  const { tableName, encodedRegNo } = req.body;

  try {

    if (!tableName || !encodedRegNo) {
      return res.status(400).json({ message: "Missing data" });
    }

    /* 1️⃣ Fetch regulation */
    const metaResult = await pool.query(
      `
      SELECT regulation
      FROM exam_metadata
      WHERE LOWER(table_name) = LOWER($1)
      `,
      [tableName]
    );

    if (metaResult.rows.length === 0) {
      return res.status(404).json({
        message: "Regulation not found for this table"
      });
    }

    const regulation = metaResult.rows[0].regulation;

    console.log("Using regulation:", regulation);

    /* 2️⃣ Create total column if not exists */

    const checkTotal = await pool.query(
      `
      SELECT column_name
      FROM information_schema.columns
      WHERE table_schema = 'public'
      AND table_name = LOWER($1)
      AND column_name = 'total'
      `,
      [tableName]
    );

    if (checkTotal.rows.length === 0) {

      await pool.query(
        `ALTER TABLE ${tableName} ADD COLUMN total INTEGER DEFAULT 0`
      );

    }

    /* 3️⃣ Fetch student row */

    const studentData = await pool.query(
      `SELECT * FROM ${tableName} WHERE encoded_reg_no = $1`,
      [encodedRegNo]
    );

    if (!studentData.rows.length) {
      return res.status(404).json({ message: "Student not found" });
    }

    const row = studentData.rows[0];

    /* 4️⃣ Helper function to read gained marks */

    const getGained = (col) => {

      if (row[col] === null || row[col] === undefined) {
        return 0;
      }

      const value = Number(row[col]);

      return isNaN(value) ? 0 : value;

    };

    let total = 0;

    /* 5️⃣ Mandatory 1(a) to 1(n) */

    for (let ch = 97; ch <= 110; ch++) {

      const q = `1(${String.fromCharCode(ch)})`;

      if (row[q] !== undefined) {
        total += getGained(q);
      }

    }

    /* 6️⃣ Choice Groups */

   /* 6️⃣ Choice Logic (Updated like previous code) */

const pairs = [
  [2,3],
  [4,5],
  [6,7],
  [8,9]
];

const processed = new Set();

pairs.forEach(([q,next]) => {

  const qCols = [`${q}(a)`,`${q}(b)`];
  const nextCols = [`${next}(a)`,`${next}(b)`];

  const sum1 = qCols.reduce((sum,col)=>{
    return sum + getGained(col);
  },0);

  const sum2 = nextCols.reduce((sum,col)=>{
    return sum + getGained(col);
  },0);

  if(sum1>0 && sum2>0){

    total += sum1 >= sum2 ? sum1 : sum2;
    processed.add(q);
    processed.add(next);

  }

  else if(sum1>0){

    total += sum1;
    processed.add(q);

  }

  else if(sum2>0){

    total += sum2;
    processed.add(next);

  }

});

    /* 7️⃣ Update total */
     total = Math.ceil(total);

    await pool.query(
      `
      UPDATE ${tableName}
      SET total = $1
      WHERE encoded_reg_no = $2
      `,
      [total, encodedRegNo]
    );

    /* 8️⃣ Mark student completed */

    await pool.query(
      `
      UPDATE ${tableName}
      SET encoded_reg_no = NULL
      WHERE encoded_reg_no = $1
      `,
      [encodedRegNo]
    );

    /* 9️⃣ Check remaining students */

    const remaining = await pool.query(
      `
      SELECT 1
      FROM ${tableName}
      WHERE encoded_reg_no IS NOT NULL
      LIMIT 1
      `
    );

    /* 🔟 Delete faculty assignment if finished */

    if (remaining.rows.length === 0) {

      await pool.query(
        `
        DELETE FROM faculty_assignments
        WHERE LOWER(table_name) = LOWER($1)
        `,
        [tableName]
      );

    }

    res.json({
      success: true,
      totalCalculated: total,
      facultyAssignmentDeleted: remaining.rows.length === 0
    });

  } catch (err) {

    console.error("COMPLETE STUDENT ERROR:", err);

    res.status(500).json({ message: "Server error" });

  }

});

/* ======================================
   CHECK REMAINING (FINAL CORRECT VERSION)
====================================== */
router.post("/check-remaining", authMiddleware, async (req, res) => {
  const { facultyName, tableName } = req.body;

  try {
    if (!facultyName || !tableName) {
      return res.status(400).json({ message: "Missing data" });
    }

    // Get assigned students for this faculty
    const assignment = await pool.query(
      `
      SELECT encoded_numbers
      FROM faculty_assignments
      WHERE faculty_name = $1
      AND LOWER(table_name) = LOWER($2)
      `,
      [facultyName, tableName]
    );

    if (assignment.rows.length === 0) {
      return res.json({ remainingEncoded: [] });
    }

    const assignedNumbers = assignment.rows[0].encoded_numbers;

    // Now filter only students still not completed
    const result = await pool.query(
      `
      SELECT encoded_reg_no
      FROM ${tableName}
      WHERE encoded_reg_no = ANY($1)
      AND encoded_reg_no IS NOT NULL
      `,
      [assignedNumbers]
    );

    const remainingEncoded = result.rows.map(
      r => r.encoded_reg_no
    );

    res.json({ remainingEncoded });

  } catch (err) {
    console.error("CHECK REMAINING ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});


/* ==============================
   SAVE STUDENT MARKS
============================== */

router.post("/save-marks", authMiddleware, async (req, res) => {

  const { tableName, marks } = req.body;

  try {

    if (!tableName || !marks) {
      return res.status(400).json({
        success: false,
        message: "Missing tableName or marks"
      });
    }

    const safeTable = tableName.toLowerCase();
    const mappingTable = `${safeTable}_mapping`;

    /* =========================
       1️⃣ GET MAPPING DATA
    ========================= */

    const mappingResult = await pool.query(`
      SELECT question, mapping
      FROM ${mappingTable}
    `);

    if (mappingResult.rows.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No mapping found"
      });
    }

    /* =========================
       2️⃣ CREATE MAX MARKS MAP
    ========================= */

    const maxMarksMap = {};

    mappingResult.rows.forEach(row => {

      const parts = row.mapping.split(",");
      const max = Number(parts[2]);

      maxMarksMap[row.question] = max;

    });

    /* =========================
       3️⃣ VALIDATE + UPDATE
    ========================= */

    for (const reg_no in marks) {

      const studentMarks = marks[reg_no];

      for (const question in studentMarks) {

        const value = studentMarks[question];

        const maxMarks = maxMarksMap[question];

        /* VALIDATION */

        if (value === "" || value === null || value === undefined) {
          return res.status(400).json({
            success: false,
            message: `Empty marks not allowed for ${reg_no} - ${question}`
          });
        }

        if (value < 0) {
          return res.status(400).json({
            success: false,
            message: `Negative marks not allowed for ${reg_no} - ${question}`
          });
        }

        if (value > maxMarks) {
          return res.status(400).json({
            success: false,
            message: `Marks exceed max (${maxMarks}) for ${reg_no} - ${question}`
          });
        }

        /* =========================
           UPDATE QUERY
        ========================= */

        await pool.query(`
          UPDATE ${safeTable}
          SET "${question}" = $1
          WHERE reg_no = $2
        `, [value, reg_no]);

      }

    }

    /* =========================
       SUCCESS
    ========================= */

    res.json({
      success: true,
      message: "Marks saved successfully"
    });

  } catch (err) {

    console.error("Save Marks Error:", err);

    res.status(500).json({
      success: false,
      message: err.message
    });

  }

});

router.post("/update-marks-bulk", authMiddleware, async (req, res) => {
  const { tableName, encodedRegNo, marks, isAbsent } = req.body;

  try {
    if (!tableName || !encodedRegNo || !marks?.length) {
      return res.status(400).json({ message: "Missing data" });
    }

    const mappingTable = `${tableName}_mapping`;

    for (let m of marks) {
      const { question, gained } = m;

      // ✅ Basic validation
      if (!question) {
        return res.status(400).json({ message: "Invalid mark data" });
      }

      // 🔍 Get max marks
      const map = await pool.query(
        `SELECT mapping FROM ${mappingTable} WHERE question = $1`,
        [question]
      );

      if (!map.rows.length) {
        return res.status(404).json({
          message: `Mapping not found for ${question}`
        });
      }

      const max = map.rows[0].mapping;

      // 🔥 CONDITIONAL VALIDATION
      if (!isAbsent) {
        // ❌ Normal → NULL not allowed
        if (gained === null || gained === undefined) {
          return res.status(400).json({
            message: `Marks required for ${question}`
          });
        }

        if (gained < 0 || gained > max) {
          return res.status(400).json({
            message: `Marks for ${question} must be between 0 and ${max}`
          });
        }
      } else {
        // ✅ Absent → force NULL (extra safety)
        if (gained !== null) {
          return res.status(400).json({
            message: `Absent student must have NULL marks`
          });
        }
      }

      // ✅ Update DB
     await pool.query(
  `UPDATE ${tableName}
   SET "${question}" = $1
   WHERE encoded_reg_no = $2`,
  [gained, encodedRegNo]
);
    }

    res.json({ success: true });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});
module.exports = router;