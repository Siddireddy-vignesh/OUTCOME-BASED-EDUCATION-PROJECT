const express = require("express");
const router = express.Router();
const pool = require("../db/db");
const { authMiddleware } = require("../middleware/auth");

/* ==============================
   FORM SUBMIT
============================== */
router.post("/form-submit", authMiddleware, async (req, res) => {

  const { regulation, year, sem, dept, course } = req.body;

  try {

    if (!regulation || !year || !sem || !dept || !course) {
      return res.status(400).json({
        success: false,
        message: "Year, semester, department, and course are required"
      });
    }

    /* ==============================
       1️⃣ Get Students
    ============================== */

    const result = await pool.query(
      `
      SELECT reg_no
      FROM public.students
      WHERE year = $1 AND dept = $2 AND regulation = $3
      ORDER BY reg_no
      `,
      [year, dept, regulation]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success:false,
        message:"No students found"
      });
    }

    const regNos = result.rows.map(r => r.reg_no);

    /* ==============================
       2️⃣ Build SAFE Table Name
    ============================== */

    const batch = regNos[0].substring(0,3).toLowerCase();

    const safeCourse = course
      .toLowerCase()
      .replace(/\s+/g,"_")
      .replace(/[^a-z0-9_]/g,"");

    const tableName =
      `${batch}_${dept.toLowerCase()}_sem${sem}_${safeCourse}`;

    console.log("📌 Final Table Name:",tableName);

    /* ==============================
       3️⃣ Check Table Exists
    ============================== */

    const tableCheck = await pool.query(
      `
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema='public'
      AND table_name=$1
      `,
      [tableName]
    );

    const tableExists = tableCheck.rows.length > 0;

    /* ==============================
       4️⃣ Create Table If Not Exists
    ============================== */

    if(!tableExists){

      await pool.query(`
        CREATE TABLE public.${tableName} (
          reg_no VARCHAR PRIMARY KEY
        )
      `);

      for(const reg_no of regNos){

        await pool.query(
          `
          INSERT INTO public.${tableName}(reg_no)
          VALUES($1)
          `,
          [reg_no]
        );

      }

    }
    else{

      console.log("⚠ Table Already Exists:",tableName);

    }

    /* ==============================
       5️⃣ Save Metadata (UPDATED)
    ============================== */

    await pool.query(
      `
      INSERT INTO exam_metadata
      (table_name, course, year, branch, semester, regulation)
      VALUES ($1,$2,$3,$4,$5,$6)
      ON CONFLICT (table_name)
      DO UPDATE SET
        course = EXCLUDED.course,
        year = EXCLUDED.year,
        branch = EXCLUDED.branch,
        semester = EXCLUDED.semester,
        regulation = EXCLUDED.regulation
      `,
      [tableName, course, year, dept, sem, regulation]
    );

    console.log("✅ Metadata Saved");

    /* ==============================
       6️⃣ Send Response
    ============================== */

    res.status(200).json({
      success:true,
      message: tableExists
        ? `Table ${tableName} already exists`
        : `Table created successfully`,
      year,
      sem,
      dept,
      course,
      regNos,
      tableName,
      regulation
    });

  }
  catch(err){

    console.error("❌ Form submit error:",err);

    res.status(500).json({
      success:false,
      message:err.message
    });

  }

});

/* ==============================
   INTERNAL FORM SUBMIT
============================== */

router.post("/internal-form-submit", authMiddleware, async (req, res) => {

  const { regulation, year, sem, dept, course } = req.body;

  try {

    const result = await pool.query(
      `
      SELECT reg_no
      FROM students
      WHERE year=$1 AND dept=$2 AND regulation=$3
      ORDER BY reg_no
      `,
      [year, dept, regulation]
    );

    if(result.rows.length === 0){
      return res.status(404).json({
        success:false,
        message:"No students found"
      });
    }

    const regNos = result.rows.map(r => r.reg_no);

    const batch = regNos[0].substring(0,3).toLowerCase();

    const safeCourse = course
      .toLowerCase()
      .replace(/\s+/g,"_")
      .replace(/[^a-z0-9_]/g,"");

    const tableName =
      `${batch}_${dept.toLowerCase()}_sem${sem}_${safeCourse}_internal`;

    const mappingTable = `${tableName}_mapping`;

    /* ======================
       CREATE STUDENT TABLE
    ====================== */

    await pool.query(`
      CREATE TABLE IF NOT EXISTS ${tableName}(
        reg_no VARCHAR PRIMARY KEY
      )
    `);

    for(const reg of regNos){

      await pool.query(
        `INSERT INTO ${tableName}(reg_no)
         VALUES($1)
         ON CONFLICT(reg_no) DO NOTHING`,
        [reg]
      );

    }

    /* ======================
       CREATE MAPPING TABLE
    ====================== */

    await pool.query(`
      CREATE TABLE IF NOT EXISTS ${mappingTable}(
        question VARCHAR PRIMARY KEY,
        mapping VARCHAR
      )
    `);

    res.json({
      success:true,
      tableName,
      mappingTable,
      regNos
    });

  }
  catch(err){

    console.error(err);

    res.status(500).json({
      success:false,
      message:err.message
    });

  }

});

/* ==============================
   SAVE ASSIGNMENT MAPPING
============================== */
router.post("/save-internal-mapping", authMiddleware, async (req,res)=>{

  const { tableName, question, co, level, marks } = req.body;

  try{

    const safeTable = tableName.toLowerCase();
    const mappingTable = `${safeTable}_mapping`;

    const mappingValue = `${co},${level},${marks}`;

    await pool.query(`
      CREATE TABLE IF NOT EXISTS ${mappingTable}(
        question VARCHAR PRIMARY KEY,
        mapping VARCHAR
      )
    `);

    await pool.query(`
      INSERT INTO ${mappingTable}(question,mapping)
      VALUES($1,$2)
      ON CONFLICT(question)
      DO UPDATE SET mapping = EXCLUDED.mapping
    `,[question,mappingValue]);

    await pool.query(`
      ALTER TABLE ${safeTable}
      ADD COLUMN IF NOT EXISTS "${question}" INTEGER DEFAULT NULL
    `);

    res.json({
      success:true,
      message:"Assignment mapping saved"
    });

  } catch(err){
    res.status(500).json({
      success:false,
      message:err.message
    });
  }

});

/* ==============================
   SAVE MID MAPPING (FINAL CLEAN)
============================== */
router.post("/save-mid-mapping", authMiddleware, async (req, res) => {

  const { tableName, questions, mapping } = req.body;

  try {

    const safeTable = tableName.toLowerCase();
    const mappingTable = `${safeTable}_mapping`;

    await pool.query(`
      CREATE TABLE IF NOT EXISTS ${mappingTable}(
        question VARCHAR PRIMARY KEY,
        mapping VARCHAR
      )
    `);

    /* 🔥 detect mid */

    const existing = await pool.query(`
      SELECT question FROM ${mappingTable}
      WHERE question LIKE 'mid1_%'
    `);

    const midPrefix = existing.rows.length > 0 ? "mid2" : "mid1";

    for (const question of questions) {

      const mapValue = mapping[question];
      if (!mapValue) continue;

      const columnName = `${midPrefix}_${question}`;

      await pool.query(`
        ALTER TABLE ${safeTable}
        ADD COLUMN IF NOT EXISTS "${columnName}" INTEGER DEFAULT NULL
      `);

      await pool.query(`
        INSERT INTO ${mappingTable} (question, mapping)
        VALUES ($1,$2)
        ON CONFLICT (question)
        DO UPDATE SET mapping = EXCLUDED.mapping
      `,[columnName,mapValue]);

    }

    res.json({
      success: true,
      message: `${midPrefix.toUpperCase()} mapping saved`
    });

  } catch (err) {

    res.status(500).json({
      success:false,
      message:err.message
    });

  }

});

/* ==============================
   SAVE QUESTION PAPER MAPPING
============================== */
router.post("/save-mapping", authMiddleware, async (req, res) => {

  const { tableName, mapping, questions } = req.body;

  console.log("table name",tableName);

  try {

    const safeTable = tableName.toLowerCase();
    const mappingTable = `${safeTable}_mapping`;

    /* 1️⃣ Create mapping table */
    await pool.query(`
      CREATE TABLE IF NOT EXISTS ${mappingTable}(
        question VARCHAR PRIMARY KEY,
        mapping VARCHAR
      )
    `);

    for (const question of questions) {

      const value = mapping[question];

      /* 2️⃣ Add column to student table */
      await pool.query(`
        ALTER TABLE ${safeTable}
        ADD COLUMN IF NOT EXISTS "${question}" NUMERIC(4,2)
      `);

      /* 3️⃣ Insert mapping */
      await pool.query(
        `
        INSERT INTO ${mappingTable} (question, mapping)
        VALUES ($1,$2)
        ON CONFLICT (question)
        DO UPDATE SET mapping = EXCLUDED.mapping
        `,
        [question, value]
      );

    }

    res.status(200).json({
      success: true,
      message: "Mapping saved and student table updated"
    });

  } catch(err) {

    console.error(err);

    res.status(500).json({
      success:false,
      message:err.message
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

    const questions = result.rows.map(q =>
      q.question.toLowerCase().trim()
    );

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
module.exports = router;