import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./components/Login";
import Buttonpage from "./components/Buttonpage";
import FormPage from "./components/FormPage";
import MapButton from "./components/MapButton";
import QuestionPaperMapping from "./components/QuestionPaperMapping";
import RegisterNumbers from "./components/RegisterNumbers";
import EncodedRegisterNumbers from "./components/EncodedRegisterNumbers";
import Divide from "./components/Divide";
import Groups from "./components/Groups";
import AssignFaculty from "./components/AssignFaculty";
import Bundle from "./components/Bundle";
import MarksEntry from "./components/MarksEntry";
import Dashboard from "./components/Dashboard";
import FacultyMapping from "./components/FacultyMapping";
import AssignmentMap from "./components/AssignmentMap";
import MidPaperMapping from "./components/MidPaperMapping";
import InternalMarksEntry from "./components/InternalMarksEntry";
import FacultyMarks from "./components/FacultyMarks";
import PrivateRoute from "./components/PrivateRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public route */}
        <Route path="/" element={<Login />} />

        {/* Admin-only routes */}
        <Route path="/buttonpage" element={
          <PrivateRoute roles={["admin"]}>
            <Buttonpage />
          </PrivateRoute>
        } />
        <Route path="/form" element={
          <PrivateRoute roles={["admin", "faculty"]}>
            <FormPage />
          </PrivateRoute>
        } />
        <Route path="/mapbutton" element={
          <PrivateRoute roles={["admin"]}>
            <MapButton />
          </PrivateRoute>
        } />
        <Route path="/mapping" element={
          <PrivateRoute roles={["admin"]}>
            <QuestionPaperMapping />
          </PrivateRoute>
        } />
        <Route path="/registers" element={
          <PrivateRoute roles={["admin"]}>
            <RegisterNumbers />
          </PrivateRoute>
        } />
        <Route path="/encoded" element={
          <PrivateRoute roles={["admin"]}>
            <EncodedRegisterNumbers />
          </PrivateRoute>
        } />
        <Route path="/divide" element={
          <PrivateRoute roles={["admin"]}>
            <Divide />
          </PrivateRoute>
        } />
        <Route path="/groups" element={
          <PrivateRoute roles={["admin"]}>
            <Groups />
          </PrivateRoute>
        } />
        <Route path="/assign-faculty" element={
          <PrivateRoute roles={["admin"]}>
            <AssignFaculty />
          </PrivateRoute>
        } />
        <Route path="/marks-entry" element={
          <PrivateRoute roles={["evaluator"]}>
            <MarksEntry />
          </PrivateRoute>
        } />
        <Route path="/dashboard" element={
          <PrivateRoute roles={["admin"]}>
            <Dashboard />
          </PrivateRoute>
        } />
        <Route path="/faculty-map" element={
          <PrivateRoute roles={["faculty"]}>
            <FacultyMapping />
          </PrivateRoute>
        } />
        <Route path="/assignment-map" element={
          <PrivateRoute roles={["faculty"]}>
            <AssignmentMap />
          </PrivateRoute>
        } />
        <Route path="/mid-upload" element={
          <PrivateRoute roles={["faculty"]}>
            <MidPaperMapping />
          </PrivateRoute>
        } />
        <Route path="/internal-marks" element={
          <PrivateRoute roles={["admin", "faculty"]}>
            <InternalMarksEntry />
          </PrivateRoute>
        } />
        <Route path="/facultymarks" element={
          <PrivateRoute roles={["faculty"]}>
            <FacultyMarks />
          </PrivateRoute>
        } />

        {/* Evaluator route */}
        <Route path="/bundle" element={
          <PrivateRoute roles={["evaluator"]}>
            <Bundle />
          </PrivateRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
