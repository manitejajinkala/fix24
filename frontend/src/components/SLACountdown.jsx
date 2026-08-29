import React, { useState, useEffect } from 'react';
import { Clock, AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';

export const SLACountdown = ({ slaExpiresAt, status, resolvedAt, size = 'normal' }) => {
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0, totalDiff: 0 });
  const [isBreached, setIsBreached] = useState(false);

  useEffect(() => {
    if (status === 'RESOLVED' || status === 'VERIFIED') {
      return;
    }

    const calculateTime = () => {
      const now = new Date().getTime();
      const expiry = new Date(slaExpiresAt).getTime();
      const diff = expiry - now;

      if (diff <= 0) {
        setIsBreached(true);
        const overdue = Math.abs(diff);
        const hours = Math.floor(overdue / (1000 * 60 * 60));
        const minutes = Math.floor((overdue % (1000 * 60 * 60)) / (1000 * 60));
        setTimeLeft({ hours, minutes, seconds: 0, totalDiff: diff });
      } else {
        setIsBreached(false);
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeft({ hours, minutes, seconds, totalDiff: diff });
      }
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [slaExpiresAt, status]);

  // If already resolved or verified
  if (status === 'RESOLVED' || status === 'VERIFIED') {
    const isResolvedOnTime = resolvedAt ? new Date(resolvedAt) <= new Date(slaExpiresAt) : true;
    return (
      <span className={`inline-flex items-center gap-1.5 font-medium rounded-full ${
        size === 'small' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-xs'
      } bg-emerald-50 text-emerald-700 border border-emerald-200`}>
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
        {isResolvedOnTime ? 'Resolved in 24h SLA' : 'Resolved'}
      </span>
    );
  }

  // If SLA breached or status is escalated
  if (isBreached || status === 'ESCALATED') {
    return (
      <span className={`inline-flex items-center gap-1.5 font-bold rounded-full animate-pulse ${
        size === 'small' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-xs'
      } bg-red-100 text-red-700 border border-red-300 shadow-sm`}>
        <ShieldAlert className="w-3.5 h-3.5 text-red-600 animate-bounce" />
        <span>SLA BREACHED: {timeLeft.hours}h {timeLeft.minutes}m overdue</span>
      </span>
    );
  }

  // Fresh (< 6 hours remaining vs > 6 hours remaining)
  const isUrgent = timeLeft.hours < 6;
  const isWarning = timeLeft.hours < 12;

  const colorClasses = isUrgent
    ? 'bg-amber-100 text-amber-900 border-amber-300 font-semibold'
    : isWarning
    ? 'bg-yellow-50 text-yellow-800 border-yellow-200'
    : 'bg-blue-50 text-blue-700 border-blue-200';

  return (
    <span className={`inline-flex items-center gap-1.5 font-mono rounded-full ${
      size === 'small' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-xs'
    } border ${colorClasses}`}>
      <Clock className={`w-3.5 h-3.5 ${isUrgent ? 'text-amber-600' : 'text-blue-600'}`} />
      <span>
        {String(timeLeft.hours).padStart(2, '0')}:
        {String(timeLeft.minutes).padStart(2, '0')}:
        {String(timeLeft.seconds).padStart(2, '0')} SLA left
      </span>
    </span>
  );
};
