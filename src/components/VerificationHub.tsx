import React, { useState } from 'react';
import { ShieldAlert, Check, MapPin, Plus, X, ClipboardList, Shield, TreeDeciduous, Languages, Loader2 } from 'lucide-react';
import { CivicIncident } from '../types';
import { MyReportsHub } from './MyReportsHub';

interface VerificationHubProps {
  incidents: CivicIncident[];
  currentUserId: string;
  verifyIncident: (id: string) => void;
  handleVerifyResolution: (id: string, isAgree: boolean) => void;
  setSelectedImage: (url: string | null) => void;
  onViewOnMap: (incident: CivicIncident) => void;
  onDeleteIncident: (id: string) => void;
  onRetract: (id: string) => void;
  onSimulateBatch: (id: string, type: 'agree' | 'disagree', count: number) => void;
  userCredits: number;
  setUserCredits: React.Dispatch<React.SetStateAction<number>>;
  myReportedIds: string[];
  setMyReportedIds: React.Dispatch<React.SetStateAction<string[]>>;
  initialTab?: 'community' | 'my_reports';
  onTabSwitch?: (tab: 'community' | 'my_reports') => void;
}

export const VerificationHub: React.FC<VerificationHubProps> = ({
  incidents,
  currentUserId,
  verifyIncident,
  handleVerifyResolution,
  setSelectedImage,
  onViewOnMap,
  onDeleteIncident,
  onRetract,
  onSimulateBatch,
  userCredits,
  setUserCredits,
  myReportedIds,
  setMyReportedIds,
  initialTab = 'community',
  onTabSwitch,
}) => {
  const isHindi = localStorage.getItem('appLanguage') === 'hi';
  const lh = (en: string, hi: string) => isHindi ? hi : en;

  const [activeTab, setActiveTab] = useState<'community' | 'my_reports'>(initialTab);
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

  const isDummyId = (id: string) => {
    const dummyPatterns = ['INC-2026-E-DUMMY', 'INC-2026-FINAL-VERIFY', 'INC-2026-COMMUNITY-TRUST', 'INC-2026-I', 'INC-H2O', 'INC-2026-R', 'INC-2026-TREE'];
    return dummyPatterns.some(p => id.startsWith(p));
  };
  const verificationList = incidents.filter(i => 
    (i.status === 'Awaiting Verification' || i.status === 'Resolved') && 
    i.reportedBy !== currentUserId && 
    !i.verifiedBy?.includes(currentUserId) &&
    !i.retracted &&
    !isDummyId(i.id)
  );

  return (
    <div className="px-6 py-4 space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">{lh('Verification Hub', 'सत्यापन केंद्र')}</h2>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{lh('Community Trust Engine', 'सामुदायिक विश्वास इंजन')}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex p-1 bg-slate-100 rounded-2xl">
        <button
          onClick={() => {
            setActiveTab('community');
            if (onTabSwitch) onTabSwitch('community');
          }}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
            activeTab === 'community' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'
          }`}
        >
          <Shield className="w-3.5 h-3.5" />
          {lh('Community', 'समुदाय')}
        </button>
      </div>

      <div className="space-y-4">
        <p className="text-xs text-slate-500 font-medium leading-relaxed">
          Neighborhood reports require <span className="text-indigo-600 font-bold">10 verifications</span> or <span className="text-emerald-600 font-bold">resolution audits</span> before being finalized.
        </p>
        
        <div className="space-y-3 pt-2">
          {verificationList.length === 0 ? (
            <div className="bg-slate-50 border-2 border-dashed border-slate-200 p-12 rounded-[32px] flex flex-col items-center gap-3 text-center">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-300 shadow-sm">
                <Check className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-slate-400">All neighborhood reports are fully verified!</p>
            </div>
          ) : (
            verificationList.map(inc => {
              const isResolved = inc.status === 'Resolved';
              const isReporter = inc.reportedBy === currentUserId;
              const isTree = inc.isTreePlantation;
              
              const borderClass = isTree
                ? 'border-emerald-250 bg-emerald-50/15 ring-1 ring-emerald-50'
                : isResolved
                  ? 'border-emerald-100 ring-1 ring-emerald-50'
                  : 'border-slate-200';
              
              return (
              <div key={inc.id} className={`bg-white border p-5 rounded-[28px] shadow-sm space-y-4 transition-all ${borderClass}`}>
                <div className="flex justify-between items-start">
                  <div className="flex-1 pr-4">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-[10px] font-mono font-black text-slate-300">#{inc.id}</span>
                      {isTree ? (
                        <span className="flex items-center gap-1 text-[8px] font-black bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full uppercase tracking-widest border border-emerald-200">
                          <TreeDeciduous className="w-2.5 h-2.5" /> Tree Audit
                        </span>
                      ) : isResolved ? (
                        <span className="text-[8px] font-bold bg-emerald-50 text-emerald-600 px-1.5 py-0.5 rounded-full uppercase tracking-widest border border-emerald-100">Fix Verification</span>
                      ) : (
                        <span className="text-[8px] font-bold bg-amber-50 text-amber-600 px-1.5 py-0.5 rounded-full uppercase tracking-widest border border-amber-100">Issue Verification</span>
                      )}
                    </div>
                    <h4 className="text-sm font-black text-slate-900 leading-tight">
                      {translatedReports[inc.id]?.title || inc.title}
                    </h4>
                    <div className="flex items-center gap-1.5 mt-1">
                      <MapPin className="w-3 h-3 text-slate-300" />
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">{inc.ward}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className={`text-lg font-black leading-none ${isTree || isResolved ? 'text-emerald-600' : 'text-indigo-600'}`}>
                      {isResolved ? (inc.neighborVerificationCount || 0) : (inc.verificationCount || 0)}/10
                    </div>
                    <div className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                      {isResolved ? 'Audit Net' : 'Trusted'}
                    </div>
                  </div>
                </div>

                {/* Description Narrative with Dynamic Translation Button */}
                <div className="bg-slate-50 border border-slate-100 p-3.5 rounded-2xl space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="text-[8px] font-mono font-bold text-slate-400 uppercase tracking-widest block">Issue Description</span>
                    
                    {translatingId === inc.id ? (
                      <span className="flex items-center gap-1 text-[8px] font-mono font-bold text-indigo-500 uppercase">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        {lh('Translating...', 'अनुवाद हो रहा है...')}
                      </span>
                    ) : translatedReports[inc.id] ? (
                      <button
                        onClick={() => {
                          const newTrans = { ...translatedReports };
                          delete newTrans[inc.id];
                          setTranslatedReports(newTrans);
                        }}
                        className="flex items-center gap-1 text-[8px] font-mono font-bold text-indigo-600 hover:text-indigo-800 uppercase cursor-pointer bg-indigo-50/50 px-1.5 py-0.5 rounded-md border-0"
                      >
                        <Languages className="w-3 h-3" />
                        {lh('Show Original', 'मूल दिखाएं')}
                      </button>
                    ) : (
                      <button
                        onClick={() => handleTranslate(
                          inc.id, 
                          inc.title, 
                          inc.description || '', 
                          isHindi ? 'hi' : 'en'
                        )}
                        className="flex items-center gap-1 text-[8px] font-mono font-bold text-indigo-500 hover:text-indigo-700 uppercase cursor-pointer bg-indigo-50/30 px-1.5 py-0.5 rounded-md border-0"
                      >
                        <Languages className="w-3 h-3" />
                        {isHindi ? 'हिंदी में अनुवाद (AI)' : 'Translate to English (AI)'}
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed font-sans">
                    {translatedReports[inc.id]?.description || inc.description || lh('No details provided.', 'कोई विवरण प्रदान नहीं किया गया।')}
                  </p>
                </div>

                {isResolved && (
                   <div className="grid grid-cols-2 gap-2">
                     {inc.beforeImages && inc.beforeImages.length > 0 && (
                      <div className="space-y-1 cursor-zoom-in" onClick={() => setSelectedImage(inc.beforeImages![0])}>
                         <span className="text-[7px] font-black text-slate-400 uppercase block tracking-tighter">Before</span>
                         <img src={inc.beforeImages[0]} alt="Before" className="rounded-lg w-full h-16 object-cover border border-slate-100 hover:opacity-90 transition-opacity" />
                      </div>
                     )}
                     {inc.resolutionImages && inc.resolutionImages.length > 0 && (
                      <div className="space-y-1 cursor-zoom-in" onClick={() => setSelectedImage(inc.resolutionImages![0])}>
                         <span className="text-[7px] font-black text-emerald-500 uppercase block tracking-tighter">After Fix</span>
                         <img src={inc.resolutionImages[0]} alt="After" className="rounded-lg w-full h-16 object-cover border border-emerald-100 hover:opacity-90 transition-opacity" />
                      </div>
                     )}
                  </div>
                )}

                <div className={`w-full h-1.5 rounded-full overflow-hidden border ${isTree || isResolved ? 'bg-emerald-50 border-emerald-100' : 'bg-slate-50 border-slate-100'}`}>
                  <div 
                    className={`h-full transition-all duration-700 ease-out ${isTree || isResolved ? 'bg-emerald-500' : 'bg-indigo-500'}`} 
                    style={{ width: `${Math.min(100, (Math.abs(isResolved ? (inc.neighborVerificationCount || 0) : (inc.verificationCount || 0)) / 10) * 100)}%` }}
                  ></div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center -space-x-2">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-[8px] font-bold text-slate-400">
                        {String.fromCharCode(65 + i)}
                      </div>
                    ))}
                    <div className="pl-3 text-[9px] font-bold text-slate-400 uppercase tracking-tight">
                      {isResolved ? 'Resolution auditors' : 'Verified by neighbors'}
                    </div>
                  </div>
                  
                    <div className="flex gap-2">
                      {isResolved ? (
                        <>
                          <button 
                            disabled={isReporter || inc.verifiedBy?.includes(currentUserId)}
                            onClick={() => handleVerifyResolution(inc.id, true)}
                            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${
                              isReporter || inc.verifiedBy?.includes(currentUserId)
                              ? 'bg-slate-50 text-slate-300 border border-slate-100 cursor-not-allowed' 
                              : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm active:scale-95'
                            }`}
                          >
                            <Check className="w-3 h-3" />
                            {inc.verifiedBy?.includes(currentUserId) ? 'Agreed' : 'Agree'}
                          </button>
                          <button 
                            disabled={isReporter || inc.verifiedBy?.includes(currentUserId)}
                            onClick={() => handleVerifyResolution(inc.id, false)}
                            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${
                              isReporter || inc.verifiedBy?.includes(currentUserId)
                              ? 'bg-slate-50 text-slate-300 border border-slate-100 cursor-not-allowed' 
                              : 'bg-rose-600 text-white hover:bg-rose-700 shadow-sm active:scale-95'
                            }`}
                          >
                            <X className="w-3 h-3" />
                            {inc.verifiedBy?.includes(currentUserId) ? 'Voted' : 'Disagree'}
                          </button>
                        </>
                      ) : (
                        <>
                          <button 
                            disabled={inc.verifiedBy?.includes(currentUserId) || isReporter}
                            onClick={() => verifyIncident(inc.id, true)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                              inc.verifiedBy?.includes(currentUserId) || isReporter
                              ? 'bg-slate-50 text-slate-300 border border-slate-100 cursor-not-allowed' 
                              : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md shadow-indigo-100 active:scale-95'
                            }`}
                          >
                            {inc.verifiedBy?.includes(currentUserId) ? <Check className="w-3 h-3" /> : (isReporter ? 'Reporter' : <Plus className="w-3 h-3" />)}
                            {inc.verifiedBy?.includes(currentUserId) ? 'Verified' : (isReporter ? 'Cannot Verify' : 'Verify')}
                          </button>
                          <button 
                            disabled={inc.verifiedBy?.includes(currentUserId) || isReporter}
                            onClick={() => verifyIncident(inc.id, false)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                              inc.verifiedBy?.includes(currentUserId) || isReporter
                              ? 'bg-slate-50 text-slate-300 border border-slate-100 cursor-not-allowed' 
                              : 'bg-rose-500 text-white hover:bg-rose-600 shadow-md shadow-rose-100 active:scale-95'
                            }`}
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                </div>
              </div>
            )})
          )}
        </div>
      </div>
    </div>
  );
};
