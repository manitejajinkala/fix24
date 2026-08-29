import React, { useState } from 'react';
import { useIssues } from '../../context/IssueContext';
import { useAuth } from '../../context/AuthContext';
import { IssueCard } from '../../components/IssueCard';
import { IssuesMap } from '../../components/IssuesMap';
import { BeforeAfterCompare } from '../../components/BeforeAfterCompare';
import { SLACountdown } from '../../components/SLACountdown';
import { 
  Search, 
  Filter, 
  Map as MapIcon, 
  LayoutGrid, 
  Flame, 
  CheckCircle2, 
  Clock, 
  ThumbsUp, 
  X, 
  MapPin, 
  UserCheck, 
  ShieldAlert 
} from 'lucide-react';

const CATEGORIES = ['All', 'Pothole', 'Streetlight', 'Garbage', 'Water Leakage', 'Drain Blockage', 'Traffic Signal'];

export const CommunityFeed = () => {
  const { issues, loading, filters, setFilters, upvote } = useIssues();
  const { user } = useAuth();

  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'map'
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('ALL');

  // Filter local display
  const filteredIssues = issues.filter(issue => {
    if (selectedCategory !== 'All' && issue.category !== selectedCategory) return false;
    if (selectedStatus === 'ACTIVE' && ['RESOLVED', 'VERIFIED'].includes(issue.status)) return false;
    if (selectedStatus === 'ESCALATED' && !issue.isEscalated && issue.status !== 'ESCALATED') return false;
    if (selectedStatus === 'RESOLVED' && !['RESOLVED', 'VERIFIED'].includes(issue.status)) return false;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Ward 84 Live Civic Dashboard
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 mt-1">
            Indiranagar Civic Activity & 24h SLA Feed
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time public audit of local problems, worker dispatches, and 24-hour turnaround commitments.
          </p>
        </div>

        {/* View Toggle */}
        <div className="flex items-center gap-2 self-start md:self-auto">
          <div className="bg-slate-100 p-1 rounded-xl flex items-center gap-1 border border-slate-200">
            <button
              onClick={() => setViewMode('grid')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'grid'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Cards Grid</span>
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'map'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>City Map ({filteredIssues.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Status Filter */}
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'ALL', label: 'All Issues' },
            { id: 'ACTIVE', label: '⚡ In Progress' },
            { id: 'ESCALATED', label: '🚨 Escalated' },
            { id: 'RESOLVED', label: '✅ Resolved' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedStatus(tab.id)}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition-all ${
                selectedStatus === tab.id
                  ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Category Pills */}
        <div className="flex overflow-x-auto pb-1 gap-1.5 text-xs">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-lg font-medium whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-brand-100 text-brand-700 font-bold border border-brand-200'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      {viewMode === 'map' ? (
        <div className="space-y-4">
          <IssuesMap issues={filteredIssues} height="580px" />
          <p className="text-xs text-center text-slate-500 font-medium">
            💡 Click on any marker to inspect the photo, description, and live 24h SLA remaining.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredIssues.map((issue) => (
            <IssueCard
              key={issue._id}
              issue={issue}
              onSelect={(item) => setSelectedIssue(item)}
            />
          ))}
        </div>
      )}

      {/* Issue Detail Modal */}
      {selectedIssue && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-900 text-white">
                  {selectedIssue.category}
                </span>
                <SLACountdown slaExpiresAt={selectedIssue.slaExpiresAt} status={selectedIssue.status} />
              </div>
              <button
                onClick={() => setSelectedIssue(null)}
                className="w-8 h-8 rounded-full bg-slate-200 hover:bg-slate-300 flex items-center justify-center text-slate-700 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900 leading-snug">
                  {selectedIssue.title}
                </h2>
                <div className="flex items-center gap-2 text-xs text-slate-500 mt-2">
                  <MapPin className="w-3.5 h-3.5 text-rose-500" />
                  <span>{selectedIssue.location?.address || 'Indiranagar, Bangalore'}</span>
                </div>
              </div>

              {/* Photo Section: If Resolved, show Before & After Slider, else Before Photo */}
              {selectedIssue.images?.after?.length > 0 ? (
                <div>
                  <h4 className="text-xs font-bold text-slate-700 mb-2">Resolution Visual Proof</h4>
                  <BeforeAfterCompare
                    beforeImage={selectedIssue.images.before?.[0]}
                    afterImage={selectedIssue.images.after?.[0]}
                  />
                </div>
              ) : (
                <div className="h-64 w-full rounded-2xl overflow-hidden shadow-inner bg-slate-100">
                  <img
                    src={selectedIssue.images?.before?.[0]}
                    alt={selectedIssue.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Description & Notes */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-2">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wide">Problem Description</h4>
                <p className="text-sm text-slate-600 leading-relaxed">{selectedIssue.description}</p>
                {selectedIssue.resolutionNotes && (
                  <div className="pt-2 mt-2 border-t border-slate-200">
                    <span className="text-xs font-bold text-emerald-700">Worker Resolution Notes:</span>
                    <p className="text-xs text-slate-700 mt-0.5">{selectedIssue.resolutionNotes}</p>
                  </div>
                )}
              </div>

              {/* Timeline Audit Trail */}
              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wide mb-3">
                  SLA Action Timeline
                </h4>
                <div className="space-y-3 pl-2 border-l-2 border-slate-200">
                  {selectedIssue.timeline?.map((step, idx) => (
                    <div key={idx} className="relative pl-4">
                      <div className="absolute -left-[21px] top-1 w-3 h-3 rounded-full bg-brand-600 border-2 border-white"></div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900">{step.action}</span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(step.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">By: {step.performedBy}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => upvote(selectedIssue._id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-white text-slate-700 border border-slate-200 hover:bg-brand-50 hover:text-brand-600 transition-colors shadow-sm"
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                <span>Upvote ({selectedIssue.upvoteCount || 0})</span>
              </button>

              <button
                onClick={() => setSelectedIssue(null)}
                className="px-5 py-2 text-xs font-bold rounded-xl bg-slate-900 text-white hover:bg-slate-800 transition-colors"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
