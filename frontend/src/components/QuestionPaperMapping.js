import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import API from "../services/api";
import mammoth from "mammoth";

export default function QuestionPaperMapping() {

  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state;

  const tableName = state?.tableName;
  const regulation = state?.regulation;

  const [questions,setQuestions] = useState([]);
  const [co,setCo] = useState([]);
  const [bl,setBl] = useState([]);
  const [marks,setMarks] = useState([]);
  const [loading,setLoading] = useState(false);

  if (!state || !state.tableName) {
    return (
      <div className="invalid-container">
        <h2>Invalid Access</h2>
        <p>Please start from the Form Page.</p>
      </div>
    );
  }

  /* ===============================
     PROCESS TEXT
  =============================== */

  const processText = (text) => {

    const lines = text.split("\n");

    let q=[];
    let coArr=[];
    let blArr=[];
    let mArr=[];

    let mainQ="";
    let subQ="";
    let currentQuestion="";
    let tempCO="";
    let tempBL="";
    let tempMarks="";

    for(let i=0;i<lines.length;i++){

      const line = lines[i].trim();

      const mainMatch = line.match(/^(\d+)$/);
      if(mainMatch){
        mainQ = mainMatch[1];
        subQ="";
      }

      const subMatch = line.match(/^([a-z])\)/i);
      if(subMatch){
        subQ = subMatch[1];
      }

      if(mainQ && subQ){
        currentQuestion = `${mainQ}(${subQ})`;
      }

      if(mainQ && !subQ){
        currentQuestion = mainQ;
      }

      const coMatch = line.match(/CO\s*(\d)/i);
      if(coMatch){
        tempCO = "CO"+coMatch[1];
      }

      const blMatch = line.match(/L\s*(\d)/i);
      if(blMatch){
        tempBL = "L"+blMatch[1];
      }

      const markMatch = line.match(/^(\d+)\s*M/i);
      if(markMatch){
        tempMarks = markMatch[1];
      }

      if(currentQuestion && tempCO && tempBL && tempMarks){

        q.push(currentQuestion);
        coArr.push(tempCO);
        blArr.push(tempBL);
        mArr.push(tempMarks);

        tempCO="";
        tempBL="";
        tempMarks="";
      }

    }

    setQuestions(q);
    setCo(coArr);
    setBl(blArr);
    setMarks(mArr);
  };

  /* ===============================
     FILE UPLOAD (DOCX ONLY)
  =============================== */

  const handleUpload = async (e) => {

    const file = e.target.files[0];
    if(!file) return;

    setLoading(true);

    try{

      if(
        file.type ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      ){

        const arrayBuffer = await file.arrayBuffer();

        const result = await mammoth.extractRawText({
          arrayBuffer
        });

        const text = result.value;

        processText(text);
      }

      else{
        alert("Only DOCX files are supported");
      }

    }catch(err){
      console.error(err);
      alert("Error reading file");
    }

    setLoading(false);
  };

  /* ===============================
     SAVE MAPPING
  =============================== */

  const save = async () => {

    const mapping = {};

    questions.forEach((q,i)=>{
      mapping[q] = `${co[i]},${bl[i]},${marks[i]}`;
    });

    try{

      await API.post("/api/form/save-mapping",{
        tableName,
        mapping,
        questions
      });

      alert("Mapping saved successfully");

      navigate("/registers",{
        state:{
          year:state.year,
          sem:state.sem,
          dept:state.dept,
          regNos:state.regNos,
          tableName:state.tableName
        }
      });

    }catch(err){
      alert("Error saving mapping");
    }

  };

  return(

  <div className="mapping-container">

  <h2 className="title">Question Paper Mapping</h2>

  <div className="regulation-info">
  {regulation && (
  <h3>Upload {regulation} Regulation Question Paper</h3>
  )}
  </div>

  <div className="upload-box">
  <input
  type="file"
  accept=".docx"
  onChange={handleUpload}
  />
  </div>

  {loading && <p className="loading">Reading question paper...</p>}

  {questions.length>0 &&(

  <div className="table-container">

  <h3>Detected Mapping</h3>

  <table className="mapping-table">

  <thead>
  <tr>
  <th>Question</th>
  <th>CO</th>
  <th>BL</th>
  <th>Marks</th>
  </tr>
  </thead>

  <tbody>

  {questions.map((q,i)=>(
  <tr key={i}>
  <td>{q}</td>
  <td>{co[i]}</td>
  <td>{bl[i]}</td>
  <td>{marks[i]}</td>
  </tr>
  ))}

  </tbody>

  </table>

  </div>

  )}

  {questions.length>0 &&(
  <button className="save-btn" onClick={save}>
  Confirm Mapping
  </button>
  )}

  <style>{`

  body{
    background:#f2f4f8;
    font-family:Arial;
  }

  .mapping-container{
    width:900px;
    margin:40px auto;
    background:white;
    padding:30px;
    border-radius:10px;
    box-shadow:0 0 10px rgba(0,0,0,0.2);
  }

  .title{
    text-align:center;
    margin-bottom:15px;
  }

  .regulation-info{
    text-align:center;
    margin-bottom:20px;
  }

  .upload-box{
    text-align:center;
    margin-bottom:20px;
  }

  input[type="file"]{
    padding:8px;
    border:1px solid #ccc;
    border-radius:6px;
  }

  .loading{
    text-align:center;
    color:#3578e5;
    font-weight:bold;
  }

  .table-container{
    max-height:450px;
    overflow-y:auto;
    margin-top:20px;
  }

  .mapping-table{
    width:100%;
    border-collapse:collapse;
  }

  .mapping-table th{
    background:#3578e5;
    color:white;
    padding:10px;
    position:sticky;
    top:0;
  }

  .mapping-table td{
    padding:8px;
    border:1px solid #ccc;
    text-align:center;
  }

  .mapping-table tr:nth-child(even){
    background:#f2f2f2;
  }

  .save-btn{
    display:block;
    margin:20px auto;
    padding:10px 25px;
    background:#3578e5;
    color:white;
    border:none;
    border-radius:6px;
    cursor:pointer;
  }

  .save-btn:hover{
    background:#264d99;
  }

  .invalid-container{
    text-align:center;
    margin-top:100px;
    color:red;
  }

  `}</style>

  </div>

  );

}