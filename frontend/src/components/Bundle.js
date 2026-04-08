import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

export default function Bundle() {
  const navigate = useNavigate();

  const [faculty, setFaculty] = useState(null);
  const [encodedNumbers, setEncodedNumbers] = useState([]);

  useEffect(() => {
    const f = JSON.parse(localStorage.getItem("faculty"));

    if (!f || !f.tableName) {
      navigate("/");
      return;
    }

    setFaculty(f);

    const fetchRemaining = async () => {
      try {
        // 🔥 Fetch remaining from backend properly
        
        const res = await API.post("/api/marks/check-remaining", {
          tableName: f.tableName,
          facultyName: f.name
        });

        const remaining = res.data.remainingEncoded;

        // ✅ If no remaining → show completed state
        if (remaining.length === 0) {
          localStorage.removeItem("faculty");
            navigate("/");
          return;
        }

        setEncodedNumbers(remaining);

      } catch (err) {
        console.error("Error fetching remaining:", err);
      }
    };

    fetchRemaining();

  }, [navigate]);

  if (!faculty) return null;

  return (
    <>
      <style>{`
        body {
          background:#f4f6f9;
          font-family:Arial;
        }
        .dashboard {
          max-width:720px;
          margin:40px auto;
          padding:30px;
          background:#fff;
          border-radius:12px;
          box-shadow:0 10px 30px rgba(0,0,0,0.15);
        }
        .row {
          display:flex;
          justify-content:space-between;
          align-items:center;
          padding:12px 15px;
          border-bottom:1px solid #eee;
        }
        .btn {
          padding:6px 12px;
          border:none;
          border-radius:4px;
          font-size:13px;
          color:white;
          background:#3578e5;
          cursor:pointer;
        }
        .completed {
          text-align:center;
          font-weight:bold;
          color:green;
        }
      `}</style>

      <div className="dashboard">
        <h2 style={{ textAlign: "center" }}>Evaluator</h2>

        <div style={{ textAlign: "center", fontWeight: "bold", marginBottom: "15px" }}>
          <div><h3>Bundle Name: {faculty.name}</h3></div>
          <div><h3>Course: {faculty.course}</h3></div>
          <div><h3>Group: {faculty.groupIndex + 1}</h3></div>
        </div>

        <h3>Remaining Students</h3>

        {encodedNumbers.length === 0 ? (
          <div className="completed">
            🎉 All Students Completed
          </div>
        ) : (
          encodedNumbers.map(num => (
            <div className="row" key={num}>
              <span>{num}</span>

              <button
                className="btn"
               onClick={() => {
                navigate("/marks-entry", {
                  state: {
                    tableName: faculty.tableName,
                    encodedRegNo: num
                  }
                });
              }}
              >
                Enter Marks
              </button>
            </div>
          ))
        )}
      </div>
    </>
  );
}