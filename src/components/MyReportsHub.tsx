import React, { useState, useEffect } from 'react';
import { 
  ClipboardList, 
  Clock, 
  MapPin, 
  Eye, 
  ChevronRight, 
  Trash2, 
  Shield, 
  AlertCircle, 
  ArrowRight, 
  ExternalLink, 
  CheckCircle2,
  Users,
  Building,
  Zap,
  Check,
  AlertTriangle,
  X,
  Languages,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CivicIncident } from '../types';

interface MyReportsHubProps {
  incidents: CivicIncident[];
  onViewOnMap: (incident: CivicIncident) => void;
  onDeleteIncident: (id: string) => void;
  onRetract: (id: string) => void;
  onVerifyResolution: (id: string, isAgree: boolean, rejectionReason?: string, rejectionMedia?: string[]) => void;
  onSimulateBatch: (id: string, type: 'agree' | 'disagree', count: number) => void;
  userCredits?: number;
  setUserCredits?: React.Dispatch<React.SetStateAction<number>>;
  myReportedIds: string[];
  setMyReportedIds: React.Dispatch<React.SetStateAction<string[]>>;
  setSelectedImage: (url: string | null) => void;
  currentUserId?: string;
  t?: (key: string) => string;
}

export function MyReportsHub({ 
  incidents, 
  onViewOnMap, 
  onDeleteIncident,
  onRetract,
  onVerifyResolution,
  onSimulateBatch,
  userCredits = 0,
  setUserCredits,
  myReportedIds,
  setMyReportedIds,
  setSelectedImage,
  currentUserId = 'citizen-user-123',
  t
}: MyReportsHubProps) {
  const translate = t || ((s: string) => s);
  const isHindi = localStorage.getItem('appLanguage') === 'hi';
  const lh = (en: string, hi: string) => isHindi ? hi : en;

  const [translatedReports, setTranslatedReports] = useState<Record<string, { title: string; description: string; lang: 'hi' | 'en' }>>({});
  const [translatingId, setTranslatingId] = useState<string | null>(null);

  const handleTranslate = async (reportId: string, titleText: string, descText: string, targetLang: 'hi' | 'en') => {
    setTranslatingId(reportId);
    try {
      const titleRes = await fetch('/api/gemini/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: titleText, targetLanguage: targetLang })
      });
      const titleData = await titleRes.json();

      const descRes = await fetch('/api/gemini/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: descText, targetLanguage: targetLang })
      });
      const descData = await descRes.json();

      setTranslatedReports(prev => ({
        ...prev,
        [reportId]: {
          title: titleData.translatedText || titleText,
          description: descData.translatedText || descText,
          lang: targetLang
        }
      }));
    } catch (error) {
      console.error("Translation failed:", error);
    } finally {
      setTranslatingId(null);
    }
  };

  const [activeIncidentId, setActiveIncidentId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'closed' | 'verification'>('all');
  const [boostedReports, setBoostedReports] = useState<Record<string, boolean>>({});
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejectionMedia, setRejectionMedia] = useState<string[]>([]);
  const [isSubmittingRejection, setIsSubmittingRejection] = useState(false);

  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    // Simulate file upload for now, converting to base64 for Gemini
    const filesArray = Array.from(files);
    filesArray.forEach((file: File) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setRejectionMedia(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const submitRejection = async (id: string) => {
    if (!rejectionReason.trim()) {
      alert("Please provide a reason for rejecting the resolution.");
      return;
    }
    
    setIsSubmittingRejection(true);
    try {
      await onVerifyResolution(id, false, rejectionReason, rejectionMedia);
      setRejectingId(null);
      setRejectionReason('');
      setRejectionMedia([]);
    } finally {
      setIsSubmittingRejection(false);
    }
  };

  // Filter incidents to show only the user's reported ones, ensuring uniqueness by ID
  const uniqueIncidents = Array.from(new Map(incidents.map(inc => [inc.id, inc])).values());
  
  // Filter out specific dummy/test logs the user wants gone permanently
  const isDummyId = (id: string) => {
    const dummyPatterns = ['INC-2026-E-DUMMY', 'INC-2026-FINAL-VERIFY', 'INC-2026-COMMUNITY-TRUST', 'INC-2026-I', 'INC-H2O', 'INC-2026-R', 'INC-2026-TREE'];
    return dummyPatterns.some(p => id.startsWith(p));
  };
  const filteredReports = uniqueIncidents.filter(inc => myReportedIds.includes(inc.id) && !isDummyId(inc.id));
  
  const myReports = filteredReports.filter(r => {
    if (activeTab === 'pending') return (r.status === 'Awaiting Verification' || r.status === 'Pending' || r.status === 'Dispatched') && !r.retracted;
    if (activeTab === 'closed') return r.status === 'Closed' || r.status === 'Retracted' || r.retracted;
    if (activeTab === 'verification') return r.status === 'Resolved' && !r.retracted;
    return true;
  });

  // Handle priority boosting using credits
  const handleBoost = (id: string) => {
    if (boostedReports[id]) return;
    if (userCredits < 50) {
      alert("You need at least 50 Community Credits to request a supervisor priority speed-up!");
      return;
    }
    
    if (setUserCredits) {
      setUserCredits(prev => prev - 50);
    }
    
    setBoostedReports(prev => ({ ...prev, [id]: true }));
    alert("🚀 Priority Boost Applied! Your report has been escalated to the department supervisor (Cost: 50cr).");
  };

  // Helper to get status color classes
  const getStatusStyle = (status: CivicIncident['status'], retracted?: boolean) => {
    if (retracted) {
      return {
        bg: 'bg-rose-50 text-rose-800 border-rose-200',
        dot: 'bg-rose-500',
        label: translate('Retracted by Citizen')
      };
    }
    switch (status) {
      case 'Awaiting Verification':
        return {
          bg: 'bg-yellow-50 text-yellow-800 border-yellow-200',
          dot: 'bg-yellow-500 animate-pulse',
          label: translate('Awaiting Verification')
        };
      case 'Pending':
        return {
          bg: 'bg-blue-50 text-blue-800 border-blue-200',
          dot: 'bg-blue-500',
          label: translate('In Govt Queue')
        };
      case 'Dispatched':
        return {
          bg: 'bg-indigo-50 text-indigo-800 border-indigo-200',
          dot: 'bg-indigo-500 animate-pulse',
          label: translate('Dispatched')
        };
      case 'Resolved':
        return {
          bg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          dot: 'bg-emerald-500',
          label: translate('Resolved')
        };
      case 'Closed':
        return {
          bg: 'bg-emerald-100 text-emerald-900 border-emerald-300',
          dot: 'bg-emerald-600',
          label: translate('Closed & Verified')
        };
      default:
        return {
          bg: 'bg-slate-50 text-slate-800 border-slate-200',
          dot: 'bg-slate-500',
          label: translate('Logged')
        };
    }
  };

  return (
    <div className="space-y-6 px-1 relative">
      {/* Intro Header */}
      <div className="bg-white border border-slate-100 p-6 rounded-[28px] shadow-xs">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
            <ClipboardList className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-black text-slate-900 uppercase tracking-tight">{translate("Report Tracker")}</h2>
            <p className="text-xs text-slate-550 mt-0.5">{translate("Real-time resolution timeline & citizen transparency hub")}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mt-5 pt-4 border-t border-slate-100">
          <button onClick={() => setActiveTab('all')} className={`p-3 rounded-2xl text-center ${activeTab === 'all' ? 'bg-indigo-100' : 'bg-slate-50/70'}`}>
            <span className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">{translate("All Logged")}</span>
            <span className="text-lg font-black text-slate-850 mt-1 block">{filteredReports.length}</span>
          </button>
          <button onClick={() => setActiveTab('pending')} className={`p-3 rounded-2xl text-center ${activeTab === 'pending' ? 'bg-amber-100' : 'bg-amber-50/70'}`}>
            <span className="block text-[10px] font-mono font-bold text-amber-600 uppercase tracking-wider">{translate("Awaiting Check")}</span>
            <span className="text-lg font-black text-amber-700 mt-1 block">
              {filteredReports.filter(r => (r.status === 'Awaiting Verification' || r.status === 'Pending' || r.status === 'Dispatched') && !r.retracted).length}
            </span>
          </button>
          <button onClick={() => setActiveTab('closed')} className={`p-3 rounded-2xl text-center ${activeTab === 'closed' ? 'bg-emerald-100' : 'bg-emerald-50/70'}`}>
            <span className="block text-[10px] font-mono font-bold text-emerald-600 uppercase tracking-wider">{translate("Closed")}</span>
            <span className="text-lg font-black text-emerald-700 mt-1 block">
              {filteredReports.filter(r => r.status === 'Closed' || r.status === 'Retracted' || r.retracted).length}
            </span>
          </button>
          <button onClick={() => setActiveTab('verification')} className={`p-3 rounded-2xl text-center col-span-3 ${activeTab === 'verification' ? 'bg-rose-100' : 'bg-rose-50/70'}`}>
            <span className="block text-[10px] font-mono font-bold text-rose-600 uppercase tracking-wider">{translate("Awaiting Final Verification")}</span>
            <span className="text-lg font-black text-rose-700 mt-1 block">
              {filteredReports.filter(r => r.status === 'Resolved' && !r.retracted).length}
            </span>
          </button>
        </div>
      </div>

      {/* Main Reports List */}
      <div className="space-y-4">
        {myReports.length > 0 && (
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest px-2">{translate("Active Tracker Board")}</h3>
        )}

        {myReports.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-200 p-8 rounded-[28px] text-center">
            <ClipboardList className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h4 className="text-sm font-bold text-slate-800">{translate("No reported issues found")}</h4>
            <p className="text-xs text-slate-550 mt-1 max-w-xs mx-auto">
              {translate("Any issue you report using the \"Report\" button will automatically appear here with live tracking updates.")}
            </p>
          </div>
        ) : (
          myReports.map((report) => {
            const isExpanded = activeIncidentId === report.id;
            const statusConfig = getStatusStyle(report.status, report.retracted);
            const isBoosted = boostedReports[report.id];

            return (
              <div 
                key={report.id}
                className={`bg-white border transition-all rounded-[28px] overflow-hidden ${
                  isExpanded ? 'border-indigo-300 shadow-md shadow-indigo-50/30' : 'border-slate-150 hover:border-slate-300 shadow-2xs'
                }`}
              >
                {/* Header Row */}
                <div 
                  onClick={() => setActiveIncidentId(isExpanded ? null : report.id)}
                  className="p-5 flex items-start justify-between gap-3 cursor-pointer select-none"
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-wider">{report.id}</span>
                      <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${statusConfig.bg} flex items-center gap-1`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${statusConfig.dot}`} />
                        {statusConfig.label}
                      </span>
                      {isBoosted && (
                        <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-rose-500 text-white border border-rose-400 flex items-center gap-1 animate-pulse">
                          <Zap className="w-2.5 h-2.5 fill-current" />
                          SUPERVISOR ESCALATED
                        </span>
                      )}
                    </div>
                    <h4 className="text-sm font-extrabold text-slate-900 leading-tight truncate">
                      {translatedReports[report.id]?.title || report.title}
                    </h4>
                    <div className="flex items-center gap-1 text-slate-400 text-[10px] font-semibold uppercase">
                      <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                      <span className="truncate">{report.ward}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 self-center shrink-0">
                    <span className="text-[10px] font-mono text-slate-400 font-bold hidden sm:inline">{report.timestamp}</span>
                    <ChevronRight className={`w-5 h-5 text-slate-400 transition-transform duration-300 ${isExpanded ? 'rotate-90 text-indigo-600' : ''}`} />
                  </div>
                </div>

                {/* Expanded Details Panel */}
                {isExpanded && (
                  <div className="px-5 pb-5 pt-1 border-t border-slate-100 bg-slate-50/40 space-y-5 animate-slideDown">
                    
                    {report.status === 'Closed' && (
                      <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl space-y-3">
                        <div className="flex items-center gap-2 text-emerald-800">
                          <CheckCircle2 className="w-4 h-4" />
                          <span className="text-[10px] font-black uppercase tracking-widest">Closed</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                           {report.beforeImages && report.beforeImages.length > 0 && (
                            <div>
                               <span className="text-[8px] font-mono text-emerald-700 uppercase block mb-1">Before</span>
                               <img src={report.beforeImages[0]} alt="Before" className="rounded-lg w-full h-24 object-cover" />
                            </div>
                           )}
                           {report.resolutionImages && report.resolutionImages.length > 0 && (
                            <div>
                               <span className="text-[8px] font-mono text-emerald-700 uppercase block mb-1">After</span>
                               <img src={report.resolutionImages[0]} alt="After" className="rounded-lg w-full h-24 object-cover" />
                            </div>
                           )}
                        </div>
                        <div className="text-[10px] font-mono text-emerald-700">
                          Coordinates: {report.coordinates.x}, {report.coordinates.y}
                        </div>
                      </div>
                    )}

                    {report.status === 'Resolved' && (
                      <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-emerald-800">
                            <CheckCircle2 className="w-4 h-4" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Resolution Final Verification</span>
                          </div>
                          <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                            {report.neighborVerificationCount || 0} / 10 Net Votes
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-2">
                           {report.beforeImages && report.beforeImages.length > 0 && (
                            <div className="cursor-zoom-in" onClick={() => setSelectedImage(report.beforeImages![0])}>
                               <span className="text-[7px] font-black text-slate-400 uppercase block mb-1 tracking-tighter">Reported Issue</span>
                               <img src={report.beforeImages[0]} alt="Before" className="rounded-lg w-full h-16 object-cover border border-emerald-100 hover:opacity-90 transition-opacity" />
                            </div>
                           )}
                           {report.resolutionImages && report.resolutionImages.length > 0 && (
                            <div className="cursor-zoom-in" onClick={() => setSelectedImage(report.resolutionImages![0])}>
                               <span className="text-[7px] font-black text-emerald-500 uppercase block mb-1 tracking-tighter">Fixed Asset</span>
                               <img src={report.resolutionImages[0]} alt="After" className="rounded-lg w-full h-16 object-cover border border-emerald-100 hover:opacity-90 transition-opacity" />
                            </div>
                           )}
                        </div>

                        <div className="space-y-3">
                          <div className="flex gap-2">
                            <button
                              onClick={() => onVerifyResolution(report.id, true)}
                              disabled={report.reportedBy !== currentUserId && report.verifiedBy?.includes(currentUserId)}
                              className={`flex-1 text-white text-[10px] font-black uppercase tracking-widest px-3 py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm ${
                                report.reportedBy !== currentUserId && report.verifiedBy?.includes(currentUserId)
                                  ? 'bg-slate-300 cursor-not-allowed'
                                  : 'bg-emerald-600 hover:bg-emerald-700'
                              }`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              {report.reportedBy === currentUserId ? "Approve & Close" : "Agree"}
                            </button>
                            <button
                              onClick={() => {
                                setRejectingId(report.id);
                                setRejectionReason('');
                                setRejectionMedia([]);
                              }}
                              disabled={report.reportedBy !== currentUserId && report.verifiedBy?.includes(currentUserId)}
                              className={`flex-1 text-white text-[10px] font-black uppercase tracking-widest px-3 py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm ${
                                report.reportedBy !== currentUserId && report.verifiedBy?.includes(currentUserId)
                                  ? 'bg-slate-300 cursor-not-allowed'
                                  : 'bg-rose-600 hover:bg-rose-700'
                              }`}
                            >
                              <AlertTriangle className="w-3.5 h-3.5" />
                              {report.reportedBy === currentUserId ? "Reject Resolution" : "Disagree"}
                            </button>
                          </div>

                          {rejectingId === report.id && (
                            <motion.div 
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="mt-4 p-4 bg-white border border-rose-100 rounded-2xl shadow-sm space-y-4"
                            >
                              <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Rejection Reasoning</label>
                                <textarea
                                  value={rejectionReason}
                                  onChange={(e) => setRejectionReason(e.target.value)}
                                  placeholder="Explain why this resolution is unsatisfactory or incomplete..."
                                  className="w-full h-24 p-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none transition-all resize-none"
                                />
                              </div>

                              <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Evidence (Photo/Video)</label>
                                <div className="flex flex-wrap gap-2">
                                  {rejectionMedia.map((media, idx) => (
                                    <div key={idx} className="relative w-16 h-16 rounded-lg overflow-hidden border border-slate-200">
                                      <img src={media} className="w-full h-full object-cover" />
                                      <button 
                                        onClick={() => setRejectionMedia(prev => prev.filter((_, i) => i !== idx))}
                                        className="absolute top-0.5 right-0.5 bg-rose-500 text-white rounded-full p-0.5"
                                      >
                                        <Trash2 className="w-2.5 h-2.5" />
                                      </button>
                                    </div>
                                  ))}
                                  <label className="w-16 h-16 rounded-lg border-2 border-dashed border-slate-200 flex items-center justify-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50 transition-all">
                                    <Zap className="w-5 h-5 text-slate-300" />
                                    <input type="file" multiple accept="image/*,video/*" className="hidden" onChange={handleMediaUpload} />
                                  </label>
                                </div>
                              </div>

                              <div className="flex gap-2 pt-2">
                                <button
                                  disabled={isSubmittingRejection}
                                  onClick={() => submitRejection(report.id)}
                                  className="flex-1 bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-black uppercase tracking-widest py-3 rounded-xl flex items-center justify-center gap-2 shadow-md shadow-rose-100 disabled:opacity-50"
                                >
                                  {isSubmittingRejection ? (
                                    <span className="flex items-center gap-2">
                                      <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                      AI Analyzing...
                                    </span>
                                  ) : (
                                    "Submit for AI Re-Evaluation"
                                  )}
                                </button>
                                <button
                                  onClick={() => setRejectingId(null)}
                                  className="bg-slate-100 hover:bg-slate-200 text-slate-600 text-[10px] font-black uppercase tracking-widest px-4 rounded-xl transition-all"
                                >
                                  Cancel
                                </button>
                              </div>
                            </motion.div>
                          )}
                          
                          <div className="w-full bg-slate-200/50 h-1.5 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full transition-all duration-700 ${ (report.neighborVerificationCount || 0) >= 0 ? 'bg-emerald-500' : 'bg-rose-500' }`} 
                              style={{ 
                                width: `${Math.min(100, (Math.abs(report.neighborVerificationCount || 0) / 10) * 100)}%`,
                                marginLeft: (report.neighborVerificationCount || 0) >= 0 ? '0' : 'auto'
                              }}
                            />
                          </div>
                          <p className="text-[9px] text-slate-500 text-center italic">
                            {report.reportedBy === currentUserId 
                              ? "As the reporter, your decision immediately closes or re-opens the issue." 
                              : "10 net neighborhood votes required to auto-close or re-evaluate."}
                          </p>
                          
                          {/* Dev simulation buttons */}
                          <div className="bg-slate-100 p-2 rounded-xl flex gap-2 justify-center">
                             <button
                              onClick={() => onSimulateBatch(report.id, 'agree', 1)}
                              className="text-[8px] font-mono font-bold text-slate-600 uppercase bg-white px-2 py-1 rounded"
                            >
                              Dev: +1 Agree
                            </button>
                            <button
                              onClick={() => onSimulateBatch(report.id, 'disagree', 1)}
                              className="text-[8px] font-mono font-bold text-slate-600 uppercase bg-white px-2 py-1 rounded"
                            >
                              Dev: +1 Disagree
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                    
                     {/* Description & Photo */}
                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-[8px] font-mono font-bold text-slate-400 uppercase tracking-widest block">Issue Description</span>
                          
                          {/* Translating / Translate Button */}
                          {translatingId === report.id ? (
                            <span className="flex items-center gap-1 text-[8px] font-mono font-bold text-indigo-500 uppercase">
                              <Loader2 className="w-3 h-3 animate-spin" />
                              {lh('Translating...', 'अनुवाद हो रहा है...')}
                            </span>
                          ) : translatedReports[report.id] ? (
                            <button
                              onClick={() => {
                                const newTrans = { ...translatedReports };
                                delete newTrans[report.id];
                                setTranslatedReports(newTrans);
                              }}
                              className="flex items-center gap-1 text-[8px] font-mono font-bold text-indigo-600 hover:text-indigo-800 uppercase cursor-pointer bg-indigo-50/50 px-1.5 py-0.5 rounded-md"
                            >
                              <Languages className="w-3 h-3" />
                              {lh('Show Original', 'मूल दिखाएं')}
                            </button>
                          ) : (
                            <button
                              onClick={() => handleTranslate(
                                report.id, 
                                report.title, 
                                report.description, 
                                isHindi ? 'hi' : 'en'
                              )}
                              className="flex items-center gap-1 text-[8px] font-mono font-bold text-indigo-500 hover:text-indigo-700 uppercase cursor-pointer bg-indigo-50/30 px-1.5 py-0.5 rounded-md"
                            >
                              <Languages className="w-3 h-3" />
                              {isHindi ? 'हिंदी में अनुवाद (AI)' : 'Translate to English (AI)'}
                            </button>
                          )}
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed font-sans">
                          {translatedReports[report.id]?.description || report.description}
                        </p>
                      </div>

                      {report.photoUrl && (
                        <div className="relative rounded-2xl overflow-hidden aspect-video max-h-48 border border-slate-150 bg-slate-100">
                          {report.photoUrl.startsWith('preset:') ? (
                            <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 to-slate-900 flex flex-col items-center justify-center p-4 text-center text-white">
                              <span className="text-[10px] font-mono font-bold text-indigo-300">📷 SATELLITE PRESET SNAPSHOT</span>
                              <span className="text-xs font-black mt-1 uppercase">{report.photoUrl.split(':')[1]}</span>
                            </div>
                          ) : (
                            <img src={report.photoUrl} alt="Report Attachment" className="w-full h-full object-cover" />
                          )}
                        </div>
                      )}
                    </div>

                    {/* Progress Timeline Tracker */}
                    <div className="bg-white border border-slate-150 p-4 rounded-2xl space-y-4">
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-2">Live Resolution Stepper</span>
                      
                      <div className="relative pl-6 space-y-5 border-l-2 border-slate-150">
                        {/* Step 1: Logged */}
                        <div className="relative">
                          <span className="absolute -left-[31px] top-0 w-4.5 h-4.5 rounded-full bg-emerald-500 border-4 border-white flex items-center justify-center text-white">
                            <CheckCircle2 className="w-3.5 h-3.5 stroke-[3]" />
                          </span>
                          <div>
                            <h5 className="text-[11px] font-extrabold text-slate-900 uppercase">1. Logged & Analyzed</h5>
                            <p className="text-[10px] text-slate-500 font-medium leading-relaxed mt-0.5">
                              Incident securely broadcasted to Ward District Nodes. AI routed risk profile to department queue.
                            </p>
                          </div>
                        </div>

                        {/* Step 2: Community Verification */}
                        <div className="relative">
                          {report.status !== 'Awaiting Verification' ? (
                            <span className="absolute -left-[31px] top-0 w-4.5 h-4.5 rounded-full bg-emerald-500 border-4 border-white flex items-center justify-center text-white">
                              <CheckCircle2 className="w-3.5 h-3.5 stroke-[3]" />
                            </span>
                          ) : (
                            <span className="absolute -left-[31px] top-0 w-4.5 h-4.5 rounded-full bg-amber-400 border-4 border-white flex items-center justify-center text-white animate-pulse" />
                          )}
                          <div>
                            <h5 className="text-[11px] font-extrabold text-slate-900 uppercase">2. Neighbor Verification</h5>
                            <p className="text-[10px] text-slate-500 font-medium leading-relaxed mt-0.5">
                              {report.status !== 'Awaiting Verification' 
                                ? "Verified! Reached trust threshold of 10 verification endorsements from local residents." 
                                : `Pending. Currently has ${report.verificationCount}/10 neighbor endorsements. Required to route to official agency queue.`}
                            </p>
                            {report.status === 'Awaiting Verification' && (
                              <div className="mt-2 bg-amber-50/50 border border-amber-100 p-2.5 rounded-xl">
                                <div className="flex items-center justify-between text-[9px] font-mono font-bold text-amber-700 mb-1">
                                  <span>COMMUNITY VERIFICATION PROGRESS</span>
                                  <span>{report.verificationCount || 0}/10 Votes</span>
                                </div>
                                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                  <div 
                                    className="bg-amber-400 h-full rounded-full transition-all duration-500" 
                                    style={{ width: `${Math.min(100, ((report.verificationCount || 0) / 10) * 100)}%` }}
                                  />
                                </div>
                                <p className="text-[9px] text-slate-400 font-medium mt-1">
                                  💡 Go to the <span className="font-extrabold text-indigo-600">Verification Hub</span> on the dashboard to view and upvote other neighbor reports!
                                </p>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Step 3: Governance Allocation */}
                        <div className="relative">
                          {['Dispatched', 'Resolved'].includes(report.status) ? (
                            <span className="absolute -left-[31px] top-0 w-4.5 h-4.5 rounded-full bg-emerald-500 border-4 border-white flex items-center justify-center text-white">
                              <CheckCircle2 className="w-3.5 h-3.5 stroke-[3]" />
                            </span>
                          ) : report.status === 'Pending' ? (
                            <span className="absolute -left-[31px] top-0 w-4.5 h-4.5 rounded-full bg-blue-500 border-4 border-white animate-pulse" />
                          ) : (
                            <span className="absolute -left-[31px] top-0 w-4.5 h-4.5 rounded-full bg-slate-200 border-4 border-white" />
                          )}
                          <div>
                            <h5 className="text-[11px] font-extrabold text-slate-900 uppercase">3. Ward Agency Allocation</h5>
                            <p className="text-[10px] text-slate-500 font-medium leading-relaxed mt-0.5">
                              {report.status === 'Resolved' || report.status === 'Dispatched'
                                ? `Assigned to: ${report.targetOffices && report.targetOffices.length > 0 ? report.targetOffices.join(', ') : 'Central Municipal Response Unit'}.`
                                : report.status === 'Pending'
                                ? "In Official Queue. Ward supervisor is assigning engineers and resources to dispatch repair crews."
                                : "Awaiting verification threshold before auto-routing to appropriate government department."}
                            </p>
                          </div>
                        </div>

                        {/* Step 4: Work & Resolution */}
                        <div className="relative">
                          {report.status === 'Resolved' ? (
                            <span className="absolute -left-[31px] top-0 w-4.5 h-4.5 rounded-full bg-emerald-500 border-4 border-white flex items-center justify-center text-white">
                              <CheckCircle2 className="w-3.5 h-3.5 stroke-[3]" />
                            </span>
                          ) : report.status === 'Dispatched' ? (
                            <span className="absolute -left-[31px] top-0 w-4.5 h-4.5 rounded-full bg-indigo-500 border-4 border-white animate-pulse" />
                          ) : (
                            <span className="absolute -left-[31px] top-0 w-4.5 h-4.5 rounded-full bg-slate-200 border-4 border-white" />
                          )}
                          <div>
                            <h5 className="text-[11px] font-extrabold text-slate-900 uppercase">4. Action & Resolution</h5>
                            <p className="text-[10px] text-slate-500 font-medium leading-relaxed mt-0.5">
                              {report.status === 'Resolved'
                                ? "Resolved! Work completed successfully and closed by administrative audit supervisor."
                                : report.status === 'Dispatched'
                                ? "Undergoing active site repair. Crew and heavy assets are deployed on site."
                                : "Resolution step will trigger once department dispatch is fully initiated."}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Gemini Smart Routing recommendations */}
                    {report.aiAnalysis && (
                      <div className="bg-indigo-50/40 border border-indigo-100 p-3.5 rounded-2xl space-y-2">
                        <div className="flex items-center gap-1.5">
                          <Shield className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
                          <span className="text-[9px] font-black text-indigo-700 uppercase tracking-widest">Smart Routing Profile</span>
                        </div>
                        <p className="text-[11px] text-slate-700 leading-relaxed font-sans font-medium">
                          {report.aiAnalysis.reason}
                        </p>
                        {report.aiAnalysis.precautions && report.aiAnalysis.precautions.length > 0 && (
                          <div className="mt-1">
                            <span className="text-[8px] font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">Safety Actions Requested:</span>
                            <ul className="list-disc list-inside text-[10px] text-slate-600 font-semibold space-y-0.5 pl-0.5">
                              {report.aiAnalysis.precautions.map((s, idx) => (
                                <li key={idx} className="line-clamp-1">{s}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Interactive CTA buttons */}
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        onClick={() => onViewOnMap(report)}
                        className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 hover:border-slate-300 text-[10px] font-black uppercase tracking-widest px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                      >
                        <Eye className="w-3.5 h-3.5 text-slate-400" />
                        {translate("Locate on Map")}
                      </button>

                      {report.status !== 'Resolved' && report.status !== 'Retracted' && report.status !== 'Closed' && (
                        <button
                          onClick={() => onRetract(report.id)}
                          className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[10px] font-black uppercase tracking-widest px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          {translate("Retract Issue")}
                        </button>
                      )}


                      {report.status !== 'Resolved' && report.status !== 'Retracted' && report.status !== 'Closed' && (
                        <button
                          onClick={() => handleBoost(report.id)}
                          disabled={isBoosted}
                          className={`text-[10px] font-black uppercase tracking-widest px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer border ${
                            isBoosted 
                              ? 'bg-rose-50 text-rose-500 border-rose-200 cursor-not-allowed opacity-80' 
                              : 'bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-500 hover:shadow-md'
                          }`}
                        >
                          <Zap className={`w-3.5 h-3.5 ${isBoosted ? 'text-rose-500' : 'text-amber-300 fill-amber-300 animate-pulse'}`} />
                          {isBoosted ? translate('Priority Escalated') : translate('Supervisor Speed-up (50cr)')}
                        </button>
                      )}
                    </div>

                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
