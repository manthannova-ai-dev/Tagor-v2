import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './styles/global.css';

import Login from './pages/Login';
import StudentDashboard from './pages/Student/Dashboard';
import TeacherDashboard from './pages/Teacher/Dashboard';
import AdminDashboard from './pages/Admin/Dashboard';

// Placeholder Pages (will implement next)
// const Login = () => <div className="glass-panel p-10 m-10"><h1>Login Portal</h1></div>;
// const StudentDashboard = () => <div className="glass-panel p-10 m-10"><h1>Student Dashboard</h1></div>;
// const TeacherDashboard = () => <div className="glass-panel p-10 m-10"><h1>Teacher Dashboard</h1></div>;
// const AdminDashboard = () => <div className="glass-panel p-10 m-10"><h1>Admin Dashboard</h1></div>;
const NotFound = () => <div className="text-center p-20"><h1>404 - Page Not Found</h1></div>;

import ErrorBoundary from './components/ErrorBoundary';

import Register from './pages/Register';

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <div className="app-container">
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route path="/student/*" element={<StudentDashboard />} />
            <Route path="/teacher/*" element={<TeacherDashboard />} />
            <Route path="/admin/*" element={<AdminDashboard />} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
