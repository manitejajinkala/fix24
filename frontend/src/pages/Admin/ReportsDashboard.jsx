import React, { useEffect, useState } from 'react';
import { reportsAPI } from '../../services/api';
import { 
  FileSpreadsheet, 
  Download, 
  TrendingUp, 
  Award, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Users, 
  ShieldCheck 
} from 'lucide-react';

export const ReportsDashboard = () => {
  const [data, setData] = useState({ departmentStats: [], fieldWorkers: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await reportsAPI.getPerformance();
        setData(res.data);
      } catch (err) {
        console.error('Failed to load performance reports:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header with CSV Export */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Department Performance & SLA Audit
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 mt-1">
            Municipal Speed & Turnaround Reports
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Aggregated resolution benchmarks, worker efficiency scores, and official CSV records.
          </p>
        </div>

        <a
          href={reportsAPI.exportCsvUrl}
          download="Fix24-Civic-Report-Ward84.csv"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition-all self-start sm:self-auto"
        >
          <Download className="w-4 h-4" />
          <span>Export Full Dataset (.CSV)</span>
        </a>
      </div>

      {/* Department Scorecards */}
      <div className="space-y-4">
        <h2 className="text-lg font-black text-slate-900">Department 24h SLA Compliance & Turnaround</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {data.departmentStats.map((dept) => (
            <div
              key={dept.department}
              className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-slate-900">{dept.department} Division</span>
                <span className={`px-2 py-0.5 text-[10px] font-extrabold rounded-md ${
                  dept.status === 'EXCELLENT' ? 'bg-emerald-100 text-emerald-700' :
                  dept.status === 'GOOD' ? 'bg-blue-100 text-blue-700' : 'bg-rose-100 text-rose-700'
                }`}>
                  {dept.status}
                </span>
              </div>

              <div className="pt-1">
                <p className="text-xs text-slate-400 font-medium">24h SLA Compliance</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-slate-900 font-mono">
                    {dept.slaComplianceRate}%
                  </span>
                  <span className="text-xs text-slate-500">
                    ({dept.resolvedCount}/{dept.totalIssues} done)
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">Avg Resolution:</span>
                <span className="font-bold text-brand-600 font-mono">{dept.avgResolutionHours} hrs</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Field Worker Scorecards */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-black text-slate-900">Top Field Response Technicians</h2>
            <p className="text-xs text-slate-500">Ranked by volume of on-time 24h resolutions and citizen ratings</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {data.fieldWorkers.map((worker, idx) => (
            <div
              key={worker._id}
              className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 flex items-center gap-4 shadow-sm"
            >
              <div className="relative">
                <img
                  src={worker.avatar}
                  alt={worker.name}
                  className="w-12 h-12 rounded-2xl object-cover border border-slate-200"
                />
                <span className="absolute -top-2 -left-2 w-6 h-6 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center shadow">
                  #{idx + 1}
                </span>
              </div>

              <div className="flex-1 space-y-0.5">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm text-slate-900">{worker.name}</h4>
                  <span className="text-xs font-black text-amber-500">★ {worker.rating}</span>
                </div>
                <p className="text-xs text-slate-500">{worker.department} Division</p>
                <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-600 font-medium">
                  <span className="font-bold text-emerald-600">{worker.completedJobs} jobs completed</span>
                  <span>•</span>
                  <span className="text-purple-600 font-bold">{worker.badge}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
