import React, { useState } from "react";
import API from "../services/api";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";

/* =====================================================
   Helper: calculate direct attainment by regulation
   Extracted from JSX so it is testable and readable.
===================================================== */
function calculateDirectAttainment(internalAttainment, externalAttainment, regulation) {
  if (regulation === "R24") {
    return ((0.4 * internalAttainment) + (0.6 * externalAttainment)) * 0.8;
  }
  if (regulation === "R20") {
    return (0.3 * internalAttainment) + (0.7 * externalAttainment) * 0.8;
  }
  return 0;
}

/* =====================================================
   Subject data (moved outside component to avoid
   re-creation on every render)
===================================================== */
const subjectsData = {
  R20: {
    CSE: {
      "1": ["Mathematics I","Physics","Programming","English","Environmental Science"],
      "2": ["Mathematics II","Chemistry","Graphics","Basic Electrical","Value Education"],
      "3": ["Data Structures","Digital Electronics","Discrete Mathematics","Economics","Mathematics III"],
      "4": ["OOP","Operating Systems","Microprocessors","Probability & Statistics","Elective I"],
      "5": ["DBMS","Computer Networks","Software Engineering","Automata Theory","Elective II"],
      "6": ["Machine Learning","Compiler Design","Web Technologies","Elective III","Open Elective"],
      "7": ["Distributed Systems","Mobile Computing","Cloud Computing","Elective IV"],
      "8": ["Project Work","Internship","Seminar"]
    },
    IT: {
      "1": ["Mathematics I","Physics","Programming","English","Environmental Science"],
      "2": ["Mathematics II","Chemistry","Graphics","Basic Electrical","Value Education"],
      "3": ["Data Structures","Web Programming","Discrete Mathematics","Digital Logic","Economics"],
      "4": ["OOP","Operating Systems","Software Engineering","Microprocessors","Elective I"],
      "5": ["DBMS","Computer Networks","Information Security","Automata","Elective II"],
      "6": ["Machine Learning","Cloud Computing","Web Tech","Elective III","Open Elective"],
      "7": ["Big Data","Mobile Computing","Cloud","Elective IV"],
      "8": ["Project","Internship","Seminar"]
    },
    ECE: {
      "1": ["Mathematics I","Physics","Basic Electronics","English","Environmental Science"],
      "2": ["Mathematics II","Chemistry","Graphics","Electrical","Value Education"],
      "3": ["Signals & Systems","Analog Electronics","Network Theory","Electromagnetics","Economics"],
      "4": ["Digital Electronics","Communication Systems","Microprocessors","Control Systems","Elective I"],
      "5": ["VLSI","DSP","Embedded Systems","Linear IC","Elective II"],
      "6": ["Wireless Communication","Digital Communication","Elective III","Open Elective"],
      "7": ["Optical Communication","Radar Systems","Elective IV"],
      "8": ["Project","Internship","Seminar"]
    },
    EEE: {
      "1": ["Mathematics I","Physics","Basic Electrical","English","Environmental Science"],
      "2": ["Mathematics II","Chemistry","Graphics","Electronics","Value Education"],
      "3": ["Circuit Theory","Electrical Machines I","EMF","Networks","Economics"],
      "4": ["Electrical Machines II","Power Systems","Control Systems","Measurements","Elective I"],
      "5": ["Power Electronics","Protection","Utilization","Power Systems II","Elective II"],
      "6": ["Digital Control Systems","HVDC","Elective III","Open Elective"],
      "7": ["Smart Grid","High Voltage","Elective IV"],
      "8": ["Project","Internship","Seminar"]
    },
    "CSE-AIML": {
      "1": ["Mathematics I","Programming","Physics","English","Environmental Science"],
      "2": ["Mathematics II","Statistics","Chemistry","Graphics","Value Education"],
      "3": ["Data Structures","Python","Discrete Mathematics","AI Basics","Economics"],
      "4": ["Machine Learning","Deep Learning","OOP","OS","Elective I"],
      "5": ["NLP","Computer Vision","DBMS","Networks","Elective II"],
      "6": ["Reinforcement Learning","Cloud AI","Elective III","Open Elective"],
      "7": ["Advanced AI","Edge AI","Elective IV"],
      "8": ["Project","Internship","Seminar"]
    },
    "CSE-DS": {
      "1": ["Mathematics I","Programming","Physics","English","Environmental Science"],
      "2": ["Mathematics II","Statistics","Chemistry","Graphics","Value Education"],
      "3": ["Data Structures","Probability","Discrete Mathematics","Data Analysis","Economics"],
      "4": ["Data Mining","Big Data","OOP","OS","Elective I"],
      "5": ["Machine Learning","DBMS","Visualization","Networks","Elective II"],
      "6": ["AI","Cloud Data","Elective III","Open Elective"],
      "7": ["Advanced Analytics","Deep Data","Elective IV"],
      "8": ["Project","Internship","Seminar"]
    },
    "CSE-CS": {
      "1": ["Mathematics I","Programming","Physics","English","Environmental Science"],
      "2": ["Mathematics II","Networks","Chemistry","Graphics","Value Education"],
      "3": ["Cyber Security","Data Structures","Networks","Cryptography","Economics"],
      "4": ["Ethical Hacking","OS","OOP","Security","Elective I"],
      "5": ["Blockchain","Cloud Security","DBMS","Networks","Elective II"],
      "6": ["Digital Forensics","Security AI","Elective III","Open Elective"],
      "7": ["Advanced Security","Cyber Defense","Elective IV"],
      "8": ["Project","Internship","Seminar"]
    },
    MECH: {
      "1": ["Mathematics I","Physics","Engineering Mechanics","English","Environmental Science"],
      "2": ["Mathematics II","Chemistry","Graphics","Materials","Value Education"],
      "3": ["Thermodynamics","Fluid Mechanics","Strength of Materials","Manufacturing","Economics"],
      "4": ["Machine Design","Heat Transfer","Dynamics","Metrology","Elective I"],
      "5": ["IC Engines","Refrigeration","Production","Automation","Elective II"],
      "6": ["Robotics","CAD/CAM","Elective III","Open Elective"],
      "7": ["Advanced Manufacturing","Industrial Engg","Elective IV"],
      "8": ["Project","Internship","Seminar"]
    },
    CIVIL: {
      "1": ["Mathematics I","Physics","Engineering Mechanics","English","Environmental Science"],
      "2": ["Mathematics II","Chemistry","Graphics","Materials","Value Education"],
      "3": ["Structural Analysis","Geotechnical","Fluid Mechanics","Surveying","Economics"],
      "4": ["Transportation","Environmental","Concrete Tech","Hydrology","Elective I"],
      "5": ["Irrigation","Foundation","Urban Planning","Design","Elective II"],
      "6": ["Advanced Structures","GIS","Elective III","Open Elective"],
      "7": ["Smart Cities","Disaster Mgmt","Elective IV"],
      "8": ["Project","Internship","Seminar"]
    }
  },

  R24: {
    CSE: {
      "1": ["Computational Thinking","Mathematics I","Physics","English","Environmental Science"],
      "2": ["Design Thinking","Mathematics II","Chemistry","Graphics","Ethics"],
      "3": ["Advanced Data Structures","AI Fundamentals","Discrete Math","Probability","Economics"],
      "4": ["Cloud Computing","Cyber Security","Operating Systems","DBMS","Elective I"],
      "5": ["Full Stack","DevOps","Data Science","Computer Networks","Elective II"],
      "6": ["Machine Learning","Blockchain","Big Data","Elective III","Open Elective"],
      "7": ["Edge Computing","Distributed AI","Elective IV"],
      "8": ["Project","Internship","Seminar"]
    },
    IT: {
      "1": ["Computer Programming","Mathematics I","Physics","English","Environmental Science"],
      "2": ["Design Thinking","Mathematics II","Chemistry","Graphics","Ethics"],
      "3": ["Web Technologies","Data Analytics","Discrete Math","Probability","Economics"],
      "4": ["Cloud Computing","DevOps","Operating Systems","DBMS","Elective I"],
      "5": ["Cyber Security","Big Data","Networks","Software Engineering","Elective II"],
      "6": ["AI","Machine Learning","Elective III","Open Elective"],
      "7": ["IoT","Advanced Cloud","Elective IV"],
      "8": ["Project","Internship","Seminar"]
    },
    ECE: {
      "1": ["Mathematics I","Physics","Basic Electronics","English","Environmental Science"],
      "2": ["Mathematics II","Chemistry","Graphics","Electrical","Value Education"],
      "3": ["Signals & Systems","Analog Electronics","Network Theory","Electromagnetics","Economics"],
      "4": ["Digital Electronics","Communication Systems","Microprocessors","Control Systems","Elective I"],
      "5": ["VLSI","DSP","Embedded Systems","Linear IC","Elective II"],
      "6": ["Wireless Communication","Digital Communication","Elective III","Open Elective"],
      "7": ["Optical Communication","Radar Systems","Elective IV"],
      "8": ["Project","Internship","Seminar"]
    },
    EEE: {
      "1": ["Mathematics I","Physics","Basic Electrical","English","Environmental Science"],
      "2": ["Mathematics II","Chemistry","Graphics","Electronics","Value Education"],
      "3": ["Circuit Theory","Electrical Machines I","EMF","Networks","Economics"],
      "4": ["Electrical Machines II","Power Systems","Control Systems","Measurements","Elective I"],
      "5": ["Power Electronics","Protection","Utilization","Power Systems II","Elective II"],
      "6": ["Digital Control Systems","HVDC","Elective III","Open Elective"],
      "7": ["Smart Grid","High Voltage","Elective IV"],
      "8": ["Project","Internship","Seminar"]
    },
    "CSE-AIML": {
      "1": ["Mathematics I","Programming","Physics","English","Environmental Science"],
      "2": ["Mathematics II","Statistics","Chemistry","Graphics","Value Education"],
      "3": ["Data Structures","Python","Discrete Mathematics","AI Basics","Economics"],
      "4": ["Machine Learning","Deep Learning","OOP","OS","Elective I"],
      "5": ["NLP","Computer Vision","DBMS","Networks","Elective II"],
      "6": ["Reinforcement Learning","Cloud AI","Elective III","Open Elective"],
      "7": ["Advanced AI","Edge AI","Elective IV"],
      "8": ["Project","Internship","Seminar"]
    },
    "CSE-DS": {
      "1": ["Mathematics I","Programming","Physics","English","Environmental Science"],
      "2": ["Mathematics II","Statistics","Chemistry","Graphics","Value Education"],
      "3": ["Data Structures","Probability","Discrete Mathematics","Data Analysis","Economics"],
      "4": ["Data Mining","Big Data","OOP","OS","Elective I"],
      "5": ["Machine Learning","DBMS","Visualization","Networks","Elective II"],
      "6": ["AI","Cloud Data","Elective III","Open Elective"],
      "7": ["Advanced Analytics","Deep Data","Elective IV"],
      "8": ["Project","Internship","Seminar"]
    },
    "CSE-CS": {
      "1": ["Mathematics I","Programming","Physics","English","Environmental Science"],
      "2": ["Mathematics II","Networks","Chemistry","Graphics","Value Education"],
      "3": ["Cyber Security","Data Structures","Networks","Cryptography","Economics"],
      "4": ["Ethical Hacking","OS","OOP","Security","Elective I"],
      "5": ["Blockchain","Cloud Security","DBMS","Networks","Elective II"],
      "6": ["Digital Forensics","Security AI","Elective III","Open Elective"],
      "7": ["Advanced Security","Cyber Defense","Elective IV"],
      "8": ["Project","Internship","Seminar"]
    },
    MECH: {
      "1": ["Mathematics I","Physics","Engineering Mechanics","English","Environmental Science"],
      "2": ["Mathematics II","Chemistry","Graphics","Materials","Value Education"],
      "3": ["Thermodynamics","Fluid Mechanics","Strength of Materials","Manufacturing","Economics"],
      "4": ["Machine Design","Heat Transfer","Dynamics","Metrology","Elective I"],
      "5": ["IC Engines","Refrigeration","Production","Automation","Elective II"],
      "6": ["Robotics","CAD/CAM","Elective III","Open Elective"],
      "7": ["Advanced Manufacturing","Industrial Engg","Elective IV"],
      "8": ["Project","Internship","Seminar"]
    },
    CIVIL: {
      "1": ["Mathematics I","Physics","Engineering Mechanics","English","Environmental Science"],
      "2": ["Mathematics II","Chemistry","Graphics","Materials","Value Education"],
      "3": ["Structural Analysis","Geotechnical","Fluid Mechanics","Surveying","Economics"],
      "4": ["Transportation","Environmental","Concrete Tech","Hydrology","Elective I"],
      "5": ["Irrigation","Foundation","Urban Planning","Design","Elective II"],
      "6": ["Advanced Structures","GIS","Elective III","Open Elective"],
      "7": ["Smart Cities","Disaster Mgmt","Elective IV"],
      "8": ["Project","Internship","Seminar"]
    }
  }
};

/* =====================================================
   Dashboard component
===================================================== */
export default function Dashboard() {

  const [regulation, setRegulation] = useState("");
  const [year, setYear]             = useState("");
  const [branch, setBranch]         = useState("");
  const [sem, setSem]               = useState("");
  const [course, setCourse]         = useState("");

  const [semesters, setSemesters]   = useState([]);
  const [courses, setCourses]       = useState([]);
  const [result, setResult]         = useState(null);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState("");   // ← replaces generic alert

  /* ================= YEAR → SEM ================= */

  const updateSemester = (y) => {
    setYear(y);
    setSem(""); setCourse(""); setCourses([]); setResult(null); setError("");
    const map = { "1":["1","2"], "2":["3","4"], "3":["5","6"], "4":["7","8"] };
    setSemesters(map[y] || []);
  };

  /* ================= SEM → COURSE ================= */

  const updateCourses = (s) => {
    if (!regulation) { setError("Please select a regulation first"); return; }
    if (!branch)     { setError("Please select a department first"); return; }
    setSem(s);
    setCourse("");
    setError("");
    const list = subjectsData?.[regulation]?.[branch]?.[s] || [];
    setCourses(list);
    setResult(null);
  };

  /* ================= SUBMIT ================= */

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!year || !branch || !sem || !course) {
      setError("Please select all fields before generating.");
      return;
    }

    try {
      setLoading(true);

      const [ext, int] = await Promise.all([
        API.post("/api/result/result", { regulation, year: Number(year), branch, sem: Number(sem), course }),
        API.post("/api/internal/internal", { regulation, year, branch, sem, course })
      ]);

      const sortCO = (arr) =>
        [...arr].sort((a, b) => {
          const numA = parseInt(a.co.replace("CO", ""));
          const numB = parseInt(b.co.replace("CO", ""));
          return numA - numB;
        });

      setResult({
        totalStudents: ext.data.totalStudents,
        coData:        sortCO(ext.data.coData),
        internalCO:    sortCO(int.data.internalCO)
      });

    } catch (err) {
      // Show specific error instead of generic "Error"
      setError(err.response?.data?.message || err.message || "Failed to fetch results. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  /* ================= UI ================= */

  return (
    <div style={{ display:"flex", height:"100vh", overflow:"auto", fontFamily:"Arial" }}>

      {/* SIDEBAR */}
      <div style={{
        width:"260px", background:"#0d1b2a", color:"white",
        height:"100vh", position:"fixed", padding:"25px", left:0, top:0
      }}>
        <h2>Result Analytics</h2>

        <form onSubmit={handleSubmit} style={{ marginTop:"20px" }}>

          <div style={groupStyle}>
            <label style={labelStyle}>Regulation</label>
            <select style={inputStyle} value={regulation} onChange={(e) => {
              setRegulation(e.target.value);
              setBranch(""); setSem(""); setCourse("");
              setCourses([]); setSemesters([]); setResult(null); setError("");
            }}>
              <option value="">Select Regulation</option>
              <option value="R20">R20</option>
              <option value="R24">R24</option>
            </select>
          </div>

          <div style={groupStyle}>
            <label style={labelStyle}>Year</label>
            <select style={inputStyle} value={year} onChange={(e) => updateSemester(e.target.value)}>
              <option value="">Select Year</option>
              <option value="1">1st</option>
              <option value="2">2nd</option>
              <option value="3">3rd</option>
              <option value="4">4th</option>
            </select>
          </div>

          <div style={groupStyle}>
            <label style={labelStyle}>Department</label>
            <select style={inputStyle} value={branch} onChange={(e) => {
              setBranch(e.target.value);
              setSem(""); setCourse(""); setCourses([]); setResult(null); setError("");
            }}>
              <option value="">Select Dept</option>
              <option>CSE</option><option>IT</option><option>ECE</option>
              <option>EEE</option><option>CSE-AIML</option><option>CSE-DS</option>
              <option>CSE-CS</option><option>MECH</option><option>CIVIL</option>
            </select>
          </div>

          <div style={groupStyle}>
            <label style={labelStyle}>Semester</label>
            <select style={inputStyle} value={sem} onChange={(e) => updateCourses(e.target.value)}>
              <option value="">Select Semester</option>
              {semesters.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>

          <div style={groupStyle}>
            <label style={labelStyle}>Course</label>
            <select style={inputStyle} value={course} onChange={(e) => setCourse(e.target.value)}>
              <option value="">Select Course</option>
              {courses.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>

          <button style={btnStyle} disabled={loading}>
            {loading ? "Generating..." : "Generate CO"}
          </button>

          {/* Inline error message — replaces alert("Error") */}
          {error && (
            <div style={{
              marginTop:"12px", color:"#ff6b6b",
              background:"rgba(255,107,107,0.1)", borderRadius:"6px",
              padding:"10px", fontSize:"13px"
            }}>
              ⚠ {error}
            </div>
          )}

        </form>
      </div>

      {/* RIGHT PANEL */}
      <div style={{
        marginLeft:"310px", flex:1, background:"#f4f8f9",
        padding:"30px", overflowY:"auto"
      }}>

        {!result && !error && (
          <p style={{ color:"#666" }}>Select filters and click Generate CO to view results.</p>
        )}

        {result && (
          <>
            <h3>Total Students (Attended): {result.totalStudents}</h3>

            <h2>External CO Attainment</h2>
            <Chart data={result.coData} color="#34495e" />

            <h2>Internal CO Attainment</h2>
            <Chart data={result.internalCO} color="#e67e22" />

            <h3>Internal Attainment</h3>
            <ul>
              {result.internalCO.map((co, i) => (
                <li key={i}>{co.co} → {co.attainment}</li>
              ))}
            </ul>

            <h3>External Attainment</h3>
            <ul>
              {result.coData.map((co, i) => (
                <li key={i}>{co.co} → {co.attainment}</li>
              ))}
            </ul>

            <h3>Direct Attainment</h3>
            <ul>
              {result.internalCO.map((intCo, i) => {
                const extCo   = result.coData[i];
                const direct  = calculateDirectAttainment(
                  intCo?.attainment || 0,
                  extCo?.attainment || 0,
                  regulation
                );
                return (
                  <li key={i}>{intCo.co} → {direct.toFixed(2)}</li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

/* ================= STYLES ================= */

const inputStyle = {
  width:"100%", padding:"10px", borderRadius:"6px", border:"none", fontSize:"14px"
};

const groupStyle = { marginBottom:"18px" };

const labelStyle = { display:"block", marginBottom:"6px", fontWeight:"500" };

const btnStyle = {
  width:"100%", padding:"12px", background:"#1b9aaa", color:"white",
  border:"none", borderRadius:"6px", cursor:"pointer", marginTop:"10px",
  opacity:1, transition:"opacity 0.2s"
};

/* ================= CHART ================= */

function Chart({ data, color }) {
  return (
    <div style={{
      width:"100%", maxWidth:"900px", height:"350px", margin:"20px auto",
      background:"white", padding:"15px", borderRadius:"10px",
      boxShadow:"0 0 10px rgba(0,0,0,0.1)"
    }}>
      <ResponsiveContainer>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="4 4" />
          <XAxis dataKey="co" />
          <YAxis domain={[0, 100]} />
          <Tooltip />
          <Bar dataKey="percentage" fill={color} barSize={80} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
