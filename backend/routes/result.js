const express = require("express");
const router = express.Router();
const pool = require("../db/db");
const { authMiddleware } = require("../middleware/auth");

/**
 * Validates a dynamically built table name against a strict allowlist pattern.
 * Pattern: 3 lowercase letters, underscore, dept, _sem, digit, underscore, course (alphanumeric/underscore)
 * This prevents SQL injection via table name identifiers.
 */
function isValidTableName(name) {
  return /^[a-z0-9]{2,6}_[a-z0-9_]{2,20}_sem\d_[a-z0-9_]{2,50}$/.test(name);
}

router.post("/result", authMiddleware, async (req, res) => {

  const { regulation, year, branch, sem, course } = req.body;

  // Validate required fields
  if (!regulation || !year || !branch || !sem || !course) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {

    /* 1️⃣ Get students */

    const studentResult = await pool.query(
      `SELECT reg_no FROM students
       WHERE year = $1 AND dept = $2 AND regulation = $3`,
      [year, branch, regulation]
    );

    if (studentResult.rowCount === 0) {
      return res.status(404).json({ message: "No students found" });
    }

    const sampleRegNo = studentResult.rows[0].reg_no;
    const prefix = sampleRegNo.substring(0, 3).toLowerCase();
    const formattedCourse = course.replace(/\s+/g, "_").toLowerCase();
    const tableName = `${prefix}_${branch.toLowerCase()}_sem${sem}_${formattedCourse}`;
    const mappingTable = `${tableName}_mapping`;

    // ✅ SECURITY: Validate table names before using them as identifiers
    if (!isValidTableName(tableName)) {
      return res.status(400).json({ message: "Invalid table name derived from input" });
    }
    if (!isValidTableName(mappingTable)) {
      return res.status(400).json({ message: "Invalid mapping table name derived from input" });
    }

    /* 2️⃣ Get mapping */

    const mappingResult = await pool.query(`SELECT * FROM "${mappingTable}"`);

    const questionMap = {};
    const allCOs = new Set();

    mappingResult.rows.forEach(row => {
      const parts = row.mapping.split(",");
      const co = parts[0];
      const max = Number(parts[2]);
      allCOs.add(co);

      const match = row.question.match(/^(\d+)/);
      if (!match) return;

      const qNo = Number(match[1]);
      if (!questionMap[qNo]) questionMap[qNo] = [];
      questionMap[qNo].push({ question: row.question, co, max });
    });

    /* 3️⃣ Get student marks */

    const marksResult = await pool.query(`SELECT * FROM "${tableName}"`);

    const actualTotalStudents = marksResult.rows.length;

    const validStudents = marksResult.rows.filter(student => {
      return Object.values(questionMap).some(questions =>
        questions.some(q => {
          const val = student[q.question];
          return val !== null && val !== "" && val !== undefined;
        })
      );
    });

    const totalStudents = validStudents.length;
    const absentCount = actualTotalStudents - totalStudents;

    if (totalStudents === 0) {
      return res.json({
        tableName,
        actualTotalStudents,
        totalStudents: 0,
        absentStudents: actualTotalStudents,
        coData: Array.from(allCOs).map(co => ({
          co, percentage: 0, studentsAchieved: 0, totalStudents: 0, attainment: 0
        })),
        message: "All students are absent"
      });
    }

    const coStudentCount = {};

    /* 4️⃣ Process each student */

    validStudents.forEach(student => {
      const coTotal = {};
      const coObtained = {};

      const process = (co, max, gained) => {
        if (!coTotal[co]) { coTotal[co] = 0; coObtained[co] = 0; }
        coTotal[co] += max;
        coObtained[co] += gained;
      };

      const pairs = [[2, 3], [4, 5], [6, 7], [8, 9]];
      const processed = new Set();

      pairs.forEach(([q, next]) => {
        if (questionMap[q] && questionMap[next]) {
          const sum1 = questionMap[q].reduce((s, i) => s + (Number(student[i.question]) || 0), 0);
          const sum2 = questionMap[next].reduce((s, i) => s + (Number(student[i.question]) || 0), 0);
          const selected = sum1 >= sum2 ? q : next;
          questionMap[selected].forEach(i => process(i.co, i.max, Number(student[i.question]) || 0));
          processed.add(q);
          processed.add(next);
        } else if (questionMap[q]) {
          questionMap[q].forEach(i => process(i.co, i.max, Number(student[i.question]) || 0));
          processed.add(q);
        } else if (questionMap[next]) {
          questionMap[next].forEach(i => process(i.co, i.max, Number(student[i.question]) || 0));
          processed.add(next);
        }
      });

      Object.keys(questionMap).forEach(q => {
        if (processed.has(Number(q))) return;
        questionMap[q].forEach(i => process(i.co, i.max, Number(student[i.question]) || 0));
      });

      const studentAchievedCO = {};
      Object.keys(coTotal).forEach(co => {
        const percent = (coObtained[co] / coTotal[co]) * 100;
        if (percent >= 60) studentAchievedCO[co] = true;
      });

      Object.keys(studentAchievedCO).forEach(co => {
        if (!coStudentCount[co]) coStudentCount[co] = 0;
        coStudentCount[co]++;
      });
    });

    /* 5️⃣ Final CO attainment */

    const coData = Array.from(allCOs).map(co => {
      const achieved = coStudentCount[co] || 0;
      const percent = totalStudents > 0 ? (achieved / totalStudents) * 100 : 0;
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

    res.json({ tableName, actualTotalStudents, totalStudents, absentStudents: absentCount, coData });

  } catch (error) {
    console.error("Result route error:", error.message);
    res.status(500).json({ message: "An internal server error occurred" });
  }
});

module.exports = router;
