import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

export default function MapButton() {
  const navigate = useNavigate();
  const location = useLocation();

  const state = location.state;

  if (!state || !state.tableName) {
    return (
      <div style={{ textAlign: "center", marginTop: "100px", color: "red" }}>
        <h2>Invalid Access</h2>
        <p>Please start from the Form Page.</p>
      </div>
    );
  }

  const goToMapping = () => {
    navigate("/mapping", {
      state: state
    });
  };

  return (
    <>
      <style>{`
        body {
          font-family: Arial, sans-serif;
          background: #f9f9f9;
        }
        .mapping-container {
          width: 340px;
          margin: 100px auto;
          padding: 30px;
          border: 2px solid #333;
          border-radius: 12px;
          background: #fff;
          text-align: center;
          box-shadow: 0 4px 14px rgba(0,0,0,0.08);
        }
        h2 {
          margin-bottom: 30px;
          color: #3578e5;
        }
        .mapping-btn {
          display: inline-block;
          padding: 12px 36px;
          font-size: 17px;
          background: #3578e5;
          color: #fff;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          margin-top: 14px;
          font-weight: bold;
        }
        .mapping-btn:hover {
          background: #264d99;
        }
      `}</style>

      <div className="mapping-container">
        <h2>Question Paper Mapping</h2>

        {/*  Button opens QuestionPaperMapping page */}
        <button className="mapping-btn" onClick={goToMapping}>
          Map Question Paper
        </button>
      </div>
    </>
  );
}