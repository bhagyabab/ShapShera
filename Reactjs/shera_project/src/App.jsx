import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Home Pages
import Landing from './Home/Landing';
import Login from './Home/Login';
import Signup from './Home/Signup';

// Admin Pages
import AdminLayout from './Admin/AdminLayout';
import AdminDashboard from './Admin/AdminDashboard';
import UserManagement from './Admin/UserManagement';
import ContentManagement from './Admin/ContentManagement';
import SystemMonitoring from './Admin/SystemMonitoring';
import ReportOversight from './Admin/ReportOversight';

// Researcher Pages
import ResearcherLayout from './Researcher/ResearcherLayout';
import ResearcherDashboard from './Researcher/ResearcherDashboard';
import AdvancedPrediction from './Researcher/AdvancedPrediction';
import SHAPExplorer from './Researcher/SHAPExplorer';
import DatasetsModels from './Researcher/DatasetsModels';
import ReportGeneration from './Researcher/ReportGeneration';

//Student Pages
import StudentDashboard from './Student/StudentDashboard';
import BasicPrediction from './Student/BasicPrediction';
import SHAPViewer from './Student/SHAPViewer';
import HistoryReports from './Student/HistoryReports';
import StudentLayout from './Student/StudentLayout';


function App() {
  return (
    <Router>
      <Routes>
        {/* ============= PUBLIC ROUTES ============= */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* ============= ADMIN ROUTES ============= */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="content" element={<ContentManagement />} />
          <Route path="monitoring" element={<SystemMonitoring />} />
          <Route path="reports" element={<ReportOversight />} />
        </Route>

        {/* ============= RESEARCHER ROUTES ============= */}
        <Route path="/researcher" element={<ResearcherLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<ResearcherDashboard />} /> 
          <Route path="predict" element={<AdvancedPrediction />} />
          <Route path="shap-explorer" element={<SHAPExplorer />} />
          <Route path="datasets-models" element={<DatasetsModels />}/>
          <Route path="reports"element={<ReportGeneration/>}/>
        </Route>

        {/* ============= STUDENT ROUTES ============= */}
        <Route path="/student" element={<StudentLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<StudentDashboard />} /> 
          <Route path="predict" element={<BasicPrediction />} />
          <Route path="shap" element={<SHAPViewer />} />
          <Route path="history" element={<HistoryReports />}/>
        </Route>

        {/* ============= 404 REDIRECT ============= */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;