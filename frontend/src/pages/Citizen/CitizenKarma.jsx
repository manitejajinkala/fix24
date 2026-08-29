import React, { useEffect, useState } from 'react';
import { reportsAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { 
  Trophy, 
  Award, 
  Sparkles, 
  ShieldCheck, 
  Star, 
  Users, 
  CheckCircle2, 
  Medal,
  Flame
} from 'lucide-react';

export const CitizenKarma = () => {
  const { user } = useAuth();
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchKarma = async () => {
      try {
        const res = await reportsAPI.getCitizenKarma();
        setLeaderboard(res.data);
      } catch (err) {
        console.error('Failed to load karma leaderboard:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchKarma();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Banner */}
      <div className="bg-gradient-to-r from-purple-700 via-indigo-700 to-brand-600 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-purple-600/15 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 text-xs font-black uppercase rounded-full bg-white/20 backdrop-blur">
              Civic Gamification & Impact
            </span>
            <span className="text-xs font-medium text-purple-200">
              Ward 84 Community Honor Roll
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Citizen Karma & Impact Leaderboard
          </h1>
          <p className="text-xs sm:text-sm text-purple-100 mt-1 max-w-xl">
            Earn Civic Karma points by lodging verified civic complaints, upvoting genuine neighborhood repairs, and approving field work.
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur p-5 rounded-2xl border border-white/20 text-center shrink-0 min-w-[160px]">
          <p className="text-xs text-purple-200 font-medium">Your Karma Points</p>
          <p className="text-4xl font-black text-amber-300 font-mono mt-1">480 ⭐</p>
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">Level: Platinum Guardian</span>
        </div>
      </div>

      {/* Rewards & How to Earn */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center font-bold">
            📸
          </div>
          <h3 className="font-bold text-sm text-slate-900">Report Verified Issue</h3>
          <p className="text-xs text-slate-500">Earn <strong className="text-brand-600 font-mono">+50 Karma</strong> when your reported problem is dispatched and repaired by the municipal crew.</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            🔍
          </div>
          <h3 className="font-bold text-sm text-slate-900">Verify Resolution Quality</h3>
          <p className="text-xs text-slate-500">Earn <strong className="text-emerald-600 font-mono">+30 Karma</strong> by reviewing the Before vs. After proof slider and rating the fix.</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            👍
          </div>
          <h3 className="font-bold text-sm text-slate-900">Community Upvoting</h3>
          <p className="text-xs text-slate-500">Earn <strong className="text-amber-600 font-mono">+10 Karma</strong> for backing neighbors' complaints to prevent duplicate spam tickets.</p>
        </div>
      </div>

      {/* Leaderboard Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-black text-slate-900">Top Ward 84 Citizen Champions</h2>
            <p className="text-xs text-slate-500">Recognizing the most active contributors in making our neighborhood safer</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 uppercase font-bold text-[10px]">
                <th className="pb-3">Rank</th>
                <th className="pb-3">Citizen</th>
                <th className="pb-3">Title / Badge</th>
                <th className="pb-3">Reports Lodged</th>
                <th className="pb-3">Fixes Verified</th>
                <th className="pb-3 text-right">Karma Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {leaderboard.map((citizen, idx) => (
                <tr key={citizen.name} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-4 pr-4">
                    <div className="w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs">
                      {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                    </div>
                  </td>

                  <td className="py-4 pr-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={citizen.avatar}
                        alt={citizen.name}
                        className="w-9 h-9 rounded-full object-cover border border-slate-200"
                      />
                      <div>
                        <span className="font-bold text-slate-900">{citizen.name}</span>
                        <div className="text-[10px] text-slate-400">Indiranagar Sector 2</div>
                      </div>
                    </div>
                  </td>

                  <td className="py-4 pr-4">
                    <span className="px-2.5 py-1 rounded-xl text-xs font-bold bg-purple-50 text-purple-700 border border-purple-200">
                      {citizen.badge}
                    </span>
                  </td>

                  <td className="py-4 pr-4 font-mono font-semibold text-slate-700">
                    {citizen.reportsCount} issues
                  </td>

                  <td className="py-4 pr-4 font-mono font-semibold text-emerald-600">
                    {citizen.verifiedCount} verified
                  </td>

                  <td className="py-4 text-right">
                    <span className="text-sm font-black font-mono text-amber-500">
                      {citizen.karmaPoints} pts ⭐
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
