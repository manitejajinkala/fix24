import React, { useState } from 'react';
import { Sparkles, AlertTriangle, CheckCircle2 } from 'lucide-react';

export const BeforeAfterCompare = ({
  beforeImage,
  afterImage,
  title = 'Resolution Proof',
  height = 'h-72'
}) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);

  const fallbackBefore = 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=600&q=80';
  const fallbackAfter = 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80';

  const handleSliderMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const percent = Math.max(0, Math.min((x / rect.width) * 100, 100));
    setSliderPosition(percent);
  };

  const handleTouchMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const touch = e.touches[0];
    const x = Math.max(0, Math.min(touch.clientX - rect.left, rect.width));
    const percent = Math.max(0, Math.min((x / rect.width) * 100, 100));
    setSliderPosition(percent);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
        <span className="flex items-center gap-1 text-rose-600">
          <AlertTriangle className="w-3.5 h-3.5" /> BEFORE (Reported)
        </span>
        <span className="text-slate-400 font-normal">‹ Drag to compare ›</span>
        <span className="flex items-center gap-1 text-emerald-600">
          <CheckCircle2 className="w-3.5 h-3.5" /> AFTER (Fixed)
        </span>
      </div>

      <div
        className={`relative ${height} w-full rounded-2xl overflow-hidden shadow-md select-none cursor-ew-resize border border-slate-200`}
        onMouseMove={handleSliderMove}
        onTouchMove={handleTouchMove}
      >
        {/* AFTER Image (Full Background) */}
        <img
          src={afterImage || fallbackAfter}
          alt="After resolution"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute top-3 right-3 bg-emerald-600/90 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow">
          AFTER
        </div>

        {/* BEFORE Image (Clipped overlay) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ width: `${sliderPosition}%` }}
        >
          <img
            src={beforeImage || fallbackBefore}
            alt="Before resolution"
            className="absolute inset-0 w-full h-full object-cover max-w-none"
            style={{ width: '100%', height: '100%' }}
          />
          <div className="absolute top-3 left-3 bg-rose-600/90 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow">
            BEFORE
          </div>
        </div>

        {/* Slider Divider Line */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-white shadow-2xl z-10"
          style={{ left: `${sliderPosition}%` }}
        >
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 bg-white text-slate-700 rounded-full shadow-lg flex items-center justify-center border border-slate-300 font-bold text-xs">
            ↔
          </div>
        </div>
      </div>
    </div>
  );
};
