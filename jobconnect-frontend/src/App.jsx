import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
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
import JobDetails from './pages/student/JobDetails';
import Profile from './pages/Profile';
import Messages from './pages/Messages';

// Employer pages
import EmployerDashboard from './pages/employer/Dashboard';
import PostJob from './pages/employer/PostJob';
import Applicants from './pages/employer/Applicants';

// Mentor pages
import MentorDashboard from './pages/mentor/Dashboard';

// Admin pages
import AdminDashboard from './pages/admin/Dashboard';

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <Router>
          <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="colored"
          />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Student Routes */}
            <Route path="/" element={ <PrivateRoute role="student"><Dashboard/> </PrivateRoute> } />
            <Route path="/cv-builder" element={ <PrivateRoute role="student"><CVBuilder /></PrivateRoute> } />
            <Route path="/skills" element={ <PrivateRoute role="student"><SkillsTracker /></PrivateRoute> } />
            <Route path="/mentors" element={ <PrivateRoute role="student"><Mentors /></PrivateRoute> } />
            <Route path="/jobs" element={ <PrivateRoute role="student"><Jobs/> </PrivateRoute>} />
            <Route path="/jobs/:id" element={ <PrivateRoute role="student"><JobDetails /></PrivateRoute>} />
            
            {/* Employer Routes */}
            <Route path="/employer/dashboard" element={ <PrivateRoute role="employer"><EmployerDashboard /></PrivateRoute> } />
            <Route path="/employer/post-job" element={ <PrivateRoute role="employer"><PostJob /></PrivateRoute> } />
            <Route path="/employer/jobs/:jobId/applicants" element={<PrivateRoute role="employer"><Applicants /></PrivateRoute>} />

            {/* Mentor Routes */}
            <Route path="/mentor/dashboard" element={ <PrivateRoute role="mentor"><MentorDashboard /></PrivateRoute> } />
            
            {/* Admin Routes */}
            <Route path="/admin/dashboard" element={ <PrivateRoute role="admin"><AdminDashboard /></PrivateRoute> } />
            
            {/* Common Routes */}
            <Route path="/profile" element={ <PrivateRoute><Profile /></PrivateRoute> } />
            <Route path="/messages" element={ <PrivateRoute><Messages /></PrivateRoute> } />
            
            <Route path="*" element={<Navigate to="/login" />} />
            
          </Routes>
        </Router>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;