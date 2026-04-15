import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { SessionProvider } from './context/SessionContext';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import DashboardLayout from './layouts/DashboardLayout';
import Upload from './pages/Upload';
import Detection from './pages/Detection';
import Trajectory from './pages/Trajectory';
import Authenticity from './pages/Authenticity';
import Report from './pages/Report';

export default function App() {
  return (
    <BrowserRouter>
      <SessionProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<Navigate to="upload" replace />} />
            <Route path="upload" element={<Upload />} />
            <Route path="detection" element={<Detection />} />
            <Route path="trajectory" element={<Trajectory />} />
            <Route path="authenticity" element={<Authenticity />} />
            <Route path="report" element={<Report />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </SessionProvider>
    </BrowserRouter>
  );
}
