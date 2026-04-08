import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import API from "../services/api";

function InternalMarksEntry() {

  const location = useLocation();
  const navigate = useNavigate();

  const { tableName, reg_no } = location.state || {};

  const [questions, setQuestions] = useState([]);
  const [marks, setMarks] = useState({});

  /* ================= LOAD QUESTIONS ================= */
  const loadQuestions = async () => {
    try {
      const res = await API.post("/api/internal/get-questions", {
        tableName
      });
      setQuestions(res.data);
    } catch (err) {
      console.log(err);
      alert("Error fetching questions");
    }
  };

  /* ================= HANDLE INPUT ================= */
  const handleChange = (question, value, maxMarks) => {

    if (value === "") {
      setMarks(prev => ({ ...prev, [question]: "" }));
      return;
    }

    const num = Number(value);

    if (num < 0 || num > maxMarks) {
      alert(`Marks must be between 0 and ${maxMarks}`);
      return;
    }

    setMarks(prev => ({
      ...prev,
      [question]: num
    }));
  };

  /* ================= SUBMIT ================= */
  const handleSubmit = async () => {

    try {

      for (const q of questions) {

        const [co, level, max] = q.mapping.split(",");
        const maxMarks = Number(max);

        const value = marks[q.question];

        if (value === undefined || value === "") {
          alert(`Please enter marks for ${q.question}`);
          return;
        }

        if (value < 0 || value > maxMarks) {
          alert(`Invalid marks for ${q.question}`);
          return;
        }
      }

      await API.post("/api/internal/save-marks", {
        tableName,
        reg_no,
        marks
      });

      alert("Marks saved successfully");

      navigate("/faculty-map", {
        state: { tableName, refresh: true },
        replace: true
      });

    } catch (err) {
      alert(err.response?.data?.message || "Error saving marks");
    }

  };

  /* ================= LOAD ================= */
  useEffect(() => {
    if (!tableName || !reg_no) return;
    loadQuestions();
  }, [tableName, reg_no]);

  return (
    <div style={{
      maxWidth: "800px",
      margin: "40px auto",
      padding: "20px",
      borderRadius: "12px",
      backgroundColor: "#f9fafb",
      boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
      fontFamily: "Arial"
    }}>

      <h2 style={{
        textAlign: "center",
        marginBottom: "20px"
      }}>
        Marks Entry – {reg_no}
      </h2>

      <table style={{
        width: "100%",
        borderCollapse: "collapse",
        backgroundColor: "white",
        borderRadius: "8px",
        overflow: "hidden"
      }}>

        <thead>
          <tr style={{ backgroundColor: "#3578e5", color: "white" }}>
            <th style={thStyle}>Question</th>
            <th style={thStyle}>CO</th>
            <th style={thStyle}>Level</th>
            <th style={thStyle}>Max</th>
            <th style={thStyle}>Obtained</th>
          </tr>
        </thead>

        <tbody>
          {questions.map((q, i) => {

            const [co, level, max] = q.mapping.split(",");
            const maxMarks = Number(max);

            return (
              <tr key={i} style={{
                borderBottom: "1px solid #eee"
              }}>

                <td style={tdStyle}>{q.question}</td>
                <td style={tdStyle}>{co}</td>
                <td style={tdStyle}>{level}</td>
                <td style={tdStyle}>{max}</td>

                <td style={tdStyle}>
                  <input
                    type="number"
                    min="0"
                    max={maxMarks}
                    value={marks[q.question] ?? ""}
                    style={{
                      width: "70px",
                      padding: "6px",
                      borderRadius: "4px",
                      border: "1px solid #ccc",
                      textAlign: "center"
                    }}
                    onChange={(e) => {
                      let val = e.target.value;

                      if (val === "") {
                        handleChange(q.question, "", maxMarks);
                        return;
                      }

                      let num = Number(val);

                      if (num < 0) num = 0;
                      if (num > maxMarks) num = maxMarks;

                      handleChange(q.question, num, maxMarks);
                    }}
                  />
                </td>

              </tr>
            );

          })}
        </tbody>

      </table>

      <button
        onClick={handleSubmit}
        style={{
          marginTop: "20px",
          width: "100%",
          padding: "12px",
          backgroundColor: "#28a745",
          color: "white",
          border: "none",
          borderRadius: "6px",
          fontSize: "16px",
          cursor: "pointer"
        }}
      >
        Submit Marks
      </button>

    </div>
  );
}

/* 🔥 COMMON STYLES */
const thStyle = {
  padding: "10px",
  textAlign: "center"
};

const tdStyle = {
  padding: "10px",
  textAlign: "center"
};

export default InternalMarksEntry;