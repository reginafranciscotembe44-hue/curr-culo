/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import ProfilePage from './pages/ProfilePage';
import ProfileEditor from './pages/ProfileEditor';
import SetupProfile from './pages/SetupProfile';

function AppRoutes() {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#050505]">
        <div className="w-12 h-12 border-4 border-t-orange-500 border-white/10 rounded-full animate-spin"></div>
        <p className="absolute mt-24 text-white/40 font-bold uppercase tracking-widest text-xs">Carregando...</p>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={user ? (profile ? <Navigate to="/dashboard" /> : <SetupProfile />) : <LandingPage />} />
      <Route path="/dashboard" element={user ? (profile ? <Dashboard /> : <Navigate to="/" />) : <Navigate to="/" />} />
      <Route path="/editor" element={user ? (profile ? <ProfileEditor /> : <Navigate to="/" />) : <Navigate to="/" />} />
      <Route path="/:username" element={<ProfilePage />} />
    </Routes>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}
