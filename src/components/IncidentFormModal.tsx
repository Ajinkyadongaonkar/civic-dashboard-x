import React from 'react';
import { X, Check, Camera, Send, MapPin, Compass, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { DEMO_PHOTOS } from '../data';

export const DEFAULT_OFFICES = [
  "City Mayor's Office",
  "Department of Transportation",
  "Municipal Waste & Sanitation",
  "Bureau of Streetlights & Power",
  "Environmental Protection Agency",
  "Public Safety & Dispatch",
  "Parks & Recreation Authority",
  "Urban Planning & Zoning Board"
];

interface IncidentFormModalProps {
  isModal?: boolean;
  modalOpen: boolean;
  setModalOpen: (open: boolean) => void;
  cameraActive: boolean;
  capturedImage: string | null;
  setCapturedImage: (img: string | null) => void;
  photoPresetIndex: number;
  reportTitle: string;
  setReportTitle: (title: string) => void;
  reportCategory: 'Roads & Infrastructure' | 'Waste Management' | 'Streetlights & Utilities' | 'Greenery & Environment' | 'Public Safety & Welfare' | 'Animal Welfare & Safety' | 'Other';
  setReportCategory: (cat: 'Roads & Infrastructure' | 'Waste Management' | 'Streetlights & Utilities' | 'Greenery & Environment' | 'Public Safety & Welfare' | 'Animal Welfare & Safety' | 'Other') => void;
  reportWard: string;
  setReportWard: (ward: string) => void;
  reportDesc: string;
  setReportDesc: (desc: string) => void;
  reportSeverity: 'Low' | 'Medium' | 'High';
  setReportSeverity: (sev: 'Low' | 'Medium' | 'High') => void;
  handleCreateReport: (e: React.FormEvent) => void;
  startCamera: () => void;
  stopCamera: () => void;
  capturePhoto: () => void;
  selectMockPreset: (idx: number) => void;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  reportTargetOffices: string[];
  setReportTargetOffices: (offices: string[]) => void;
  isAnalyzing?: boolean;
}

export const IncidentFormModal: React.FC<IncidentFormModalProps> = ({
  isModal = true,
  modalOpen,
  setModalOpen,
  cameraActive,
  capturedImage,
  setCapturedImage,
  photoPresetIndex,
  reportTitle,
  setReportTitle,
  reportCategory,
  setReportCategory,
  reportWard,
  setReportWard,
  reportDesc,
  setReportDesc,
  reportSeverity,
  setReportSeverity,
  handleCreateReport,
  startCamera,
  stopCamera,
  capturePhoto,
  selectMockPreset,
  videoRef,
  reportTargetOffices,
  setReportTargetOffices,
  isAnalyzing = false,
}) => {
  const [isDetecting, setIsDetecting] = React.useState(false);

  const detectGPS = () => {
    setIsDetecting(true);
    if (!navigator.geolocation) {
      setReportWard('Geolocation not supported');
      setIsDetecting(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coordsStr = `${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}`;
        setReportWard(coordsStr);
        setIsDetecting(false);
      },
      (err) => {
        setReportWard('Error: ' + err.message);
        setIsDetecting(false);
      }
    );
  };

  const handleOfficeToggle = (office: string) => {
    if (reportTargetOffices.includes(office)) {
      setReportTargetOffices(reportTargetOffices.filter(o => o !== office));
    } else {
      if (reportTargetOffices.length < 2) {
        setReportTargetOffices([...reportTargetOffices, office]);
      } else {
        setReportTargetOffices([reportTargetOffices[1], office]);
      }
    }
  };

  const content = (
    <div 
      className={`${isModal ? 'bg-white rounded-t-[32px] border-t border-slate-205 w-full max-h-[85%] shadow-2xl overflow-y-auto flex flex-col relative z-50' : 'bg-white w-full flex flex-col relative custom-font-sans'}`}
      id={isModal ? "report-modal-content" : "report-tab-content"}
    >
      
      {isAnalyzing && (
        <div className="absolute inset-0 bg-white/95 backdrop-blur-sm z-[100] flex flex-col items-center justify-center p-8 text-center animate-fadeIn min-h-[350px]">
          <div className="relative mb-6">
            <div className="w-16 h-16 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Compass className="w-6 h-6 text-indigo-600 animate-pulse" />
            </div>
          </div>
          <h3 className="text-xs font-black text-slate-800 tracking-[0.2em] uppercase mb-2">Analyzing with Gemini AI</h3>
          <p className="text-[11px] text-slate-500 max-w-xs font-medium leading-relaxed">
            Gemini is classifying the severity, mapping the issue to municipal agencies, and selecting optimal safety suggestions...
          </p>
          <div className="mt-4 flex gap-1 items-center justify-center">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-bounce [animation-delay:-0.3s]" />
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-bounce [animation-delay:-0.15s]" />
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-bounce" />
          </div>
        </div>
      )}
      
      {isModal && (
        <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto my-3 shrink-0" />
      )}

      {/* Form Title */}
      <div className={`px-6 pb-2 ${isModal ? 'border-b border-slate-100 pt-1' : 'pt-8'} flex items-center justify-between shrink-0`}>
        <div>
          <h3 className="font-black text-slate-900 text-sm tracking-tight uppercase">
            Report a Civic Issue
          </h3>
        </div>
        
        {isModal && (
          <button
            type="button"
            onClick={() => {
              stopCamera();
              setModalOpen(false);
            }}
            className="p-2 bg-slate-50 hover:bg-slate-100 rounded-xl text-slate-400 hover:text-slate-600 transition-all cursor-pointer active:scale-90 border border-slate-100 shadow-sm"
            id="close-modal-btn"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <form onSubmit={handleCreateReport} className={`p-6 ${isModal ? 'space-y-6' : 'space-y-10'} flex-grow pb-16`}>
        
        {/* SECTION 1: Visual Evidence */}
        <div className="space-y-4">
          {!isModal && (
            <div className="flex items-center gap-3 mb-2">
              <div className="w-1.5 h-5 bg-indigo-600 rounded-full shadow-[0_0_8px_rgba(79,70,229,0.3)]" />
              <h4 className="text-[12px] font-black text-slate-800 uppercase tracking-widest">Photo Evidence</h4>
            </div>
          )}
          <div className="space-y-2">
            
            {cameraActive ? (
              <div className="relative rounded-[24px] overflow-hidden bg-slate-950 text-white min-h-[240px] h-[240px] flex flex-col items-center justify-center border border-slate-800 shadow-2xl" id="camera-active-zone">
                {/* Target reticle */}
                <div className="absolute inset-0 flex items-center justify-center opacity-30 pointer-events-none z-10">
                  <div className="w-16 h-16 border-2 border-teal-400 rounded-full flex items-center justify-center">
                    <div className="w-1 h-1 bg-teal-400 rounded-full" />
                  </div>
                  <div className="absolute w-24 h-px bg-teal-400/30" />
                  <div className="absolute w-px h-24 bg-teal-400/30" />
                </div>

                <div className="absolute top-4 left-4 text-[8px] font-mono bg-emerald-500/10 backdrop-blur-md text-emerald-400 px-3 py-1.5 rounded-full z-15 flex items-center gap-2 border border-emerald-500/20 shadow-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse block shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                  <span className="font-bold tracking-widest">CAMERA FEED ACTIVE</span>
                </div>

                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover relative z-0" />

                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between z-20">
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="bg-white/10 backdrop-blur-xl text-white text-[10px] font-black py-2.5 px-5 rounded-2xl cursor-pointer active:scale-95 border border-white/20 transition-all hover:bg-white/20"
                  >
                    DISCONNECT
                  </button>
                  <button
                    type="button"
                    onClick={capturePhoto}
                    className="bg-emerald-500 hover:bg-emerald-400 text-white font-black text-[10px] font-mono py-3 px-6 rounded-2xl flex items-center gap-2 transition-all cursor-pointer active:scale-95 shadow-xl shadow-emerald-500/30"
                  >
                    <Check className="w-4 h-4" /> CAPTURE_FRAME
                  </button>
                </div>
              </div>
            ) : capturedImage ? (
              <div className="relative rounded-[24px] overflow-hidden border border-slate-200 h-[220px] bg-slate-950 text-white shadow-xl group" id="captured-preview">
                {capturedImage.startsWith('preset:') ? (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-slate-50 relative overflow-hidden">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.03),transparent)]" />
                    <div className="p-5 bg-white rounded-[20px] shadow-sm mb-4 border border-slate-100 relative z-10 transition-transform group-hover:scale-110 duration-500">
                      <Camera className="w-8 h-8 text-indigo-500/60" />
                    </div>
                    <p className="text-[12px] font-black text-slate-800 uppercase tracking-widest relative z-10">
                      PRESET_ENTITY_{DEMO_PHOTOS.find(p => `preset:${p.id}` === capturedImage)?.id}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1 font-bold font-mono relative z-10">
                      {DEMO_PHOTOS.find(p => `preset:${p.id}` === capturedImage)?.label.toUpperCase()}
                    </p>
                  </div>
                ) : (
                  <img src={capturedImage} alt="Captured preview" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                <div className="absolute bottom-4 left-4 right-4 flex gap-2 z-15 transform translate-y-2 group-hover:translate-y-0 transition-transform">
                  <button
                    type="button"
                    onClick={() => setCapturedImage(null)}
                    className="flex-1 text-[10px] font-black bg-white/10 hover:bg-rose-500 backdrop-blur-md text-white py-3 rounded-2xl transition-all cursor-pointer border border-white/20 active:scale-95"
                  >
                    DISCARD
                  </button>
                  <button
                    type="button"
                    onClick={startCamera}
                    className="flex-1 text-[10px] font-black bg-white/10 hover:bg-teal-500 backdrop-blur-md text-white py-3 rounded-2xl transition-all cursor-pointer border border-white/20 shadow-lg active:scale-95"
                  >
                    RETAKE
                  </button>
                </div>
              </div>
            ) : (
              <div className="border-2 border-dashed border-slate-200 rounded-[24px] bg-slate-50/50 p-10 flex flex-col items-center justify-center text-center space-y-6 transition-colors hover:border-indigo-200 group">
                <div className="p-4 bg-white rounded-2xl border border-slate-100 text-slate-300 shadow-sm transition-all group-hover:text-indigo-400 group-hover:shadow-md">
                  <Camera className="w-8 h-8 stroke-[1.5]" />
                </div>
                <div className="space-y-1">
                  <p className="text-[13px] font-black text-slate-800 tracking-tight">No image attached</p>
                </div>

                {/* Presets flex list */}
                <div className="flex gap-2 w-full justify-center flex-wrap px-2">
                  {DEMO_PHOTOS.map((ph, idx) => (
                    <button
                      key={ph.id}
                      type="button"
                      onClick={() => selectMockPreset(idx)}
                      className={`py-2 px-4 rounded-xl text-[10px] font-black font-mono border transition-all truncate text-ellipsis max-w-[140px] shadow-sm ${
                        photoPresetIndex === idx 
                          ? 'bg-slate-900 text-white border-slate-900 shadow-lg shadow-slate-200' 
                          : 'bg-white border-slate-200 text-slate-500 hover:border-indigo-300 hover:text-indigo-600'
                      }`}
                    >
                      {ph.label.toUpperCase()}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-4 w-full max-w-[240px]">
                  <div className="h-px bg-slate-200 flex-1" />
                  <span className="text-[10px] font-mono text-slate-400 font-black tracking-widest opacity-40">OR</span>
                  <div className="h-px bg-slate-200 flex-1" />
                </div>

                <button
                  type="button"
                  onClick={startCamera}
                  className="py-4 px-8 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-[11px] font-black tracking-[0.15em] cursor-pointer active:scale-95 transition-all uppercase shadow-xl shadow-indigo-100 flex items-center gap-3"
                >
                  <Camera className="w-4 h-4" /> Launch Viewfinder
                </button>
              </div>
            )}
          </div>
        </div>

        {/* SECTION 2: Issue Details */}
        <div className="space-y-6 pt-4">
          {!isModal && (
            <div className="flex items-center gap-3 mb-2">
              <div className="w-1.5 h-5 bg-indigo-600 rounded-full shadow-[0_0_8px_rgba(79,70,229,0.3)]" />
              <h4 className="text-[12px] font-black text-slate-800 uppercase tracking-widest">Report Details</h4>
            </div>
          )}
          
          <div className="space-y-2">
            <label className="block text-[10px] font-mono font-black text-slate-400 uppercase tracking-[0.2em] pl-1 leading-none">Report Title</label>
            <input 
              type="text" 
              required
              value={reportTitle}
              onChange={(e) => setReportTitle(e.target.value)}
              placeholder="Give your report a short title..."
              className="w-full text-[13px] font-bold border border-slate-200 focus:outline-none focus:border-indigo-400 rounded-2xl px-5 py-4 font-sans bg-slate-50/30 transition-all focus:bg-white focus:shadow-xl focus:shadow-indigo-500/5 placeholder:text-slate-300"
            />
          </div>

          <div className="grid grid-cols-1 gap-6">
            {/* Ward */}
            <div className="space-y-2">
              <label className="block text-[10px] font-mono font-black text-slate-400 uppercase tracking-[0.2em] pl-1 leading-none">Ward / GPS Location</label>
              
              <div className="space-y-3">
                {reportWard ? (
                  <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600">
                        <MapPin className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[9px] font-bold text-emerald-600 uppercase tracking-wider leading-none mb-1">GPS Lock Established</p>
                        <p className="text-xs font-mono font-bold text-slate-800">{reportWard}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setReportWard('')}
                      className="text-[10px] font-black text-rose-500 uppercase tracking-wider hover:underline cursor-pointer"
                    >
                      Reset
                    </button>
                  </div>
                ) : null}

                <button
                  type="button"
                  disabled={isDetecting}
                  onClick={detectGPS}
                  className={`w-full py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest flex items-center justify-center gap-2 border transition-all cursor-pointer shadow-xs ${
                    isDetecting 
                      ? 'bg-slate-50 border-slate-200 text-slate-400' 
                      : reportWard
                      ? 'bg-white border-slate-200 text-slate-500 hover:border-indigo-300'
                      : 'bg-indigo-600 border-indigo-600 text-white hover:bg-indigo-700 shadow-md shadow-indigo-150 active:scale-[0.98]'
                  }`}
                >
                  {isDetecting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Acquiring GPS Signal...
                    </>
                  ) : reportWard ? (
                    <>
                      <Compass className="w-3.5 h-3.5 text-indigo-500" />
                      Recalibrate Location
                    </>
                  ) : (
                    <>
                      <Compass className="w-3.5 h-3.5" />
                      Detect Coordinates
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          <AnimatePresence>
            {reportCategory === 'Other' && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="p-5 bg-indigo-50/50 rounded-[24px] border border-indigo-100/60 space-y-4 overflow-hidden"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <label className="block text-[10px] font-mono font-black text-indigo-600 uppercase tracking-[0.2em] pl-1 leading-none">
                      Target Dispatch Offices (Select 2)
                    </label>
                    <p className="text-[10px] text-slate-450 mt-1 pl-1 leading-relaxed">
                      Custom dispatch routes this issue to up to 2 specific civic authorities.
                    </p>
                  </div>
                  <span className="text-[10px] font-mono font-black bg-indigo-100 text-indigo-700 px-2.5 py-1 rounded-full shrink-0">
                    {reportTargetOffices.length}/2 Routed
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" id="office-selector-grid">
                  {DEFAULT_OFFICES.map((office) => {
                    const isSelected = reportTargetOffices.includes(office);
                    return (
                      <button
                        key={office}
                        type="button"
                        onClick={() => handleOfficeToggle(office)}
                        className={`flex items-center justify-between p-3.5 rounded-2xl border text-left transition-all text-xs font-bold cursor-pointer active:scale-98 ${
                          isSelected 
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-500/15' 
                            : 'bg-white text-slate-700 border-slate-150 hover:border-indigo-300'
                        }`}
                      >
                        <span>{office}</span>
                        <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 border transition-all ${
                          isSelected ? 'bg-white border-white' : 'border-slate-300 bg-slate-50'
                        }`}>
                          {isSelected && <Check className="w-2.5 h-2.5 text-indigo-600 stroke-[3]" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* SECTION 3: Additional Details */}
        <div className="space-y-6 pt-4">
          {!isModal && (
            <div className="flex items-center gap-3 mb-2">
              <div className="w-1.5 h-5 bg-indigo-600 rounded-full shadow-[0_0_8px_rgba(79,70,229,0.3)]" />
              <h4 className="text-[12px] font-black text-slate-800 uppercase tracking-widest">Additional Details</h4>
            </div>
          )}

          <div className="space-y-2">
            <label className="block text-[10px] font-mono font-black text-slate-400 uppercase tracking-[0.2em] pl-1 leading-none">Additional Details</label>
            <textarea 
              value={reportDesc}
              onChange={(e) => setReportDesc(e.target.value)}
              rows={5}
              placeholder="Provide additional details about the issue..."
              className="w-full text-[13px] font-medium border border-slate-200 focus:outline-none focus:border-indigo-400 rounded-[24px] px-6 py-5 font-sans bg-slate-50/30 transition-all focus:bg-white focus:shadow-xl focus:shadow-indigo-500/5 resize-none placeholder:text-slate-300 leading-relaxed"
            />
          </div>
        </div>

        {/* Final Actions */}
        <div className={`pt-12 ${isModal ? 'border-t border-slate-100' : ''} flex items-center justify-end gap-4 shrink-0`}>
          <button
            type="button"
            onClick={() => { stopCamera(); setModalOpen(false); if (!isModal) setModalOpen(false); }}
            className="px-8 py-5 border border-slate-200 rounded-2xl hover:bg-slate-50 text-slate-500 font-black text-[11px] transition-all cursor-pointer active:scale-95 uppercase tracking-[0.15em]"
          >
            DISCARD
          </button>
          <button
            type="submit"
            disabled={!reportWard}
            className={`flex-1 px-8 py-5 text-white rounded-2xl font-black text-[11px] transition-all flex items-center justify-center gap-3 uppercase tracking-[0.2em] leading-none shadow-2xl ${
              reportWard 
                ? 'bg-indigo-600 hover:bg-indigo-700 cursor-pointer active:scale-95 shadow-indigo-200' 
                : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
            }`}
          >
            <Send className="w-4 h-4" /> SUBMIT REPORT
          </button>
        </div>

      </form>
    </div>
  );

  return (
    <AnimatePresence>
      {!isModal ? content : modalOpen && (
        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs flex items-end justify-center z-50 overflow-y-auto" id="report-modal">
          {/* Tap backdrop to safe exit */}
          <div className="absolute inset-0 cursor-pointer" onClick={() => { stopCamera(); setModalOpen(false); }} />
          
          <motion.div 
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="box-border"
          >
            {content}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
