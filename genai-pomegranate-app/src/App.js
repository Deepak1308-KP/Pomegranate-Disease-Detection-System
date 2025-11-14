import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import DiseaseDetect from './pages/DiseaseDetect';
import UploadHistory from './pages/UploadHistory';
import AdminDashboard from './pages/AdminDashboard';
import Advisory from './pages/Advisory';
import Profile from './pages/Profile';
import { initTheme } from './utils/theme';
import './App.css';

function App() {
  useEffect(() => {
    initTheme();
  }, []);

  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/disease-detect" element={<DiseaseDetect />} />
            <Route 
              path="/history" 
              element={
                <ProtectedRoute>
                  <UploadHistory />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin" 
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/advisory" 
              element={
                <ProtectedRoute>
                  <Advisory />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/profile" 
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              } 
            />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
