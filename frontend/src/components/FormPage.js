import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

function FormPage() {

  const navigate = useNavigate();

  /* ================= ACCESS CHECK ================= */

  useEffect(() => {

    const role = localStorage.getItem("role");

    if (role !== "admin" && role !== "faculty") {
      alert("Access denied!");
      navigate("/");
    }

  }, [navigate]);

  /* ================= UPDATED SUBJECT DATA ================= */

  const subjectsData = {
  /* ================= R20 ================= */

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

  /* ================= R24 ================= */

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

  /* ================= STATES ================= */

  const [regulation,setRegulation] = useState("");
  const [year,setYear] = useState("");
  const [dept,setDept] = useState("");
  const [sem,setSem] = useState("");
  const [course,setCourse] = useState("");

  const [semesters,setSemesters] = useState([]);
  const [courses,setCourses] = useState([]);

  /* ================= UPDATE SEMESTER ================= */

  const updateSemester = (selectedYear) => {

    setYear(selectedYear);
    setSem("");
    setCourse("");
    setCourses([]);

    if(selectedYear==="1") setSemesters(["1","2"]);
    else if(selectedYear==="2") setSemesters(["3","4"]);
    else if(selectedYear==="3") setSemesters(["5","6"]);
    else if(selectedYear==="4") setSemesters(["7","8"]);
    else setSemesters([]);

  };

  /* ================= UPDATED COURSES LOGIC ================= */

  const updateCourses = (selectedSem) => {

    if (!regulation) {
      alert("Select regulation first");
      return;
    }

    if (!dept) {
      alert("Select department first");
      return;
    }

    setSem(selectedSem);
    setCourse("");

    const list =
      subjectsData?.[regulation]?.[dept]?.[selectedSem] || [];

    setCourses(list);

  };

  /* ================= FORM SUBMIT ================= */

  const handleSubmit = async (e) => {

    e.preventDefault();

    if(!regulation || !year || !dept || !sem || !course){

      alert("Select all fields!");
      return;

    }

    try{

      const role = localStorage.getItem("role");

      const apiUrl =
        role === "faculty"
          ? "/api/form/internal-form-submit"
          : "/api/form/form-submit";

      const res = await API.post(apiUrl,{
        regulation,
        year,
        sem,
        dept,
        course
      });

      alert(res.data.message);

      if(res.data.message.includes("already exists")){
        return;
      }

      localStorage.setItem("course",course);
      localStorage.setItem("dept",dept);
      localStorage.setItem("currentTableName",res.data.tableName);

      if(role==="admin"){
        navigate("/mapbutton",{ state: res.data });
      }

      if(role==="faculty"){
        navigate("/faculty-map",{ state:{ tableName:res.data.tableName } });
      }

    }
    catch(err){
      alert(err.response?.data?.message || "Error creating table");
    }

  };

  /* ================= LOGOUT ================= */

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (

  <>
  <style>{`
  .form-container{width:320px;margin:80px auto;padding:20px;border:2px solid #333;border-radius:8px;background:#f9f9f9;}
  .form-title{text-align:center;font-size:20px;margin-bottom:25px;}
  .form-group{margin-bottom:15px;}
  label{display:block;font-weight:bold;margin-bottom:6px;}
  select{width:100%;padding:6px;border-radius:4px;border:1px solid #ccc;}
  .submit-btn{width:100%;padding:8px;background:#3578e5;color:#fff;font-weight:bold;border:none;border-radius:4px;cursor:pointer;}
  .submit-btn:hover{background:#264d99;}
  .logout{text-align:center;margin-top:10px;color:#3578e5;cursor:pointer;}
  `}</style>

  <div className="form-container">

  <div className="form-title">Examination Automation</div>

  <form onSubmit={handleSubmit}>

  <div className="form-group">
  <label>Regulation</label>
  <select value={regulation} onChange={(e)=>{
    setRegulation(e.target.value);
    setDept(""); setSem(""); setCourse("");
    setCourses([]); setSemesters([]);
  }}>
  <option value="">Select Regulation</option>
  <option value="R20">R20</option>
  <option value="R24">R24</option>
  </select>
  </div>

  <div className="form-group">
  <label>Year</label>
  <select value={year} onChange={(e)=>updateSemester(e.target.value)}>
  <option value="">Select Year</option>
  <option value="1">1st</option>
  <option value="2">2nd</option>
  <option value="3">3rd</option>
  <option value="4">4th</option>
  </select>
  </div>

  <div className="form-group">
  <label>Department</label>
  <select value={dept} onChange={(e)=>{
    setDept(e.target.value);
    setSem(""); setCourse(""); setCourses([]);
  }}>
  <option value="">Select Dept</option>
  <option value="CSE">CSE</option>
  <option value="IT">IT</option>
  <option value="ECE">ECE</option>
  <option value="EEE">EEE</option>
  <option value="CSE-AIML">CSE-AIML</option>
  <option value="CSE-DS">CSE-DS</option>
  <option value="CSE-CS">CSE-CS</option>
  <option value="MECH">MECH</option>
  <option value="CIVIL">CIVIL</option>
  </select>
  </div>

  <div className="form-group">
  <label>Semester</label>
  <select value={sem} onChange={(e)=>updateCourses(e.target.value)}>
  <option value="">Select Semester</option>
  {semesters.map(s=>(<option key={s}>{s}</option>))}
  </select>
  </div>

  <div className="form-group">
  <label>Course</label>
  <select value={course} onChange={(e)=>setCourse(e.target.value)}>
  <option value="">Select Course</option>
  {courses.map(c=>(<option key={c}>{c}</option>))}
  </select>
  </div>

  <button className="submit-btn">Submit</button>

  </form>

  <span className="logout" onClick={handleLogout}>Logout</span>

  </div>
  </>
  );
}

export default FormPage;