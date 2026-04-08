import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import API from "../services/api";

function AssignmentMap(){

  const location = useLocation();
  const navigate = useNavigate();

  const { tableName, type } = location.state || {};

  const [level,setLevel] = useState("");

  const co = type === "assignment1" ? "CO1" : "CO3";
  const marks = 10;

  const handleSubmit = async () => {

  if (!level) {
    alert("Enter all fields");
    return;
  }

  try {

    // ✅ DEFINE HERE (IMPORTANT)
    const questionType = type.toLowerCase();

    await API.post("/api/form/save-internal-mapping", {
      tableName,
      question: questionType, // ✅ use this
      co,
      level,
      marks,
    });

    alert("Assignment Mapping Saved");

    navigate("/faculty-map", {
      state: { tableName, refresh: true }
    });

  } catch (err) {
    alert(err.response?.data?.message);
  }
};

  return(
    <>
    <style>{`
    .box{
      width:420px;
      margin:80px auto;
      padding:25px;
      border:2px solid #333;
      border-radius:8px;
      background:#f9f9f9;
    }
    label{
      font-weight:bold;
      display:block;
      margin-top:10px;
    }
    input,select{
      width:100%;
      padding:8px;
      margin-top:5px;
      margin-bottom:10px;
    }
    button{
      width:100%;
      padding:10px;
      background:#3578e5;
      color:white;
      border:none;
      border-radius:4px;
      cursor:pointer;
    }
    `}</style>

    <div className="box">

      <h3>{type} Mapping</h3>

      <label>CO</label>
      <input value={co} disabled/>

      <label>Max Marks</label>
      <input value={marks} disabled/>

      <label>Select Level</label>
      <select value={level} onChange={(e)=>setLevel(e.target.value)}>
        <option value="">Select Level</option>
        <option value="L1">L1</option>
        <option value="L2">L2</option>
        <option value="L3">L3</option>
      </select>

      <button onClick={handleSubmit}>
        Save Mapping
      </button>

    </div>
    </>
  )
}

export default AssignmentMap;