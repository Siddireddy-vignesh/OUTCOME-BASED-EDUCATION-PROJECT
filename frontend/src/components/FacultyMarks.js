import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import API from "../services/api";

function FacultyMarks() {

  const location = useLocation();
  const navigate = useNavigate();

  const { tableName } = location.state || {};

  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [marks, setMarks] = useState({});
  const [errors, setErrors] = useState({});

  /* ================= FETCH STUDENTS ================= */

  const loadStudents = async () => {
    try {
      const res = await API.get(`/api/internal/students/${tableName}`);
      setStudents(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  /* ================= SELECT STUDENT ================= */

  const handleSelectStudent = async (reg_no) => {

  setSelectedStudent(reg_no);

  try {
    const res = await API.post(`/api/internal/get-questions`, {
      tableName
    });

    console.log("FULL DATA:", res.data);

    const formatted = res.data.map(q => {

      const [co, level, marks] = q.mapping.split(",");

      return {
        question: q.question,
        co,
        level,
        marks
      };

    });

    setQuestions(formatted);

  } catch (err) {
    console.log(err);
  }
};

  useEffect(() => {
    if (tableName) {
      loadStudents();
    }
  }, [tableName]);

  /* ================= AUTO LOGOUT ================= */

  useEffect(() => {

    if (students.length > 0 && students.every(s => s.completed)) {

      setTimeout(() => {
        alert("All students completed ✅ Logging out...");
        localStorage.removeItem("token");
        navigate("/");
      }, 1000);

    }

  }, [students]);

  /* ================= HANDLE MARK CHANGE ================= */
const handleChange = (q, value) => {

  const questionObj = questions.find(x => x.question === q);
  const maxMarks = Number(questionObj.marks);

  let error = "";

  // ✅ ALWAYS update marks (IMPORTANT FIX)
  setMarks(prev => ({
    ...prev,
    [q]: value === "" ? "" : Number(value)
  }));

  // 🔥 ALLOW EMPTY WHILE TYPING (NO ERROR)
  if (value === "") {
    setErrors(prev => ({
      ...prev,
      [q]: ""
    }));
    return;
  }

  const val = Number(value);

  // ❌ NOT NUMBER
  if (isNaN(val)) {
    error = "Invalid number";
  }

  // ❌ NEGATIVE
  else if (val < 0) {
    error = "Negative marks not allowed";
  }

  // ❌ EXCEEDS MAX
  else if (val > maxMarks) {
    error = `Max is ${maxMarks}`;
  }

  // 🔥 SET ERROR
  setErrors(prev => ({
    ...prev,
    [q]: error
  }));

};

  /* ================= SAVE MARKS ================= */
// ONLY CHANGED PARTS ARE MARKED WITH 🔥

const saveMarks = async () => {

  let newErrors = {};

  questions.forEach(q => {

    const value = marks[q.question];
    const maxMarks = Number(q.marks);

    if (value === "" || value === undefined || value === null) {
      newErrors[q.question] = "Marks required";
      return;
    }

    const val = Number(value);

    if (isNaN(val)) {
      newErrors[q.question] = "Invalid number";
      return;
    }

    if (val < 0) {
      newErrors[q.question] = "Negative marks not allowed";
      return;
    }

    if (val > maxMarks) {
      newErrors[q.question] = `Max is ${maxMarks}`;
      return;
    }

  });

  setErrors(newErrors);

  if (Object.keys(newErrors).length > 0) {
    return;
  }

  try {

    await API.post("/api/internal/save-marks", {
      tableName,
      reg_no: selectedStudent,
      marks
    });

    alert("Marks saved successfully ✅");

    setSelectedStudent(null);
    setMarks({});
    setQuestions([]);
    setErrors({});
    loadStudents();

  } catch (err) {
    alert(err.response?.data?.message || "Error saving marks");
  }
};


// 🔥 NEW FUNCTION (ADDED)
const markAbsent = async () => {
  try {
    if (!selectedStudent) return;

    if (!window.confirm("Mark this student as absent?")) return;

    setErrors({}); // 🔥 FIX: clear errors

    const absentMarks = {};
    questions.forEach(q => {
      absentMarks[q.question] = null;
    });

    await API.post("/api/internal/save-marks", {
      tableName,
      reg_no: selectedStudent,
      marks: absentMarks,
      isAbsent: true
    });

    alert("Student marked as Absent");

    setSelectedStudent(null);
    setMarks({});
    setQuestions([]); // 🔥 FIX: array instead of {}
    setErrors({});
    loadStudents();

  } catch (err) {
    alert(err.response?.data?.message || "Error marking absent");
  }
};

  return (
    <div style={containerStyle}>

      <h2 style={titleStyle}>Marks Entry</h2>

      {/* STUDENT LIST */}
      {!selectedStudent && (
        <>
          {students.length === 0 ? (
            <p style={completedText}>No students found</p>
          ) : (
            students.map((s, i) => (
              <div key={i} style={studentRowStyle}>

                <span>{s.reg_no}</span>

                <button
                  disabled={s.completed}
                  style={{
                    ...enterBtn,
                    backgroundColor: s.completed ? "#28a745" : "#4caf50",
                    cursor: s.completed ? "not-allowed" : "pointer"
                  }}
                  onClick={() => handleSelectStudent(s.reg_no)}
                >
                  {s.isAbsent ? "Absent 🚫" : s.completed ? "Completed ✅" : "Enter Marks"} 
                </button>

              </div>
            ))
          )}
        </>
      )}

      {/* MARK ENTRY */}
      {selectedStudent && (
        <div style={marksBox}>

          <h3>Entering Marks for: {selectedStudent}</h3>

         {questions.map((q, i) => (
  <div key={i} style={qCard}>
    
    <div style={qHeader}>
      <span style={qTitle}>{q.question}</span>
      <span style={badge}>{q.co}</span>
    </div>

    <div style={qMeta}>
      <span>Level: {q.level}</span>
      <span>Max: {q.marks}</span>
    </div>

    <input
  type="number"
  placeholder={`Enter marks (max ${q.marks})`}
  value={marks[q.question] ?? ""}
  onChange={(e) => handleChange(q.question, e.target.value)}
  style={{
    ...inputStyle,
    border: errors[q.question] ? "2px solid red" : "1px solid #ccc"
  }}
/>

{/* 🔥 INLINE ERROR */}
{errors[q.question] && (
  <p style={{ color: "red", fontSize: "12px", marginTop: "4px" }}>
    ❌ {errors[q.question]}
  </p>
)}

  </div>
))}

          <button style={saveBtn} onClick={saveMarks}>
            Save Marks
          </button>

          <button
  style={{ ...saveBtn, background: "#e53935", marginTop: "10px" }}
  onClick={markAbsent}
>
  Mark Absent
</button>

        </div>
      )}

    </div>
  );
}

/* ================= CSS ================= */

const containerStyle = {
  maxWidth: "700px",
  margin: "40px auto",
  padding: "20px",
  background: "#f9fafb",
  borderRadius: "10px"
};

const titleStyle = {
  textAlign: "center",
  marginBottom: "20px"
};

const studentRowStyle = {
  display: "flex",
  justifyContent: "space-between",
  padding: "10px",
  marginBottom: "8px",
  background: "white",
  borderRadius: "5px"
};

const enterBtn = {
  padding: "5px 12px",
  color: "white",
  border: "none",
  borderRadius: "5px"
};

const marksBox = {
  background: "white",
  padding: "20px",
  borderRadius: "8px"
};

const qRow = {
  display: "flex",
  justifyContent: "space-between",
  marginBottom: "10px"
};

const saveBtn = {
  marginTop: "15px",
  padding: "10px",
  width: "100%",
  background: "#3578e5",
  color: "white",
  border: "none",
  borderRadius: "5px"
};

const completedText = {
  textAlign: "center",
  color: "green",
  fontWeight: "bold"
};


const qCard = {
  background: "white",
  padding: "15px",
  borderRadius: "10px",
  marginBottom: "12px",
  boxShadow: "0 3px 10px rgba(0,0,0,0.1)"
};

const qHeader = {
  display: "flex",
  justifyContent: "space-between",
  marginBottom: "8px"
};

const qTitle = {
  fontWeight: "bold",
  fontSize: "16px"
};

const badge = {
  background: "#3578e5",
  color: "white",
  padding: "3px 8px",
  borderRadius: "5px",
  fontSize: "12px"
};

const qMeta = {
  display: "flex",
  justifyContent: "space-between",
  fontSize: "13px",
  color: "#555",
  marginBottom: "8px"
};

const inputStyle = {
  width: "100%",
  padding: "8px",
  borderRadius: "6px",
  border: "1px solid #ccc"
};

export default FacultyMarks;