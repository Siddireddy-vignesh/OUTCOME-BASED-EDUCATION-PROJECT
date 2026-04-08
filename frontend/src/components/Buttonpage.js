import React from "react";
import { useNavigate } from "react-router-dom";

export default function Buttonpage() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <>
      <style>{`
        body { background: #f4f6f9; font-family: Arial, sans-serif; }

        .header {
          background: linear-gradient(to right, #1e3c72, #2a5298);
          color: white;
          padding: 16px 30px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .header h2 { margin: 0; font-size: 18px; }

        .logout-btn {
          background: rgba(255,255,255,0.2);
          color: white;
          border: 1px solid rgba(255,255,255,0.5);
          padding: 8px 18px;
          border-radius: 6px;
          cursor: pointer;
          font-size: 14px;
          font-weight: bold;
          transition: background 0.2s;
        }

        .logout-btn:hover { background: rgba(255,255,255,0.35); }

        .container {
          max-width: 900px;
          margin: 80px auto;
          display: flex;
          justify-content: center;
          gap: 40px;
        }

        .card {
          width: 300px;
          padding: 40px 30px;
          background: #ffffff;
          border-radius: 14px;
          box-shadow: 0 12px 30px rgba(0,0,0,0.15);
          text-align: center;
          transition: 0.3s;
        }

        .card:hover { transform: translateY(-6px); box-shadow: 0 16px 40px rgba(0,0,0,0.2); }

        .title { font-size: 18px; font-weight: 600; margin-bottom: 25px; }

        .btn {
          width: 100%;
          padding: 14px;
          font-size: 15px;
          font-weight: bold;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          transition: 0.3s;
        }

        .mapping-btn { background: #3578e5; color: #fff; }
        .mapping-btn:hover { background: #2851a3; }

        .analysis-btn { background: #28a745; color: #fff; }
        .analysis-btn:hover { background: #1e7e34; }
      `}</style>

      <div className="header">
        <h2>AUTOMATED OUTCOME BASED EXAMINATION SYSTEM</h2>
        <button className="logout-btn" onClick={handleLogout}>Logout</button>
      </div>

      <div className="container">

        {/* Question Paper Mapping Box */}
        <div className="card">
          <div className="title">Question Paper Mapping</div>
          <button className="btn mapping-btn" onClick={() => navigate("/form")}>
            Mapping
          </button>
        </div>

        {/* Result Analysis Box */}
        <div className="card">
          <div className="title">Result Analysis</div>
          <button className="btn analysis-btn" onClick={() => navigate("/dashboard")}>
            Dashboard
          </button>
        </div>

      </div>
    </>
  );
}
