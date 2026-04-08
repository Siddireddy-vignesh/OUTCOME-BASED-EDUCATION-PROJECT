const express = require("express");
const router = express.Router();
const pool = require("../db/db");

/* ==============================
   1️⃣ GET QUESTIONS
============================== */
const {authMiddleware }= require("../middleware/auth");
router.post("/get-questions", authMiddleware, async (req, res) => {

  const { tableName } = req.body;

  try {

    const mappingTable = `${tableName.toLowerCase()}_mapping`;

    const result = await pool.query(`
      SELECT question, mapping
      FROM ${mappingTable}
      ORDER BY question
    `);

    res.json(result.rows);

  } catch (err) {

    console.error(err);

    res.status(500).json({
      message: err.message
    });

  }

});





/* ==============================
   3️⃣ SAVE MARKS
============================== */
router.post("/save-marks", authMiddleware, async (req, res) => {

  const { tableName, reg_no, marks, isAbsent = false } = req.body;

  try {

    const safeTable = tableName.toLowerCase();
    await pool.query(`
  ALTER TABLE ${safeTable}
  ADD COLUMN IF NOT EXISTS is_absent BOOLEAN DEFAULT FALSE
`);
    const mappingTable = `${safeTable}_mapping`;

    console.log("Incoming:", tableName, reg_no, marks);

    /* ================= GET MAX MARKS ================= */

    const mappingRes = await pool.query(`
      SELECT question, mapping
      FROM ${mappingTable}
    `);

    const maxMap = {};

    mappingRes.rows.forEach(r => {
      const parts = r.mapping.split(",");
      maxMap[r.question] = Number(parts[2]);
    });

    /* ================= UPDATE ================= */

    for (const q in marks) {

      const val = marks[q];
      const max = maxMap[q];

      // 🔥 HANDLE ABSENT FIRST
if (isAbsent) {

  await pool.query(`
    UPDATE ${safeTable}
    SET is_absent = true
    WHERE reg_no = $1
  `, [reg_no]);

  continue;
}

// 🔥 NORMAL CASE
if (val === "" || val === null || val === undefined) {
  continue;
}

      if (val < 0 || val > max) {
        return res.status(400).json({
          message: `Invalid marks for ${q}`
        });
      }

      /* 🔥 IMPORTANT: Ensure column exists */
      await pool.query(`
        ALTER TABLE ${safeTable}
        ADD COLUMN IF NOT EXISTS "${q}" INTEGER DEFAULT NULL
      `);

      /* 🔥 UPDATE */
      await pool.query(`
      UPDATE ${safeTable}
      SET is_absent = false
      WHERE reg_no = $1
    `, [reg_no]);
      const result = await pool.query(`
        UPDATE ${safeTable}
        SET "${q}" = $1
        WHERE reg_no = $2
        RETURNING *
      `, [val, reg_no]);

      console.log("Updated:", result.rows);

    }

    res.json({
      success: true,
      message: "Marks saved successfully"
    });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      message: err.message
    });

  }

});

/* ==============================
   4️⃣ CALCULATE TOTAL
============================== */
router.post("/calculate-total", authMiddleware, async (req, res) => {

  const { tableName } = req.body;

  try {

    const safeTable = tableName.toLowerCase();

    const columnsRes = await pool.query(`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_name = $1
      AND column_name != 'reg_no'
    `, [safeTable]);

    const cols = columnsRes.rows.map(c => c.column_name);

    await pool.query(`
      ALTER TABLE ${safeTable}
      ADD COLUMN IF NOT EXISTS total INTEGER DEFAULT 0
    `);

    const sum = cols
      .filter(c => c !== "total")
      .map(c => `COALESCE("${c}",0)`)
      .join(" + ");

    await pool.query(`
      UPDATE ${safeTable}
      SET total = ${sum}
    `);

    res.json({ message: "Total calculated" });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      message: err.message
    });

  }

});

router.get("/mapping-status/:tableName", authMiddleware, async (req, res) => {

  const tableName = req.params.tableName;
  const mappingTable = `${tableName}_mapping`;

  try {

    const result = await pool.query(`
      SELECT question FROM ${mappingTable}
    `);

    const questions = result.rows.map(r => r.question);

    res.json({
      assignment1: questions.includes("assignment1"),
      assignment2: questions.includes("assignment2"),
      mid1: questions.some(q => q.startsWith("mid1_")),
      mid2: questions.some(q => q.startsWith("mid2_"))
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      message: err.message
    });

  }

});


router.get("/students/:tableName", authMiddleware, async (req, res) => {

  const tableName = req.params.tableName;
  await pool.query(`
  ALTER TABLE ${tableName}
  ADD COLUMN IF NOT EXISTS is_absent BOOLEAN DEFAULT FALSE
`);

  try {

    const result = await pool.query(`
      SELECT *
      FROM ${tableName}
      ORDER BY reg_no
    `);

    const students = result.rows.map(row => {

  const keys = Object.keys(row).filter(
        col => col !== "reg_no" && col !== "total" && col !== "is_absent"
      );

      const allFilled = keys.length > 0 && keys.every(k => row[k] !== null);

      const isAbsent = row.is_absent === true;

      const completed = allFilled || isAbsent;

      return {
        reg_no: row.reg_no,
        completed,
        isAbsent
      };

      });
    res.json(students);

  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: err.message
    });
  }

});

router.post("/internal", authMiddleware, async (req, res) => {

  const { regulation, year, branch, sem, course } = req.body;

  try {

    /* ==============================
       1️⃣ GET STUDENTS
    ============================== */

    const studentResult = await pool.query(
      `
      SELECT reg_no
      FROM students
      WHERE year = $1
      AND dept = $2
      AND regulation = $3
      `,
      [year, branch, regulation]
    );

    if (studentResult.rowCount === 0) {
      return res.status(404).json({ message: "No students found" });
    }

    const sampleRegNo = studentResult.rows[0].reg_no;
    const prefix = sampleRegNo.substring(0,3).toLowerCase();

    const formattedCourse = course.replace(/\s+/g,"_").toLowerCase();

    const tableName =
      `${prefix}_${branch.toLowerCase()}_sem${sem}_${formattedCourse}_internal`;

    const mappingTable = `${tableName}_mapping`;

    /* ==============================
       2️⃣ GET MAPPING
    ============================== */

    const mappingResult =
      await pool.query(`SELECT * FROM ${mappingTable}`);

    if (mappingResult.rowCount === 0) {
      return res.json({
        tableName,
        totalStudents: 0,
        internalCO: [],
        message: "No mapping found"
      });
    }

    /* ==============================
       3️⃣ BUILD QUESTION MAP
    ============================== */

    const questionMap = {};

    mappingResult.rows.forEach(row => {

      const [co, level, max] = row.mapping.split(",");

      const midMatch = row.question.match(/(mid\d+)_?(\d+)/i);

      if (midMatch) {

        const mid = midMatch[1].toLowerCase();
        const qNo = Number(midMatch[2]);

        if (!questionMap[mid]) questionMap[mid] = {};
        if (!questionMap[mid][qNo]) questionMap[mid][qNo] = [];

        questionMap[mid][qNo].push({
          question: row.question,
          co,
          max: Number(max)
        });

      } else {

        if (!questionMap["assignment"]) {
          questionMap["assignment"] = {};
        }

        if (!questionMap["assignment"][1]) {
          questionMap["assignment"][1] = [];
        }

        questionMap["assignment"][1].push({
          question: row.question,
          co,
          max: Number(max)
        });
      }

    });

    /* ==============================
       4️⃣ GET MARKS
    ============================== */

    const marksResult =
      await pool.query(`SELECT * FROM ${tableName}`);

    /* ✅ ABSENT LOGIC (ONLY ADDITION) */

    const validStudents = marksResult.rows.filter(student => {

      return Object.values(questionMap).some(section => {

        return Object.values(section).some(questions => {

          return questions.some(q => {

            const val = student[q.question];

            return val !== null && val !== "" && val !== undefined;

          });

        });

      });

    });

    const actualTotalStudents = marksResult.rows.length;
    const totalStudents = validStudents.length;
    const absentStudents = actualTotalStudents - totalStudents;

    if (totalStudents === 0) {
      return res.json({
        tableName,
        actualTotalStudents,
        totalStudents: 0,
        absentStudents,
        internalCO: [],
        message: "No student marks found"
      });
    }

    const coStudentCount = {};

    /* ==============================
       5️⃣ PROCESS STUDENTS
    ============================== */

    validStudents.forEach(student => {

      const coTotal = {};
      const coObtained = {};

      const process = (co, max, gained) => {

        if (!coTotal[co]) {
          coTotal[co] = 0;
          coObtained[co] = 0;
        }

        coTotal[co] += max;
        coObtained[co] += gained;

      };

      /* ================= MID PROCESS ================= */

      ["mid1", "mid2"].forEach(mid => {

        if (!questionMap[mid]) return;

        const qMap = questionMap[mid];

        const pairs = [
          [2,3],
          [4,5]
        ];

        const processed = new Set();

        pairs.forEach(([q, next]) => {

          if (qMap[q] && qMap[next]) {

            const sum1 = qMap[q].reduce(
              (s,i)=>s+(Number(student[i.question])||0),0);

            const sum2 = qMap[next].reduce(
              (s,i)=>s+(Number(student[i.question])||0),0);

            const selected = sum1 >= sum2 ? q : next;

            qMap[selected].forEach(i => {
              process(i.co, i.max, Number(student[i.question]) || 0);
            });

            processed.add(q);
            processed.add(next);
          }

        });

        Object.keys(qMap).forEach(q => {

          const qNum = Number(q);

          if (processed.has(qNum)) return;

          qMap[qNum].forEach(i => {
            process(i.co, i.max, Number(student[i.question]) || 0);
          });

        });

      });

      /* ================= ASSIGNMENT PROCESS ================= */

      if (questionMap["assignment"]) {

        questionMap["assignment"][1].forEach(i => {
          process(i.co, i.max, Number(student[i.question]) || 0);
        });

      }

      /* ================= CO ACHIEVEMENT ================= */

      Object.keys(coTotal).forEach(co => {

        const percent =
          (coObtained[co] / coTotal[co]) * 100;

        if (percent >= 60) {

          if (!coStudentCount[co]) {
            coStudentCount[co] = 0;
          }

          coStudentCount[co]++;

        }

      });

    });

    /* ==============================
       6️⃣ FINAL CO
    ============================== */

   /* ==============================
   6️⃣ FINAL CO
============================== */

/* ✅ FIX 1: Collect all COs (even 0 achieved) */
const allCOs = new Set();

Object.values(questionMap).forEach(section => {
  Object.values(section).forEach(arr => {
    arr.forEach(q => allCOs.add(q.co));
  });
});

const internalCO =
  Array.from(allCOs).map(co => {

    const achieved = coStudentCount[co] || 0;

    /* ✅ FIX 2: Division by zero protection */
    const percent =
      totalStudents > 0
        ? (achieved / totalStudents) * 100
        : 0;

    let attainment = 0;

    if (percent >= 60) attainment = 3;
    else if (percent >= 50) attainment = 2;
    else if (percent >= 40) attainment = 1;

    return {
      co,
      percentage: Number(percent.toFixed(2)),
      studentsAchieved: achieved,
      totalStudents,
      attainment
    };

  });

    if (Object.keys(coStudentCount).length === 0) {
      return res.json({
        tableName,
        actualTotalStudents,
        totalStudents,
        absentStudents,
        internalCO: [],
        message: "No CO achieved (check marks or mapping)"
      });
    }

    res.json({
      tableName,
      actualTotalStudents,   // ✅ NEW
      totalStudents,         // attended
      absentStudents,        // ✅ NEW
      internalCO
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: error.message
    });

  }

});
module.exports = router;