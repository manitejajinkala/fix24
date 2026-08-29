import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapLocationPicker } from '../../components/MapLocationPicker';
import { issueAPI, aiAPI } from '../../services/api';
import { useIssues } from '../../context/IssueContext';
import { 
  Camera, 
  MapPin, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Send, 
  UploadCloud,
  FileText,
  Sparkles,
  Bot,
  ThumbsUp,
  AlertTriangle
} from 'lucide-react';

const CATEGORIES = [
  { id: 'Pothole', label: 'Pothole / Road', icon: '🕳️', dept: 'Roads' },
  { id: 'Streetlight', label: 'Streetlight Out', icon: '💡', dept: 'Electricity' },
  { id: 'Garbage', label: 'Garbage Dump', icon: '🗑️', dept: 'Sanitation' },
  { id: 'Water Leakage', label: 'Water Leak', icon: '💧', dept: 'Water' },
  { id: 'Drain Blockage', label: 'Drain / Sewage', icon: '🌊', dept: 'Roads' },
  { id: 'Traffic Signal', label: 'Traffic Light', icon: '🚦', dept: 'Electricity' },
  { id: 'Public Toilet', label: 'Public Toilet', icon: '🚻', dept: 'Sanitation' },
  { id: 'Other', label: 'Other Civic Issue', icon: '🛠️', dept: 'General' },
];

export const ReportIssue = () => {
  const navigate = useNavigate();
  const { fetchIssues, fetchKPIs, upvote } = useIssues();

  const [category, setCategory] = useState('Pothole');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('HIGH');
  const [address, setAddress] = useState('100 Feet Road, Indiranagar, Bengaluru');
  const [ward, setWard] = useState('Ward 84 - Indiranagar');
  const [coords, setCoords] = useState([12.9784, 77.6412]);
  
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  // AI Vision & Duplicate detection state
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [aiAnalysisResult, setAiAnalysisResult] = useState(null);
  const [duplicateWarning, setDuplicateWarning] = useState(null);

  const handleLocationChange = async (lat, lng) => {
    setCoords([lat, lng]);
    // Check for nearby duplicates
    try {
      const res = await aiAPI.checkDuplicate(lat, lng, category);
      if (res.data.hasDuplicates) {
        setDuplicateWarning(res.data.duplicates[0]);
      } else {
        setDuplicateWarning(null);
      }
    } catch (e) {
      console.warn('Duplicate check failed:', e);
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      runAiVisionAnalysis(file.name, category);
    }
  };

  const runAiVisionAnalysis = async (fileName, catHint) => {
    setAiAnalyzing(true);
    try {
      const res = await aiAPI.analyzeImage(fileName, catHint);
      setAiAnalysisResult(res.data);
      if (res.data.detectedCategory) {
        setCategory(res.data.detectedCategory);
      }
      if (res.data.priority) {
        setPriority(res.data.priority);
      }
      if (res.data.aiSummary) {
        setDescription(prev => prev ? `${prev}\n\n[AI Vision Note]: ${res.data.aiSummary}` : `[AI Vision Note]: ${res.data.aiSummary}`);
      }
      if (!title || title.includes('Issue')) {
        setTitle(res.data.suggestedTitle);
      }
    } catch (err) {
      console.error('AI Analysis failed:', err);
    } finally {
      setAiAnalyzing(false);
    }
  };

  const handleUpvoteDuplicate = async (issueId) => {
    await upvote(issueId);
    alert('Upvoted existing complaint! Thank you for reducing duplicate reports.');
    navigate('/');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !description || !category) {
      alert('Please fill in title and description');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('category', category);
      formData.append('priority', priority);
      formData.append('latitude', coords[0]);
      formData.append('longitude', coords[1]);
      formData.append('address', address);
      formData.append('ward', ward);

      if (selectedFile) {
        formData.append('images', selectedFile);
      }

      await issueAPI.create(formData);
      await fetchIssues();
      await fetchKPIs();
      setSuccess(true);
      setTimeout(() => {
        navigate('/my-complaints');
      }, 1500);
    } catch (err) {
      console.error('Error reporting issue:', err);
      alert('Failed to report issue. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-brand-700 to-brand-500 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-brand-500/10 mb-8">
        <div className="flex items-center gap-2 mb-2">
          <span className="px-2.5 py-1 text-xs font-black uppercase rounded-full bg-white/20 backdrop-blur tracking-wider">
            24-Hour Resolution Guarantee
          </span>
          <span className="flex items-center gap-1 text-xs text-brand-100 font-medium">
            <Clock className="w-3.5 h-3.5" /> SLA Timer Starts Upon Submission
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Report a Local Civic Problem
        </h1>
        <p className="text-sm text-brand-100 mt-2 max-w-xl">
          Upload a photo with GPS pin. Our AI Vision engine classifies damage severity and dispatches the municipal team immediately.
        </p>
      </div>

      {/* Duplicate Proximity Warning Banner */}
      {duplicateWarning && (
        <div className="mb-6 bg-amber-50 border-2 border-amber-300 rounded-3xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in fade-in slide-in-from-top-3 duration-200">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-amber-900">Similar Issue Reported Nearby!</h4>
              <p className="text-xs text-amber-800 mt-0.5 line-clamp-1">
                "{duplicateWarning.title}" at {duplicateWarning.address}
              </p>
              <p className="text-[11px] text-amber-700 mt-0.5">
                Upvoting this existing ticket boosts urgency without creating duplicate paperwork.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleUpvoteDuplicate(duplicateWarning._id)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-sm transition-colors whitespace-nowrap"
          >
            <ThumbsUp className="w-3.5 h-3.5" />
            <span>Upvote Existing Ticket ({duplicateWarning.upvoteCount} votes)</span>
          </button>
        </div>
      )}

      {success ? (
        <div className="bg-white rounded-3xl p-8 border border-emerald-200 text-center shadow-lg space-y-4">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-3xl">
            ✓
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Complaint Lodged Successfully!</h2>
          <p className="text-sm text-slate-600">
            Your 24-Hour SLA countdown has started. Redirecting to your complaints dashboard...
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          {/* Step 1: Select Category */}
          <div>
            <label className="block text-sm font-bold text-slate-800 mb-3">
              1. Select Problem Category
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setCategory(cat.id);
                    if (!title) setTitle(`${cat.label} Issue`);
                  }}
                  className={`p-3 rounded-2xl border text-left flex flex-col items-start gap-1 transition-all ${
                    category === cat.id
                      ? 'border-brand-600 bg-brand-50/70 shadow-sm ring-2 ring-brand-500/20'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-2xl">{cat.icon}</span>
                  <span className="text-xs font-bold text-slate-900 leading-tight">{cat.label}</span>
                  <span className="text-[10px] text-slate-500 font-medium">{cat.dept} Dept</span>
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Upload Photo with AI Auto-Scanner */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-bold text-slate-800">
                2. Upload Problem Photo
              </label>
              <button
                type="button"
                onClick={() => runAiVisionAnalysis('sample_pothole.jpg', category)}
                disabled={aiAnalyzing}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-lg bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200 transition-colors"
              >
                <Sparkles className={`w-3.5 h-3.5 text-purple-600 ${aiAnalyzing ? 'animate-spin' : ''}`} />
                <span>{aiAnalyzing ? 'Analyzing with AI Vision...' : '🤖 AI Auto-Detect'}</span>
              </button>
            </div>

            <div className="border-2 border-dashed border-slate-300 rounded-2xl p-4 text-center hover:border-brand-400 transition-colors bg-slate-50/50">
              {previewUrl ? (
                <div className="relative h-48 w-full rounded-xl overflow-hidden shadow-inner">
                  <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => { setSelectedFile(null); setPreviewUrl(null); }}
                    className="absolute top-2 right-2 bg-slate-900/80 text-white text-xs px-2.5 py-1 rounded-lg backdrop-blur"
                  >
                    Change Photo
                  </button>
                </div>
              ) : (
                <label className="cursor-pointer flex flex-col items-center gap-2 py-4">
                  <div className="w-12 h-12 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center">
                    <Camera className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-sm font-bold text-brand-600 hover:underline">Click to upload photo</span>
                    <p className="text-xs text-slate-500 mt-0.5">JPG, PNG, WebP up to 10MB</p>
                  </div>
                  <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                </label>
              )}
            </div>

            {/* AI Vision Insights Badge */}
            {aiAnalysisResult && (
              <div className="mt-3 p-3.5 bg-purple-50 border border-purple-200 rounded-2xl text-xs space-y-1.5 animate-in fade-in duration-200">
                <div className="flex items-center justify-between text-purple-900 font-bold">
                  <span className="flex items-center gap-1.5">
                    <Bot className="w-4 h-4 text-purple-600" />
                    AI Vision Analysis: {aiAnalysisResult.detectedCategory} (Confidence {aiAnalysisResult.confidence})
                  </span>
                  <span className="px-2 py-0.5 rounded bg-purple-200 text-purple-800 font-black">
                    Severity: {aiAnalysisResult.severityScore}/10
                  </span>
                </div>
                <div className="flex flex-wrap gap-1 pt-1">
                  {aiAnalysisResult.detectedLabels?.map((l, i) => (
                    <span key={i} className="px-2 py-0.5 bg-white text-purple-700 rounded-md font-medium text-[10px] border border-purple-200">
                      #{l}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Step 3: Location Pin-drop */}
          <div>
            <label className="block text-sm font-bold text-slate-800 mb-2">
              3. Confirm Exact GPS Location
            </label>
            <MapLocationPicker
              initialLat={coords[0]}
              initialLng={coords[1]}
              onLocationChange={handleLocationChange}
            />
            <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street / Landmark Address"
                className="px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              <input
                type="text"
                value={ward}
                onChange={(e) => setWard(e.target.value)}
                placeholder="Ward Number / Zone"
                className="px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          {/* Step 4: Title & Description */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Issue Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Deep Pothole outside Indiranagar Metro Station"
                className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Detailed Description</label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explain the severity, risk to commuters, and exact landmark..."
                className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div className="flex items-center gap-4">
              <label className="text-xs font-bold text-slate-700">Urgency:</label>
              <div className="flex gap-2">
                {['MEDIUM', 'HIGH', 'CRITICAL'].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className={`px-3 py-1 text-xs font-bold rounded-lg border transition-all ${
                      priority === p
                        ? p === 'CRITICAL'
                          ? 'bg-red-600 text-white border-red-600 shadow-sm'
                          : p === 'HIGH'
                          ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                          : 'bg-brand-600 text-white border-brand-600 shadow-sm'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 px-6 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow-lg shadow-brand-600/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>{submitting ? 'Submitting & Starting SLA...' : 'Submit Complaint & Start 24h SLA Timer'}</span>
          </button>
        </form>
      )}
    </div>
  );
};
