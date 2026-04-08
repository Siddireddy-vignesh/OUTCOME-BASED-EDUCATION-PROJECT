import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import API from "../services/api";

function FacultyMapping() {

  const navigate = useNavigate();
  const location = useLocation();

  const { tableName } = location.state || {};

  const [status, setStatus] = useState({
    assignment1: false,
    assignment2: false,
    mid1: false,
    mid2: false
  });

  /* ================= LOAD STATUS ================= */

  const loadStatus = async () => {
    try {
      const res = await API.get(`/api/form/mapping-status/${tableName}`);
      console.log("STATUS:", res.data); // 🔥 debug
      setStatus(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  /* ================= USE EFFECT ================= */

  useEffect(() => {
    if (tableName) {
      loadStatus();
    }
  }, [tableName, location.state]);

  /* 🔥 AUTO REDIRECT WHEN ALL COMPLETED */

  useEffect(() => {

    const allCompleted =
      status.assignment1 &&
      status.assignment2 &&
      status.mid1 &&
      status.mid2;

    if (allCompleted) {
      setTimeout(() => {
        navigate("/facultymarks", {
          state: { tableName }
        });
      }, 1000);
    }

  },);

  /* ================= NAVIGATION ================= */

  const goToAssignment1 = () => {
    navigate("/assignment-map", {
      state: { tableName, type: "assignment1" }
    });
  };

  const goToAssignment2 = () => {
    navigate("/assignment-map", {
      state: { tableName, type: "assignment2" }
    });
  };

  const goToMid1 = () => {
    navigate("/mid-upload", {
      state: { tableName, type: "mid1" }
    });
  };

  const goToMid2 = () => {
    navigate("/mid-upload", {
      state: { tableName, type: "mid2" }
    });
  };

  return (
    <div style={containerStyle}>

      <h2 style={titleStyle}>Internal Mapping</h2>

      {/* Assignment 1 */}
      <div style={rowStyle}>
        <span>Assignment 1</span>
        <button
          onClick={goToAssignment1}
          disabled={status.assignment1}
          style={buttonStyle(status.assignment1)}
        >
          {status.assignment1 ? "Completed ✅" : "Map Assignment 1"}
        </button>
      </div>

      {/* Assignment 2 */}
      <div style={rowStyle}>
        <span>Assignment 2</span>
        <button
          onClick={goToAssignment2}
          disabled={status.assignment2}
          style={buttonStyle(status.assignment2)}
        >
          {status.assignment2 ? "Completed ✅" : "Map Assignment 2"}
        </button>
      </div>

      {/* Mid 1 */}
      <div style={rowStyle}>
        <span>Mid 1</span>
        <button
          onClick={goToMid1}
          disabled={status.mid1}
          style={buttonStyle(status.mid1)}
        >
          {status.mid1 ? "Completed ✅" : "Upload Mid 1"}
        </button>
      </div>

      {/* Mid 2 */}
      <div style={rowStyle}>
        <span>Mid 2</span>
        <button
          onClick={goToMid2}
          disabled={status.mid2}
          style={buttonStyle(status.mid2)}
        >
          {status.mid2 ? "Completed ✅" : "Upload Mid 2"}
        </button>
      </div>

    </div>
  );
}

/* ================= CSS ================= */

const containerStyle = {
  maxWidth: "750px",
  margin: "40px auto",
  padding: "25px",
  borderRadius: "12px",
  backgroundColor: "#f9fafb",
  boxShadow: "0 6px 15px rgba(0,0,0,0.1)",
  fontFamily: "Arial"
};

const titleStyle = {
  textAlign: "center",
  marginBottom: "20px",
  color: "#333"
};

const rowStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "12px",
  padding: "8px 0"
};

const buttonStyle = (status) => ({
  padding: "8px 14px",
  border: "none",
  borderRadius: "6px",
  cursor: status ? "not-allowed" : "pointer",
  backgroundColor: status ? "#28a745" : "#3578e5",
  color: "white"
});

export default FacultyMapping;