import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useIssues } from '../context/IssueContext';
import { 
  Shield, 
  MapPin, 
  PlusCircle, 
  ListChecks, 
  Wrench, 
  LayoutDashboard, 
  Flame, 
  Radio, 
  Users, 
  CheckCircle2,
  Clock,
  Trophy,
  FileSpreadsheet,
  Globe
} from 'lucide-react';

const TRANSLATIONS = {
  en: {
    report: 'Report Problem',
    feed: 'Live City Feed',
    myComplaints: 'My Complaints',
    karma: 'Civic Karma',
    workerTasks: 'Assigned Task Queue',
    adminDashboard: 'Command Center',
    heatmap: 'Ward Heatmap',
    reports: 'Performance Reports',
    slaCompliance: 'SLA Compliance',
    escalated: 'Escalated'
  },
  hi: {
    report: 'समस्या दर्ज करें',
    feed: 'लाइव नगर फीड',
    myComplaints: 'मेरी शिकायतें',
    karma: 'नागरिक कर्म',
    workerTasks: 'कार्य सूची',
    adminDashboard: 'कमांड सेंटर',
    heatmap: 'वार्ड हीटमैप',
    reports: 'प्रदर्शन रिपोर्ट',
    slaCompliance: 'SLA अनुपालन',
    escalated: 'अति-गंभीर'
  },
  kn: {
    report: 'ದೂರು ದಾಖಲಿಸಿ',
    feed: 'ನಗರ ಫೀಡ್',
    myComplaints: 'ನನ್ನ ದೂರುಗಳು',
    karma: 'ನಾಗರಿಕ ಕರ್ಮ',
    workerTasks: 'ನಿಯೋಜಿತ ಕೆಲಸಗಳು',
    adminDashboard: 'ಕಮಾಂಡ್ ಸೆಂಟರ್',
    heatmap: 'ವಾರ್ಡ್ ಹೀಟ್‌ಮ್ಯಾಪ್',
    reports: 'ವರದಿಗಳು',
    slaCompliance: 'SLA ಅನುಸರಣೆ',
    escalated: 'ತುರ್ತು'
  }
};

export const Navbar = () => {
  const { user, switchDemoRole } = useAuth();
  const { kpis } = useIssues();
  const location = useLocation();
  const [lang, setLang] = useState('en');

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;
  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
      {/* 1-Click Role Switcher Bar */}
      <div className="bg-slate-900 text-white text-xs px-4 py-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="font-semibold text-slate-300">DEMO ROLE SWITCHER:</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => switchDemoRole('citizen')}
            className={`px-2.5 py-1 rounded text-xs font-semibold transition-all ${
              user?.role === 'citizen'
                ? 'bg-blue-600 text-white shadow'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            👤 Citizen
          </button>

          <button
            onClick={() => switchDemoRole('worker', 'Roads')}
            className={`px-2.5 py-1 rounded text-xs font-semibold transition-all ${
              user?.role === 'worker' && user?.department === 'Roads'
                ? 'bg-amber-600 text-white shadow'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            🛣️ Roads Worker
          </button>

          <button
            onClick={() => switchDemoRole('worker', 'Sanitation')}
            className={`px-2.5 py-1 rounded text-xs font-semibold transition-all ${
              user?.role === 'worker' && user?.department === 'Sanitation'
                ? 'bg-emerald-600 text-white shadow'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            🧹 Sanitation Worker
          </button>

          <button
            onClick={() => switchDemoRole('worker', 'Electricity')}
            className={`px-2.5 py-1 rounded text-xs font-semibold transition-all ${
              user?.role === 'worker' && user?.department === 'Electricity'
                ? 'bg-yellow-600 text-white shadow'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            ⚡ Electric Worker
          </button>

          <button
            onClick={() => switchDemoRole('admin')}
            className={`px-2.5 py-1 rounded text-xs font-semibold transition-all ${
              user?.role === 'admin'
                ? 'bg-purple-600 text-white shadow'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            🏛️ Municipal Admin
          </button>
        </div>

        {/* Language selector & SLA KPI */}
        <div className="flex items-center gap-3 text-slate-300">
          <div className="flex items-center gap-1 bg-slate-800 px-2 py-0.5 rounded-lg border border-slate-700">
            <Globe className="w-3 h-3 text-slate-400" />
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="bg-transparent text-white text-[11px] font-bold focus:outline-none cursor-pointer"
            >
              <option value="en" className="bg-slate-900">EN (English)</option>
              <option value="hi" className="bg-slate-900">HI (हिंदी)</option>
              <option value="kn" className="bg-slate-900">KN (ಕನ್ನಡ)</option>
            </select>
          </div>

          {kpis && (
            <div className="hidden lg:flex items-center gap-3">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-emerald-400" />
                {t.slaCompliance}: <strong className="text-emerald-400 font-mono">{kpis.complianceRate}%</strong>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-rose-400" />
                {t.escalated}: <strong className="text-rose-400 font-mono">{kpis.escalated}</strong>
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-700 to-brand-500 flex items-center justify-center text-white font-black text-xl shadow-md shadow-brand-500/20">
              24
            </div>
            <div>
              <div className="flex items-center gap-1.5 font-black text-lg text-slate-900 tracking-tight">
                <span>Fix24</span>
                <span className="px-1.5 py-0.2 text-[10px] font-bold bg-rose-100 text-rose-700 rounded-full border border-rose-200">
                  24h SLA
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">Hyperlocal Civic Action Engine</p>
            </div>
          </Link>

          {/* Role-Specific Links */}
          <nav className="hidden md:flex items-center gap-1">
            {user?.role === 'citizen' && (
              <>
                <Link
                  to="/report"
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                    isActive('/report')
                      ? 'bg-brand-50 text-brand-700 border border-brand-200'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <PlusCircle className="w-3.5 h-3.5 text-brand-600" />
                  <span>{t.report}</span>
                </Link>

                <Link
                  to="/"
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                    isActive('/')
                      ? 'bg-brand-50 text-brand-700 border border-brand-200'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Radio className="w-3.5 h-3.5 text-brand-600" />
                  <span>{t.feed}</span>
                </Link>

                <Link
                  to="/my-complaints"
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                    isActive('/my-complaints')
                      ? 'bg-brand-50 text-brand-700 border border-brand-200'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <ListChecks className="w-3.5 h-3.5 text-brand-600" />
                  <span>{t.myComplaints}</span>
                </Link>

                <Link
                  to="/karma"
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                    isActive('/karma')
                      ? 'bg-purple-50 text-purple-700 border border-purple-200'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Trophy className="w-3.5 h-3.5 text-amber-500" />
                  <span>{t.karma}</span>
                </Link>
              </>
            )}

            {user?.role === 'worker' && (
              <>
                <Link
                  to="/worker"
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all ${
                    isActive('/worker')
                      ? 'bg-amber-50 text-amber-800 border border-amber-200'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Wrench className="w-4 h-4 text-amber-600" />
                  <span>{t.workerTasks}</span>
                </Link>

                <Link
                  to="/"
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all ${
                    isActive('/')
                      ? 'bg-slate-100 text-slate-900'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <span>{t.feed}</span>
                </Link>
              </>
            )}

            {user?.role === 'admin' && (
              <>
                <Link
                  to="/admin"
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                    isActive('/admin')
                      ? 'bg-purple-50 text-purple-700 border border-purple-200'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-purple-600" />
                  <span>{t.adminDashboard}</span>
                </Link>

                <Link
                  to="/admin/heatmap"
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                    isActive('/admin/heatmap')
                      ? 'bg-purple-50 text-purple-700 border border-purple-200'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Flame className="w-3.5 h-3.5 text-rose-500" />
                  <span>{t.heatmap}</span>
                </Link>

                <Link
                  to="/admin/reports"
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                    isActive('/admin/reports')
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{t.reports}</span>
                </Link>

                <Link
                  to="/"
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                    isActive('/')
                      ? 'bg-slate-100 text-slate-900'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <span>{t.feed}</span>
                </Link>
              </>
            )}
          </nav>

          {/* Current User Badge */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
              <img
                src={user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'}
                alt={user?.name}
                className="w-9 h-9 rounded-full object-cover border-2 border-slate-200"
              />
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-slate-900 truncate max-w-[140px]">{user?.name || 'Guest'}</p>
                <p className="text-[11px] font-medium text-slate-500 capitalize">
                  {user?.role} {user?.department && user.department !== 'General' ? `(${user.department})` : ''}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
