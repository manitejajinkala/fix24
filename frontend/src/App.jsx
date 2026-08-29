import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { IssueProvider } from './context/IssueContext';
import { Navbar } from './components/Navbar';
import { CivicBotModal } from './components/CivicBotModal';
import { CommunityFeed } from './pages/Citizen/CommunityFeed';
import { ReportIssue } from './pages/Citizen/ReportIssue';
import { MyComplaints } from './pages/Citizen/MyComplaints';
import { CitizenKarma } from './pages/Citizen/CitizenKarma';
import { WorkerDashboard } from './pages/Worker/WorkerDashboard';
import { AdminDashboard } from './pages/Admin/AdminDashboard';
import { AnalyticsHeatmap } from './pages/Admin/AnalyticsHeatmap';
import { ReportsDashboard } from './pages/Admin/ReportsDashboard';

export function App() {
  return (
    <AuthProvider>
      <IssueProvider>
        <Router>
          <div className="min-h-screen flex flex-col bg-slate-100/60 font-sans relative">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<CommunityFeed />} />
                <Route path="/report" element={<ReportIssue />} />
                <Route path="/my-complaints" element={<MyComplaints />} />
                <Route path="/karma" element={<CitizenKarma />} />
                <Route path="/worker" element={<WorkerDashboard />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/heatmap" element={<AnalyticsHeatmap />} />
                <Route path="/admin/reports" element={<ReportsDashboard />} />
              </Routes>
            </main>

            {/* Global Floating AI Civic Assistant */}
            <CivicBotModal />

            <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500">
              <p className="font-semibold text-slate-700">Fix24 — Hyperlocal Civic Action & 24-Hour SLA Redressal Platform</p>
              <p className="text-[11px] text-slate-400 mt-1">Built with React.js, Node.js, Express.js, MongoDB & OpenStreetMap Leaflet</p>
            </footer>
          </div>
        </Router>
      </IssueProvider>
    </AuthProvider>
  );
}

export default App;
