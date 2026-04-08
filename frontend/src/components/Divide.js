import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

export default function Divide() {

  const navigate = useNavigate();
  const { state } = useLocation();

  if (!state || !Array.isArray(state.encodedArr)) {
    return (
      <div style={{ textAlign: "center", marginTop: "100px", color: "red" }}>
        <h2>Invalid Access</h2>
        <p>Please start from Encoded Register Numbers page.</p>
      </div>
    );
  }

  const { encodedArr } = state;

  const divideStudents = () => {

    const groupSize = 25;
    const groups = [];

    for (let i = 0; i < encodedArr.length; i += groupSize) {
      groups.push(encodedArr.slice(i, i + groupSize));
    }

    // save groups
    localStorage.setItem("groupsData", JSON.stringify(groups));

    navigate("/groups");
  };

  return (
    <>
      <style>{`
        .card {
          max-width: 400px;
          margin: 120px auto;
          padding: 25px;
          border-radius: 10px;
          box-shadow: 0 4px 10px rgba(0,0,0,0.1);
          text-align: center;
          background:white;
        }

        button {
          padding: 10px 25px;
          background: #3578e5;
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-size:16px;
        }

        button:hover{
          background:#264d99;
        }

      `}</style>

      <div className="card">

        <h2>Divide Register Numbers</h2>
        <button onClick={divideStudents}>
          Generate Groups
        </button>

      </div>
    </>
  );
}