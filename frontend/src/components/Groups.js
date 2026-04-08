import React from "react";
import { useNavigate } from "react-router-dom";

export default function Groups() {
  const navigate = useNavigate();
  const groups = JSON.parse(localStorage.getItem("groupsData") || "[]");

  if (!groups.length) {
    return (
      <div style={{ textAlign: "center", marginTop: "100px", color: "red" }}>
        <h2>Invalid Access</h2>
        <p>Please start from Divide page.</p>
      </div>
    );
  }

  return (
    <>
      <style>{`
        .card {
          max-width: 700px;
          margin: 40px auto;
          padding: 30px;
          border-radius: 10px;
          box-shadow: 0 4px 10px rgba(0,0,0,0.1);
        }
        .group {
          margin-bottom: 20px;
        }
        button {
          display: block;
          margin: 30px auto 0;
          padding: 10px 20px;
          background: #3578e5;
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
        }
      `}</style>

      <div className="card">
        <h2>Bundles</h2>

        {groups.map((group, index) => (
          <div key={index} className="group">
            <strong>Group {index + 1}</strong>
            {group.map((reg, i) => (
              <div key={i}>{reg}</div>
            ))}
          </div>
        ))}

        <button onClick={() => navigate("/assign-faculty")}>
          Proceed to Evaluator Assignment
        </button>
      </div>
    </>
  );
}
