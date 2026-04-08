import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import API from "../services/api";
import mammoth from "mammoth";

export default function MidPaperMapping(){

const navigate = useNavigate();
const location = useLocation();
const state = location.state;

const tableName = state?.tableName;

const [questions,setQuestions] = useState([]);
const [co,setCo] = useState([]);
const [bl,setBl] = useState([]);
const [marks,setMarks] = useState([]);
const [loading,setLoading] = useState(false);

/* =========================
   PROCESS TEXT
========================= */

const processText = (text)=>{

const lines = text.split("\n");

let q=[];
let coArr=[];
let blArr=[];
let mArr=[];

let mainQ="";
let subQ="";

let tempCO="";
let tempBL="";
let tempMarks="";

for(let line of lines){

line=line.trim();

const mainMatch = line.match(/^(\d+)$/);

if(mainMatch){
mainQ = mainMatch[1];
subQ="";
}

const subMatch = line.match(/^([a-z])\)/i);

if(subMatch){
subQ = subMatch[1];
}

let currentQuestion = subQ
? `${mainQ}${subQ}`
: mainQ;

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

/* =========================
   FILE UPLOAD
========================= */

const handleUpload = async (e)=>{

const file = e.target.files[0];
if(!file) return;

setLoading(true);

try{

if(file.name.endsWith(".docx")){

const buffer = await file.arrayBuffer();

const result = await mammoth.extractRawText({arrayBuffer:buffer});

processText(result.value);

}
else{
alert("Upload DOCX file only");
}

}
catch(err){

console.error(err);
alert("Error reading file");

}

setLoading(false);

};

/* =========================
   SAVE MAPPING
========================= */

const saveMapping = async ()=>{

if(questions.length===0){
alert("No questions detected");
return;
}

const mapping={};

questions.forEach((q,i)=>{

mapping[q] = `${co[i]},${bl[i]},${marks[i]}`;

});

try{

await API.post("/api/form/save-mid-mapping",{

tableName,
questions,
mapping

});

alert("MID Mapping Saved Successfully");

navigate("/faculty-map", {
  state: { tableName, refresh: true }
});

}
catch(err){

console.error(err);
alert("Error saving mapping");

}

};

/* =========================
   UI
========================= */

return(

<div className="container">

<h2>MID Question Paper Mapping</h2>

<input
type="file"
accept=".docx"
onChange={handleUpload}
/>

{loading && <p>Reading document...</p>}

{questions.length>0 &&(

<table>

<thead>
<tr>
<th>Question</th>
<th>CO</th>
<th>Level</th>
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

)}

{questions.length>0 &&(

<button onClick={saveMapping}>
Save Mapping
</button>

)}

<style>{`

.container{
width:900px;
margin:40px auto;
background:white;
padding:30px;
border-radius:10px;
box-shadow:0 0 10px rgba(0,0,0,0.2);
}

table{
width:100%;
border-collapse:collapse;
margin-top:20px;
}

th,td{
border:1px solid #ccc;
padding:8px;
text-align:center;
}

th{
background:#3578e5;
color:white;
}

button{
margin-top:20px;
padding:10px 20px;
background:#3578e5;
color:white;
border:none;
border-radius:5px;
cursor:pointer;
}

`}</style>

</div>

);

}