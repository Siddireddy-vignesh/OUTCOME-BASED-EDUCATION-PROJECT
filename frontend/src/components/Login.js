import React, { useState } from "react";
import API from "../services/api";
import { useNavigate } from "react-router-dom";

/* =====================================================
   Reusable LoginCard component
   Props: title, color, onSubmit, error
===================================================== */
function LoginCard({ title, color, onSubmit, error }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    await onSubmit(username, password);
    setIsLoading(false);
  };

  return (
    <form
      className="login-card"
      style={{ borderTop: `6px solid ${color}` }}
      onSubmit={handleSubmit}
    >
      <h3>{title}</h3>

      <label>User Name</label>
      <input
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        autoComplete="username"
        disabled={isLoading}
      />

      <label>Password</label>
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoComplete="current-password"
        disabled={isLoading}
      />

      <button
        type="submit"
        style={{ background: color }}
        disabled={isLoading}
      >
        {isLoading ? "Logging in..." : "LOGIN"}
      </button>

      {error && <div className="error">{error}</div>}
    </form>
  );
}

/* =====================================================
   Main Login page
===================================================== */
function Login() {
  const navigate = useNavigate();

  const [adminError, setAdminError]     = useState("");
  const [empError, setEmpError]         = useState("");
  const [facultyError, setFacultyError] = useState("");

  /* ================= ADMIN LOGIN ================= */
  const handleAdminLogin = async (username, password) => {
    if (!username || !password) {
      setAdminError("Please enter Admin username and password");
      return;
    }
    setAdminError("");
    try {
      const res = await API.post("/api/auth/login", { username, password, role: "admin" });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", "admin");
      localStorage.setItem("username", res.data.user.username);
      navigate("/buttonpage");
    } catch (err) {
      setAdminError(err.response?.data?.message || "Admin login failed");
    }
  };

  /* ================= EVALUATOR LOGIN ================= */
  const handleEmployeeLogin = async (username, password) => {
    if (!username || !password) {
      setEmpError("Please enter username and password");
      return;
    }
    setEmpError("");
    try {
      const res = await API.post("/api/auth/evaluator-login", { username, password });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", "evaluator");
      localStorage.setItem("faculty", JSON.stringify(res.data.faculty));
      navigate("/bundle");
    } catch (err) {
      setEmpError(err.response?.data?.message || "Invalid credentials");
    }
  };

  /* ================= FACULTY LOGIN ================= */
  const handleFacultyLogin = async (username, password) => {
    if (!username || !password) {
      setFacultyError("Please enter username and password");
      return;
    }
    setFacultyError("");
    try {
      const res = await API.post("/api/auth/faculty-login", { username, password });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", "faculty");
      localStorage.setItem("faculty", JSON.stringify(res.data.faculty));
      navigate("/form");
    } catch (err) {
      setFacultyError(err.response?.data?.message || "Faculty login failed");
    }
  };

  return (
    <>
      <style>{`
        * { box-sizing: border-box; font-family: Arial, sans-serif; }
        body { margin: 0; }

        .container {
          min-height: 100vh;
          background: #f5f6fa;
          display: flex;
          flex-direction: column;
        }

        .header {
          height: 20vh;
          background: linear-gradient(to right, #1e3c72, #2a5298);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .header h1 { color: white; font-size: 26px; text-align: center; padding: 0 20px; }

        .login-wrapper {
          flex: 1;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 60px;
          padding: 20px;
          flex-wrap: wrap;
        }

        .login-card {
          width: 320px;
          background: white;
          padding: 25px;
          border-radius: 12px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.15);
        }

        .login-card h3 { text-align: center; margin-bottom: 20px; }

        label { font-weight: bold; font-size: 14px; display: block; }

        input {
          width: 100%;
          padding: 10px;
          margin: 8px 0 14px;
          border-radius: 6px;
          border: 1px solid #ccc;
        }

        input:disabled { background: #f5f5f5; cursor: not-allowed; }

        button {
          width: 100%;
          padding: 10px;
          font-weight: bold;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          color: white;
          transition: opacity 0.2s;
        }

        button:disabled { opacity: 0.6; cursor: not-allowed; }

        .error { color: red; text-align: center; margin-top: 10px; font-size: 14px; }
      `}</style>

      <div className="container">
        <div className="header">
          <h1>AUTOMATED OUTCOME BASED EXAMINATION SYSTEM</h1>
        </div>

        <div className="login-wrapper">
          <LoginCard
            title="Admin Login"
            color="#7a1b7e"
            onSubmit={handleAdminLogin}
            error={adminError}
          />
          <LoginCard
            title="Evaluator Login"
            color="#ff6f00"
            onSubmit={handleEmployeeLogin}
            error={empError}
          />
          <LoginCard
            title="Faculty Login"
            color="#2e7d32"
            onSubmit={handleFacultyLogin}
            error={facultyError}
          />
        </div>
      </div>
    </>
  );
}

export default Login;