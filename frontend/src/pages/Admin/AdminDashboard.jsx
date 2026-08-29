import React, { useState, useEffect } from 'react';
import { useIssues } from '../../context/IssueContext';
import { adminAPI } from '../../services/api';
import { SLACountdown } from '../../components/SLACountdown';
import { 
  LayoutDashboard, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldAlert, 
  Users, 
  Send, 
  Zap, 
  RefreshCw,
  Flame,
  ArrowUpRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const AdminDashboard = () => {
  const { issues, kpis, fetchKPIs, fetchIssues } = useIssues();
  const [workers, setWorkers] = useState([]);
  const [selectedWorkers, setSelectedWorkers] = useState({});
  const [assigning, setAssigning] = useState(false);
  const [slaTriggering, setSlaTriggering] = useState(false);

  useEffect(() => {
    const loadWorkers = async () => {
      try {
        const res = await adminAPI.getWorkers();
        setWorkers(res.data);
      } catch (err) {
        console.error('Failed to load workers:', err);
      }
    };
    loadWorkers();
  }, []);

  const handleAssign = async (issueId) => {
    const workerId = selectedWorkers[issueId];
    if (!workerId) {
      alert('Please select a field worker from the list.');
      return;
    }

    setAssigning(true);
    try {
      await adminAPI.assignWorker(issueId, workerId);
      await fetchIssues();
      await fetchKPIs();
    } catch (err) {
      console.error('Assignment failed:', err);
      alert('Failed to assign worker.');
    } finally {
      setAssigning(false);
    }
  };

  const handleTriggerSLA = async () => {
    setSlaTriggering(true);
    try {
      const res = await adminAPI.triggerSLACheck();
      alert(`SLA Engine Check Complete: ${res.data.escalatedCount} overdue issues auto-escalated to CRITICAL.`);
      await fetchIssues();
      await fetchKPIs();
    } catch (err) {
      console.error('SLA trigger error:', err);
    } finally {
      setSlaTriggering(false);
    }
  };

  const pendingIssues = issues.filter(i => ['REPORTED', 'ESCALATED'].includes(i.status));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header & Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-600"></span>
            <span className="text-xs font-bold uppercase tracking-wider text-purple-700">
              Municipal Command & Control Center
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 mt-1">
            24-Hour SLA Operations Desk
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Indiranagar Zone • Zonal Commissioner Dr. Meenakshi Sundaram
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleTriggerSLA}
            disabled={slaTriggering}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 transition-colors shadow-sm"
            title="Simulate background cron to find & escalate issues > 24 hours"
          >
            <Zap className={`w-3.5 h-3.5 text-red-600 ${slaTriggering ? 'animate-spin' : ''}`} />
            <span>{slaTriggering ? 'Running SLA Engine...' : 'Run SLA 24h Check Now'}</span>
          </button>

          <Link
            to="/admin/heatmap"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-purple-600 text-white hover:bg-purple-700 transition-colors shadow-sm"
          >
            <Flame className="w-3.5 h-3.5 text-amber-300" />
            <span>Ward Heatmap</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* SLA Compliance */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">24h SLA Compliance</span>
            <Clock className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900 font-mono">
              {kpis?.complianceRate || 92}%
            </span>
            <span className="text-xs font-semibold text-emerald-600">On-Target</span>
          </div>
          <p className="text-[11px] text-slate-400">Target SLA standard is 90% in 24 hours</p>
        </div>

        {/* Escalated / Breached */}
        <div className="bg-white p-6 rounded-3xl border border-red-200 shadow-sm space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between text-red-600">
            <span className="text-xs font-bold uppercase tracking-wider">SLA Breached / Escalated</span>
            <ShieldAlert className="w-4 h-4 text-red-600 animate-bounce" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-red-600 font-mono">
              {kpis?.escalated || 0}
            </span>
            <span className="text-xs font-bold text-red-600">Critical Priority</span>
          </div>
          <p className="text-[11px] text-red-500">Requires immediate commissioner override</p>
        </div>

        {/* Active In Progress */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Active In Progress</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900 font-mono">
              {kpis?.inProgress || 0}
            </span>
            <span className="text-xs font-semibold text-amber-600">Under Action</span>
          </div>
          <p className="text-[11px] text-slate-400">Assigned to rapid field workers</p>
        </div>

        {/* Total Resolved */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Resolved Issues</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900 font-mono">
              {kpis?.resolved || 0}
            </span>
            <span className="text-xs font-semibold text-emerald-600">Completed</span>
          </div>
          <p className="text-[11px] text-slate-400">Verified by citizen ratings</p>
        </div>
      </div>

      {/* Triage Desk: Pending & Escalated Issue Assignment */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden space-y-4 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-black text-slate-900">
              Triage & Rapid Worker Dispatch ({pendingIssues.length})
            </h2>
            <p className="text-xs text-slate-500">
              Assign newly reported and escalated complaints to available field teams
            </p>
          </div>
        </div>

        {pendingIssues.length === 0 ? (
          <div className="text-center py-8 text-slate-500 text-sm">
            🎉 All complaints are currently assigned and under active repair!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 uppercase font-bold text-[10px]">
                  <th className="pb-3">Complaint</th>
                  <th className="pb-3">Category / Dept</th>
                  <th className="pb-3">24h SLA Countdown</th>
                  <th className="pb-3">Assign Field Worker</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pendingIssues.map((issue) => (
                  <tr key={issue._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 pr-4">
                      <div className="font-bold text-slate-900 max-w-xs truncate">{issue.title}</div>
                      <div className="text-[11px] text-slate-500 truncate max-w-xs">{issue.location?.address}</div>
                    </td>

                    <td className="py-3.5 pr-4">
                      <span className="px-2 py-0.5 rounded font-bold bg-slate-100 text-slate-800">
                        {issue.category}
                      </span>
                    </td>

                    <td className="py-3.5 pr-4">
                      <SLACountdown slaExpiresAt={issue.slaExpiresAt} status={issue.status} size="small" />
                    </td>

                    <td className="py-3.5 pr-4">
                      <select
                        value={selectedWorkers[issue._id] || ''}
                        onChange={(e) => setSelectedWorkers({ ...selectedWorkers, [issue._id]: e.target.value })}
                        className="px-3 py-1.5 text-xs rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-purple-500 focus:outline-none"
                      >
                        <option value="">Select Field Worker...</option>
                        {workers
                          .filter(w => !issue.department || w.department === issue.department || w.department === 'General')
                          .map((w) => (
                            <option key={w._id} value={w._id}>
                              {w.name} ({w.department} - {w.assignedTasksCount || 0} active)
                            </option>
                          ))}
                      </select>
                    </td>

                    <td className="py-3.5 text-right">
                      <button
                        onClick={() => handleAssign(issue._id)}
                        disabled={assigning}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-xl bg-purple-600 hover:bg-purple-700 text-white transition-colors shadow-sm"
                      >
                        <Send className="w-3 h-3" />
                        <span>Dispatch</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
