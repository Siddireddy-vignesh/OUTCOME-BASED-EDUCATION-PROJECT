import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import API from "../services/api";

export default function RegisterNumbers() {
  const navigate = useNavigate();
  const { state } = useLocation();

  //  Safety check
  if (!state || !state.regNos || !state.year || !state.sem || !state.dept || !state.tableName) {
    return (
      <div style={{ textAlign: "center", marginTop: "100px", color: "red" }}>
        <h2>Invalid Access</h2>
        <p>Please start from the Form Page.</p>
      </div>
    );
  }

  const { year, sem, dept, regNos , tableName } = state;

 const handleEncode = async () => {
    try {
      //  CALL BACKEND
      const res = await API.post("/api/encode/encode", {
        regNos,
        tableName,
        year,
         semester: sem
      });
      //  GO TO ENCODED PAGE
      navigate("/encoded", {
        state: {
          encodedArr: res.data.encodedArr,
          tableName
        }
      });
       } catch (err) {
      alert(err.response?.data?.message || "Encoding failed");
    }
  };

  return (
    <>
      <style>{`
        body {
          font-family: Arial, sans-serif;
          background-color: #f5f5f5;
          padding: 20px;
        }

        .result-card {
          max-width: 700px;
          margin: 30px auto;
          padding: 25px 30px;
          border: 1px solid #ddd;
          border-radius: 10px;
          background-color: #fff;
          box-shadow: 0 4px 8px rgba(0,0,0,0.05);
        }

        .center-bold {
          text-align: center;
          font-weight: bold;
          margin: 5px 0;
        }

        h2.center-bold {
          font-size: 26px;
        }

        ol {
          margin-top: 15px;
          padding-left: 30px;
        }

        .encode-btn {
          padding: 8px 16px;
          background-color: #3578e5;
          color: #fff;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-size: 14px;
          margin-top: 10px;
        }

        .encode-btn:hover {
          background-color: #2851a3;
        }

        .btn-wrapper {
          text-align: center;
        }
      `}</style>

      <div className="result-card">
        {/* MAIN HEADING */}
        <h2 className="center-bold">
          Register Numbers for Year ({year})
        </h2>

        {/* SEMESTER */}
        <div className="center-bold">
          Semester: {sem}
        </div>

        {/* DEPARTMENT */}
        <div className="center-bold">
          Department: {dept}
        </div>

        {/* REGISTER NUMBERS */}
        <ol>
          {regNos.map((reg, index) => (
            <li key={index}>{reg}</li>
          ))}
        </ol>

        {/* ENCODE BUTTON */}
        <div className="btn-wrapper">
          <button className="encode-btn" onClick={handleEncode}>
            Encode
          </button>
        </div>
      </div>
    </>
  );
}