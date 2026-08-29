import React from 'react';
import { SLACountdown } from './SLACountdown';
import { MapPin, ThumbsUp, ArrowRight, UserCheck, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useIssues } from '../context/IssueContext';
import { useAuth } from '../context/AuthContext';

export const IssueCard = ({ issue, onSelect, onVerify, onAssign, onStartWork, onResolve }) => {
  const { upvote } = useIssues();
  const { user } = useAuth();

  const handleUpvote = (e) => {
    e.stopPropagation();
    upvote(issue._id);
  };

  const getStatusBadge = () => {
    switch (issue.status) {
      case 'REPORTED':
        return <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">Reported</span>;
      case 'ASSIGNED':
        return <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-purple-100 text-purple-800">Assigned</span>;
      case 'IN_PROGRESS':
        return <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-amber-100 text-amber-800">In Progress</span>;
      case 'RESOLVED':
        return <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-800 flex items-center gap-1"><CheckCircle2 className="w-3 h-3"/> Resolved</span>;
      case 'VERIFIED':
        return <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-teal-100 text-teal-800 font-bold">Verified ★{issue.rating || 5}</span>;
      case 'ESCALATED':
        return <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-red-100 text-red-700 animate-pulse flex items-center gap-1"><ShieldAlert className="w-3 h-3"/> Escalated</span>;
      default:
        return <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-slate-100 text-slate-800">{issue.status}</span>;
    }
  };

  return (
    <div 
      onClick={() => onSelect && onSelect(issue)}
      className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col cursor-pointer group"
    >
      {/* Top Image & Floating Badges */}
      <div className="relative h-48 w-full overflow-hidden bg-slate-100">
        <img
          src={issue.images?.before?.[0] || 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=600&q=80'}
          alt={issue.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 left-3 flex gap-2">
          <span className="px-2.5 py-1 text-xs font-bold rounded-lg bg-slate-900/80 text-white backdrop-blur shadow-sm">
            {issue.category}
          </span>
          {issue.priority === 'CRITICAL' && (
            <span className="px-2 py-1 text-xs font-bold rounded-lg bg-red-600 text-white shadow-sm animate-pulse">
              CRITICAL
            </span>
          )}
        </div>
        <div className="absolute top-3 right-3">
          {getStatusBadge()}
        </div>
      </div>

      {/* Content Section */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <div className="mb-2">
            <SLACountdown 
              slaExpiresAt={issue.slaExpiresAt} 
              status={issue.status} 
              resolvedAt={issue.resolvedAt}
            />
          </div>

          <h3 className="font-bold text-slate-900 text-base leading-snug group-hover:text-brand-600 transition-colors line-clamp-1">
            {issue.title}
          </h3>
          <p className="text-xs text-slate-600 line-clamp-2 mt-1">
            {issue.description}
          </p>
        </div>

        {/* Location & Reported By */}
        <div className="space-y-2 pt-2 border-t border-slate-100 text-xs text-slate-500">
          <div className="flex items-center gap-1.5 line-clamp-1">
            <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
            <span className="truncate">{issue.location?.address || issue.location?.ward || 'Indiranagar, Bangalore'}</span>
          </div>

          {issue.assignedTo && (
            <div className="flex items-center gap-1.5 text-slate-700 font-medium">
              <UserCheck className="w-3.5 h-3.5 text-purple-600 shrink-0" />
              <span>Assigned: {issue.assignedTo.name || 'Field Lead'}</span>
            </div>
          )}
        </div>

        {/* Action Footer */}
        <div className="pt-2 flex items-center justify-between border-t border-slate-100">
          {/* Upvote button */}
          <button
            onClick={handleUpvote}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-50 hover:bg-brand-50 text-slate-700 hover:text-brand-600 border border-slate-200 transition-colors"
            title="I face this issue too"
          >
            <ThumbsUp className="w-3.5 h-3.5" />
            <span>{issue.upvoteCount || 0} Upvotes</span>
          </button>

          {/* Contextual Action Button */}
          {user?.role === 'citizen' && issue.status === 'RESOLVED' && (
            <button
              onClick={(e) => { e.stopPropagation(); onVerify && onVerify(issue); }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-colors"
            >
              <span>Verify Fix</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          {user?.role === 'admin' && (issue.status === 'REPORTED' || issue.status === 'ESCALATED') && (
            <button
              onClick={(e) => { e.stopPropagation(); onAssign && onAssign(issue); }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-brand-600 hover:bg-brand-700 text-white shadow-sm transition-colors"
            >
              <span>Dispatch</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          {user?.role === 'worker' && issue.status === 'ASSIGNED' && (
            <button
              onClick={(e) => { e.stopPropagation(); onStartWork && onStartWork(issue); }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-sm transition-colors"
            >
              <span>Start Work</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          {user?.role === 'worker' && issue.status === 'IN_PROGRESS' && (
            <button
              onClick={(e) => { e.stopPropagation(); onResolve && onResolve(issue); }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-colors"
            >
              <span>Resolve & Photo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
