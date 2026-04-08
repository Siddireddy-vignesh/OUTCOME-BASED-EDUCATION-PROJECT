import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import API from "../services/api";

export default function MarksEntry() {

  const location = useLocation();
const navigate = useNavigate();

let studentData = location.state;

// 🔥 fallback to localStorage
if (!studentData) {
  const stored = localStorage.getItem("currentStudent");
  if (stored) {
    studentData = JSON.parse(stored);
  }
}

  const [questions, setQuestions] = useState([]);
  const [marks, setMarks] = useState({});
  const [error, setError] = useState("");

  useEffect(() => {
  if (!studentData?.tableName) {
    setError("Invalid access. Please go back.");
    return;
  }

  API.post("/api/marks/get-questions", {
    tableName: studentData.tableName
  })
    .then(res => {
      setQuestions(res.data.questions || []);
    })
    .catch(() => setError("Failed to load questions"));

}, []);

  const submit = async () => {
    try {
      // ✅ VALIDATION
      for (let q of questions) {
        const value = marks[q.question];

       
        if (value === undefined || value === "") {
          setError(`Enter marks for ${q.question}`);
          return;
        }
      

        if (value < 0 || value > q.max) {
          setError(`Marks for ${q.question} must be between 0 and ${q.max}`);
          return;
        }
      }

      // ✅ BULK DATA PREPARATION (instead of loop API calls)
      const bulkMarks = questions.map(q => ({
        question: q.question,
        gained: marks[q.question]
      }));

      // ✅ SINGLE API CALL
      await API.post("/api/marks/update-marks-bulk", {
        tableName: studentData.tableName,
        encodedRegNo: studentData.encodedRegNo,
        marks: bulkMarks,
        isAbsent: false  
      });

      // 🔥 SAME EXISTING LOGIC
      const faculty = JSON.parse(localStorage.getItem("faculty"));

      const completeRes = await API.post("/api/marks/complete-student", {
        tableName: studentData.tableName,
        encodedRegNo: studentData.encodedRegNo,
        facultyUsername: faculty?.username
      });

      alert("Marks saved successfully");

      if (completeRes.data.allCompleted) {
        alert("All students completed. Logging out...");

        localStorage.removeItem("faculty");
        localStorage.removeItem("completedMarks");

        navigate("/");
        return;
      }

      navigate("/bundle");

    } catch (err) {
      setError(err.response?.data?.message || "Error");
    }
  };

 const markAbsent = async () => {
  try {
    if (!studentData?.tableName || !studentData?.encodedRegNo) {
      setError("Invalid student data");
      return;
    }

    // Optional confirmation
    if (!window.confirm("Mark this student as absent?")) return;

    const bulkMarks = questions.map(q => ({
      question: q.question,
      gained: null
    }));

    await API.post("/api/marks/update-marks-bulk", {
      tableName: studentData.tableName,
      encodedRegNo: studentData.encodedRegNo,
      marks: bulkMarks,
      isAbsent: true   // ✅ IMPORTANT
    });

    const faculty = JSON.parse(localStorage.getItem("faculty"));

    const completeRes = await API.post("/api/marks/complete-student", {
      tableName: studentData.tableName,
      encodedRegNo: studentData.encodedRegNo,
      facultyUsername: faculty?.username
    });

    alert("Student marked as Absent");

    if (completeRes.data.allCompleted) {
      alert("All students completed. Logging out...");

      localStorage.removeItem("faculty");
      localStorage.removeItem("completedMarks");

      navigate("/");
      return;
    }

    navigate("/bundle");

  } catch (err) {
    setError(err.response?.data?.message || "Error");
  }
};

  return (
    <>
      <style>{`
        body {
          background: #f4f6f9;
          font-family: Arial, sans-serif;
        }
        .container {
          max-width: 1000px;
          margin: 40px auto;
          background: #fff;
          padding: 30px;
          border-radius: 12px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.15);
        }
        h2 {
          text-align: center;
          margin-bottom: 20px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
        }
        th {
          background: #3578e5;
          color: #fff;
          padding: 12px;
          border: 1px solid #ddd;
          text-align: center;
        }
        td {
          padding: 10px;
          border: 1px solid #ddd;
          text-align: center;
        }
        td.question {
          text-align: left;
          padding-left: 15px;
          font-weight: bold;
        }
        input {
          width: 70px;
          padding: 6px;
          border-radius: 5px;
          border: 1px solid #aaa;
          text-align: center;
        }
        .error {
          background: #ffe5e5;
          color: #b00020;
          padding: 10px;
          border-radius: 6px;
          margin-bottom: 15px;
          text-align: center;
          font-weight: bold;
        }
        .btn {
          width: 100%;
          margin-top: 25px;
          padding: 14px;
          background: #3578e5;
          color: #fff;
          border: none;
          border-radius: 8px;
          font-size: 16px;
          font-weight: bold;
          cursor: pointer;
        }
        .btn:hover {
          background: #2851a3;
        }
      `}</style>

      <div className="container">
        <h2>Marks Entry – {studentData?.encodedRegNo}</h2>

        {error && <div className="error">{error}</div>}

        <table>
          <thead>
            <tr>
              <th>Question</th>
              <th>CO</th>
              <th>Bloom</th>
              <th>Max</th>
              <th>Gained</th>
            </tr>
          </thead>
          <tbody>
            {questions.map(q => (
              <tr key={q.question}>
                <td className="question">{q.question}</td>
                <td>{q.co}</td>
                <td>{q.bloom}</td>
                <td>{q.max}</td>
                <td>
                  <input
  type="number"
  min="0"
  max={q.max}
  value={marks[q.question] ?? ""}
  onChange={e => {
    let value = Number(e.target.value);

    if (value > q.max) value = q.max;

    setMarks(prev => ({
      ...prev,
      [q.question]: value
    }));
  }}
/>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <button className="btn" onClick={submit}>
          Submit Marks
        </button>

        <button
  className="btn"
  style={{ background: "#e53935", marginTop: "10px" }}
  onClick={markAbsent}
>
  Mark Absent
</button>
      </div>
    </>
  );
}