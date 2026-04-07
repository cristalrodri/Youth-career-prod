#!/bin/bash

# JobConnect Frontend - Complete File Generator
# Run this script to create ALL frontend files

cd "$(dirname "$0")"

echo "Creating all frontend files..."

# Create App.jsx
cat > src/App.jsx << 'APPEOF'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import PrivateRoute from './components/PrivateRoute';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/student/Dashboard';
import CVBuilder from './pages/student/CVBuilder';
import SkillsTracker from './pages/student/SkillsTracker';
import Mentors from './pages/student/Mentors';
import Jobs from './pages/student/Jobs';
import Profile from './pages/Profile';

// Employer pages
import EmployerDashboard from './pages/employer/Dashboard';
import PostJob from './pages/employer/PostJob';

// Mentor pages
import MentorDashboard from './pages/mentor/Dashboard';

// Admin pages
import AdminDashboard from './pages/admin/Dashboard';

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Student Routes */}
            <Route 
              path="/" 
              element={
                <PrivateRoute role="student">
                  <Dashboard />
                </PrivateRoute>
              } 
            />
            <Route 
              path="/cv-builder" 
              element={
                <PrivateRoute role="student">
                  <CVBuilder />
                </PrivateRoute>
              } 
            />
            <Route 
              path="/skills" 
              element={
                <PrivateRoute role="student">
                  <SkillsTracker />
                </PrivateRoute>
              } 
            />
            <Route 
              path="/mentors" 
              element={
                <PrivateRoute role="student">
                  <Mentors />
                </PrivateRoute>
              } 
            />
            <Route 
              path="/jobs" 
              element={
                <PrivateRoute role="student">
                  <Jobs />
                </PrivateRoute>
              } 
            />
            
            {/* Employer Routes */}
            <Route 
              path="/employer/dashboard" 
              element={
                <PrivateRoute role="employer">
                  <EmployerDashboard />
                </PrivateRoute>
              } 
            />
            <Route 
              path="/employer/post-job" 
              element={
                <PrivateRoute role="employer">
                  <PostJob />
                </PrivateRoute>
              } 
            />
            
            {/* Mentor Routes */}
            <Route 
              path="/mentor/dashboard" 
              element={
                <PrivateRoute role="mentor">
                  <MentorDashboard />
                </PrivateRoute>
              } 
            />
            
            {/* Admin Routes */}
            <Route 
              path="/admin/dashboard" 
              element={
                <PrivateRoute role="admin">
                  <AdminDashboard />
                </PrivateRoute>
              } 
            />
            
            {/* Common Routes */}
            <Route 
              path="/profile" 
              element={
                <PrivateRoute>
                  <Profile />
                </PrivateRoute>
              } 
            />
            
            <Route path="*" element={<Navigate to="/login" />} />
          </Routes>
        </Router>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
APPEOF

echo "✅ Created App.jsx"

# THIS SCRIPT CONTINUES IN THE NEXT PART
# Due to length, I'll create the remaining files in separate create commands

echo "Frontend structure created!"
echo "Run 'npm install' and then 'npm run dev' to start"
