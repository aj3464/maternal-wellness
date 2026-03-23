import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ui/ProtectedRoute';
import Layout from './components/Layout';

import Login        from './pages/Login';
import Register     from './pages/Register';
import Dashboard    from './pages/Dashboard';
import Profile      from './pages/Profile';
import WeightPage   from './pages/Weight';
import Journal      from './pages/Journal';
import AICompanion  from './pages/AICompanion';
import Nutrition    from './pages/Nutrition';
import Appointments from './pages/Appointments';
import Guidance     from './pages/Guidance';

import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <Layout>
                  <Routes>
                    <Route path="/dashboard"    element={<Dashboard />} />
                    <Route path="/profile"      element={<Profile />} />
                    <Route path="/journal"      element={<Journal />} />
                    <Route path="/weight"       element={<WeightPage />} />
                    <Route path="/nutrition"    element={<Nutrition />} />
                    <Route path="/companion"    element={<AICompanion />} />
                    <Route path="/appointments" element={<Appointments />} />
                    <Route path="/guidance"     element={<Guidance />} />
                    <Route path="*"             element={<Navigate to="/dashboard" replace />} />
                  </Routes>
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
