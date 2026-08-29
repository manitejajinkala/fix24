import React, { useState } from 'react';
import { useIssues } from '../../context/IssueContext';
import { useAuth } from '../../context/AuthContext';
import { SLACountdown } from '../../components/SLACountdown';
import { issueAPI } from '../../services/api';
import { 
  Wrench, 
  Clock, 
  MapPin, 
  Camera, 
  CheckCircle2, 
  Navigation, 
  X, 
  Play, 
  AlertTriangle, 
  FileText,
  ExternalLink
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const WorkerDashboard = () => {
  const { issues, fetchIssues, fetchKPIs } = useIssues();
  const { user } = useAuth();

  const [resolvingIssue, setResolvingIssue] = useState(null);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Filter tasks assigned to this worker or department
  const assignedTasks = issues.filter(issue => {
    if (!user) return true;
    const isDirectlyAssigned = String(issue.assignedTo?._id || issue.assignedTo) === String(user._id);
    const isDepartmentMatch = issue.department === user.department;
    return isDirectlyAssigned || (isDepartmentMatch && issue.status !== 'VERIFIED');
  }).sort((a, b) => new Date(a.slaExpiresAt) - new Date(b.slaExpiresAt)); // Urgency sort

  const handleStartWork = async (issueId) => {
    try {
      await issueAPI.startWork(issueId);
      await fetchIssues();
    } catch (err) {
      console.error('Error starting work:', err);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleResolveSubmit = async (e) => {
    e.preventDefault();
    if (!resolvingIssue) return;
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('resolutionNotes', resolutionNotes || 'Repairs completed on site by Field Team.');
      if (selectedFile) {
        formData.append('afterImages', selectedFile);
      }

      await issueAPI.resolve(resolvingIssue._id, formData);
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 }
      });
      await fetchIssues();
      await fetchKPIs();
      setResolvingIssue(null);
      setSelectedFile(null);
      setPreviewUrl(null);
      setResolutionNotes('');
    } catch (err) {
      console.error('Failed to resolve issue:', err);
      alert('Error submitting resolution.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Worker Banner */}
      <div className="bg-gradient-to-r from-amber-600 to-amber-500 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-amber-600/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 text-xs font-black uppercase rounded-full bg-white/20 backdrop-blur">
              Field Action Portal
            </span>
            <span className="text-xs font-medium text-amber-100">
              Department: {user?.department || 'Roads'} Rapid Response Team
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Assigned Task Queue ({assignedTasks.length})
          </h1>
          <p className="text-xs sm:text-sm text-amber-100 mt-1">
            Prioritized strictly by 24-hour SLA deadline. Complete work and upload photo proof.
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur p-4 rounded-2xl border border-white/20 text-center shrink-0">
          <p className="text-xs text-amber-100 font-medium">Active Queue</p>
          <p className="text-3xl font-black">{assignedTasks.filter(t => !['RESOLVED', 'VERIFIED'].includes(t.status)).length}</p>
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-4">
        {assignedTasks.map((task) => {
          const isResolved = ['RESOLVED', 'VERIFIED'].includes(task.status);
          const [lng, lat] = task.location?.coordinates || [77.6412, 12.9784];
          const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

          return (
            <div
              key={task._id}
              className={`bg-white rounded-2xl border p-5 shadow-sm transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                task.priority === 'CRITICAL' || task.status === 'ESCALATED'
                  ? 'border-red-300 ring-2 ring-red-500/10'
                  : 'border-slate-200'
              }`}
            >
              {/* Left Details */}
              <div className="flex items-start gap-4 flex-1">
                <div className="w-24 h-24 rounded-xl overflow-hidden bg-slate-100 shrink-0 relative">
                  <img
                    src={task.images?.before?.[0]}
                    alt={task.title}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-1 left-1 px-1.5 py-0.5 text-[9px] font-bold rounded bg-slate-900/80 text-white">
                    {task.category}
                  </span>
                </div>

                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <SLACountdown slaExpiresAt={task.slaExpiresAt} status={task.status} />
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                      task.status === 'IN_PROGRESS' ? 'bg-amber-100 text-amber-800' :
                      task.status === 'ASSIGNED' ? 'bg-purple-100 text-purple-800' :
                      task.status === 'RESOLVED' ? 'bg-emerald-100 text-emerald-800' :
                      'bg-slate-100 text-slate-800'
                    }`}>
                      {task.status}
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-base leading-snug">
                    {task.title}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-2">{task.description}</p>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 pt-1">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-rose-500" />
                      <span>{task.location?.address}</span>
                    </div>

                    <a
                      href={googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-brand-600 hover:text-brand-700 bg-brand-50 px-2 py-0.5 rounded border border-brand-200"
                    >
                      <Navigation className="w-3 h-3" />
                      <span>Navigate Route</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Right Action Buttons */}
              <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                {task.status === 'ASSIGNED' && (
                  <button
                    onClick={() => handleStartWork(task._id)}
                    className="px-4 py-2.5 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white shadow-sm transition-colors flex items-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Start Work (On Site)</span>
                  </button>
                )}

                {task.status === 'IN_PROGRESS' && (
                  <button
                    onClick={() => setResolvingIssue(task)}
                    className="px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20 transition-colors flex items-center gap-1.5"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Upload After-Photo & Resolve</span>
                  </button>
                )}

                {isResolved && (
                  <span className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Completed</span>
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Resolution Submission Modal */}
      {resolvingIssue && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={handleResolveSubmit} className="bg-white w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-emerald-50/50">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                  📷
                </span>
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900">Complete Job & Upload Proof</h3>
                  <p className="text-[11px] text-slate-500">Provide photographic evidence to stop the 24h timer</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setResolvingIssue(null)}
                className="w-7 h-7 rounded-full bg-slate-200 hover:bg-slate-300 flex items-center justify-center text-slate-700"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto flex-1">
              <div>
                <h4 className="font-bold text-sm text-slate-900">{resolvingIssue.title}</h4>
                <p className="text-xs text-slate-500">{resolvingIssue.location?.address}</p>
              </div>

              {/* Upload After Photo */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">Upload After-Resolution Photo</label>
                <div className="border-2 border-dashed border-emerald-300 bg-emerald-50/30 rounded-2xl p-4 text-center">
                  {previewUrl ? (
                    <div className="relative h-44 w-full rounded-xl overflow-hidden shadow-inner">
                      <img src={previewUrl} alt="After Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => { setSelectedFile(null); setPreviewUrl(null); }}
                        className="absolute top-2 right-2 bg-slate-900/80 text-white text-xs px-2.5 py-1 rounded-lg backdrop-blur"
                      >
                        Change Photo
                      </button>
                    </div>
                  ) : (
                    <label className="cursor-pointer flex flex-col items-center gap-2 py-3">
                      <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                        <Camera className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-bold text-emerald-700 hover:underline">Click to capture / upload fixed photo</span>
                      <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                    </label>
                  )}
                </div>
              </div>

              {/* Resolution Remarks */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Work Done Remarks</label>
                <textarea
                  rows={3}
                  required
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  placeholder="e.g. Filled pothole with bituminous hot mix (Grade 2) and compacted with roller..."
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setResolvingIssue(null)}
                className="px-4 py-2 text-xs font-bold rounded-xl text-slate-600 hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-md transition-colors flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{submitting ? 'Submitting...' : 'Confirm Resolution & Stop SLA'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
