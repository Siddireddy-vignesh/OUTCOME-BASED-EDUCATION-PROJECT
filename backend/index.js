const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
require("dotenv").config();

const app = express();

/* =============================
   🔹 MIDDLEWARE
============================= */

app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

/* =============================
   🔹 BASE ROUTE
============================= */

app.get("/", (req, res) => {
  res.json({ success: true, message: "Backend API is running 🚀" });
});

/* =============================
   🔹 ROUTES
============================= */

app.use("/api/auth", require("./routes/auth"));
app.use("/api/form", require("./routes/form"));
app.use("/api/encode", require("./routes/encode"));
app.use("/api", require("./routes/assignFaculty"));
app.use("/api/evaluator", require("./routes/evaluator"));
app.use("/api/marks", require("./routes/marks"));
app.use("/api/result", require("./routes/result"));
app.use("/api/internal", require("./routes/internalMarks"));

/* =============================
   🔹 404 HANDLER
============================= */

app.use((req, res) => {
  res.status(404).json({ success: false, message: "API route not found ❌" });
});

/* =============================
   🔹 GLOBAL ERROR HANDLER
   Catches any unhandled errors from routes/middleware
============================= */

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error("❌ Unhandled error:", err.stack || err.message);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "An unexpected server error occurred"
  });
});

/* =============================
   🔹 START SERVER
============================= */

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`✅ Backend running on http://localhost:${PORT}`);
});
