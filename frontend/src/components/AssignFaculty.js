import React, { useState, useEffect, useMemo } from "react";
import API from "../services/api";

export default function AssignFaculty() {
  // ---------------- STATES (ALWAYS FIRST) ----------------
  const [faculty, setFaculty] = useState("");
  const [password, setPassword] = useState("");
  const [groupIndex, setGroupIndex] = useState(0);
  const [assignedGroups, setAssignedGroups] = useState([]);
  const [loading, setLoading] = useState(false);

  // ---------------- DATA FROM localStorage ----------------
  const course = localStorage.getItem("course");
  const tableName = localStorage.getItem("currentTableName");


  const groups = useMemo(() => {
    const data = localStorage.getItem("groupsData");
    return data ? JSON.parse(data) : [];
  }, []);

  // ---------------- EFFECT (AUTO SELECT NEXT GROUP) ----------------
  useEffect(() => {
    if (!groups.length) return;

    const nextIndex = groups.findIndex(
      (_, idx) => !assignedGroups.includes(idx)
    );

    if (nextIndex !== -1) {
      setGroupIndex(nextIndex);
    }
  }, [assignedGroups, groups]);

  // 🔥 ✅ NEW EFFECT (AUTO REDIRECT WHEN DONE)
  useEffect(() => {
    if (groups.length > 0 && assignedGroups.length === groups.length) {
      alert("All groups assigned successfully");
      window.location.href = "/form"; // ✅ Redirect to FormPage
    }
  }, [assignedGroups, groups]);

  // ---------------- SAFETY CHECK (AFTER HOOKS) ----------------
  if (!course || groups.length === 0) {
    return (
      <div style={{ marginTop: "100px", textAlign: "center", color: "red" }}>
        <h2>Invalid Access</h2>
        <p>Please start from the Divide page.</p>
      </div>
    );
  }

  // ---------------- HANDLER ----------------
  const handleAssign = async (e) => {
    e.preventDefault();
    if (loading) return;

    if (!faculty || !password) {
      alert("Please enter faculty name and password");
      return;
    }

    try {
      setLoading(true);

      const encodedNumbers = groups[groupIndex]; // ✅ JSON ARRAY

      await API.post("/api/assignfaculty", {
        faculty,
        password,
        course,
        groupIndex,
        encodedNumbers,
        tableName
      });

      alert("Evaluator assigned successfully");

      setAssignedGroups(prev => [...prev, groupIndex]);
      setFaculty("");
      setPassword("");

    } catch (err) {
      alert(err.response?.data?.message || "Assignment failed");
    } finally {
      setLoading(false);
    }
  };

  // ---------------- UI ----------------
  return (
    <div
      style={{
        maxWidth: "420px",
        margin: "50px auto",
        padding: "25px",
        border: "1px solid #ccc",
        borderRadius: "8px",
        background: "#fff"
      }}
    >
      <h2 style={{ textAlign: "center" }}>Assign Evaluator</h2>
      <p><b>Course:</b> {course}</p>

      <form onSubmit={handleAssign}>
        <input
          type="text"
          placeholder="Bundle Number"
          value={faculty}
          onChange={(e) => setFaculty(e.target.value)}
          required
          style={{ width: "100%", marginBottom: "10px", padding: "8px" }}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{ width: "100%", marginBottom: "10px", padding: "8px" }}
        />

        <select
          value={groupIndex}
          onChange={(e) => setGroupIndex(Number(e.target.value))}
          style={{ width: "100%", marginBottom: "10px", padding: "8px" }}
        >
          {groups.map((_, idx) =>
            !assignedGroups.includes(idx) ? (
              <option key={idx} value={idx}>
                Group {idx + 1}
              </option>
            ) : null
          )}
        </select>

        <button
          type="submit"
          disabled={loading}
          style={{
            width: "100%",
            padding: "10px",
            background: "#3578e5",
            color: "#fff",
            border: "none",
            borderRadius: "5px",
            cursor: loading ? "not-allowed" : "pointer"
          }}
        >
          {loading ? "Assigning..." : "Assign Evaluator"}
        </button>
      </form>
    </div>
  );
}