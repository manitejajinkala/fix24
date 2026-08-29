import React, { useState } from 'react';
import { useIssues } from '../../context/IssueContext';
import { useAuth } from '../../context/AuthContext';
import { IssueCard } from '../../components/IssueCard';
import { BeforeAfterCompare } from '../../components/BeforeAfterCompare';
import { issueAPI } from '../../services/api';
import { 
  CheckCircle2, 
  Clock, 
  ShieldAlert, 
  Star, 
  X, 
  RotateCcw, 
  ThumbsUp, 
  PlusCircle 
} from 'lucide-react';
import { Link } from 'react-router-dom';
import confetti from 'canvas-confetti';

export const MyComplaints = () => {
  const { issues, fetchIssues, fetchKPIs } = useIssues();
  const { user } = useAuth();

  const [verifyingIssue, setVerifyingIssue] = useState(null);
  const [rating, setRating] = useState(5);
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Filter issues reported by current citizen (or default all if demo)
  const myComplaints = issues.filter(issue => {
    if (!user) return true;
    return String(issue.reportedBy?._id || issue.reportedBy) === String(user._id) || user.role === 'citizen';
  });

  const handleVerify = async (approved) => {
    if (!verifyingIssue) return;
    setSubmitting(true);

    try {
      await issueAPI.verify(verifyingIssue._id, {
        approved,
        rating,
        feedback: feedback || (approved ? 'Resolution verified & approved by citizen.' : 'Citizen requested rework.')
      });

      if (approved) {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      }

      await fetchIssues();
      await fetchKPIs();
      setVerifyingIssue(null);
      setFeedback('');
    } catch (err) {
      console.error('Verification failed:', err);
      alert('Verification action failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
            Citizen Track Record
          </span>
          <h1 className="text-2xl font-black text-slate-900 mt-1">
            My Lodged Civic Complaints
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Track real-time progress, 24-hour SLA countdowns, and verify field repairs.
          </p>
        </div>

        <Link
          to="/report"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md shadow-brand-600/20 transition-all self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Report New Problem</span>
        </Link>
      </div>

      {/* Grid of User Complaints */}
      {myComplaints.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm space-y-3">
          <p className="text-slate-500 text-sm">You haven't reported any issues yet.</p>
          <Link
            to="/report"
            className="inline-block px-4 py-2 text-xs font-bold bg-brand-50 text-brand-700 rounded-xl border border-brand-200"
          >
            Report your first civic issue
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {myComplaints.map((issue) => (
            <IssueCard
              key={issue._id}
              issue={issue}
              onVerify={(item) => setVerifyingIssue(item)}
            />
          ))}
        </div>
      )}

      {/* Citizen Verification Modal with Before & After Slider */}
      {verifyingIssue && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-xl rounded-3xl overflow-hidden shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-emerald-50/50">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-sm">
                  ✓
                </span>
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900">Verify Resolution Quality</h3>
                  <p className="text-[11px] text-slate-500">Compare before vs. after proof photo submitted by worker</p>
                </div>
              </div>
              <button
                onClick={() => setVerifyingIssue(null)}
                className="w-7 h-7 rounded-full bg-slate-200 hover:bg-slate-300 flex items-center justify-center text-slate-700"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-5 flex-1">
              <div>
                <h4 className="font-bold text-sm text-slate-900">{verifyingIssue.title}</h4>
                <p className="text-xs text-slate-500">{verifyingIssue.location?.address}</p>
              </div>

              {/* Interactive Comparison Slider */}
              <BeforeAfterCompare
                beforeImage={verifyingIssue.images?.before?.[0]}
                afterImage={verifyingIssue.images?.after?.[0]}
                height="h-60"
              />

              {verifyingIssue.resolutionNotes && (
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs">
                  <span className="font-bold text-slate-700">Field Worker Remarks: </span>
                  <span className="text-slate-600">{verifyingIssue.resolutionNotes}</span>
                </div>
              )}

              {/* 5-Star Rating */}
              <div className="text-center space-y-2">
                <label className="text-xs font-bold text-slate-700">Rate the Resolution Speed & Quality</label>
                <div className="flex justify-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`text-2xl transition-transform hover:scale-125 ${
                        star <= rating ? 'text-amber-400' : 'text-slate-300'
                      }`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              {/* Optional Feedback */}
              <div>
                <input
                  type="text"
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Additional comments or appreciation..."
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => handleVerify(false)}
                disabled={submitting}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-white text-rose-700 border border-rose-200 hover:bg-rose-50 transition-colors"
              >
                Reopen (Not Fixed)
              </button>

              <button
                type="button"
                onClick={() => handleVerify(true)}
                disabled={submitting}
                className="flex-1 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20 transition-colors flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{submitting ? 'Saving...' : 'Approve & Close Ticket'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
