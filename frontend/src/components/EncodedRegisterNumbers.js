import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

export default function EncodedRegisterNumbers() {
  const navigate = useNavigate();
  const { state } = useLocation();

  if (!state || !Array.isArray(state.encodedArr)) {
    return (
      <div style={{ textAlign: "center", marginTop: "100px", color: "red" }}>
        <h2>Invalid Access</h2>
        <p>Please start from the Register Numbers page.</p>
      </div>
    );
  }

  const { encodedArr, tableName } = state;

  return (
    <div style={{
      maxWidth: "700px",
      margin: "30px auto",
      padding: "25px 30px",
      border: "1px solid #ddd",
      borderRadius: "10px",
      background: "#fff",
      boxShadow: "0 4px 8px rgba(0,0,0,0.05)",
      fontFamily: "Arial"
    }}>
      <h2 style={{ textAlign: "center" }}>
        Encoded Register Numbers
      </h2>

      <ol style={{ marginTop: "15px", paddingLeft: "30px" }}>
        {encodedArr.map((code, index) => (
          <li key={index} style={{ marginBottom: "6px" }}>
            {code}
          </li>
        ))}
      </ol>

      <div style={{ textAlign: "center", marginTop: "15px" }}>
        <button
          style={{
            padding: "10px 20px",
            backgroundColor: "#3578e5",
            color: "#fff",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer"
          }}
          onClick={() =>
            navigate("/Divide", { state: { encodedArr, tableName } })}>Proceed
        </button>
      </div>
    </div>
  );
}