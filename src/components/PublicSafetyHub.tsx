import React, { useState } from 'react';
import { ShieldAlert, Users, AlertTriangle, Network, X, MapPin, Phone, User, Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AccountabilityHierarchy } from './AccountabilityHierarchy';

interface PublicSafetyHubProps {
  t?: (key: string) => string;
  locationInfo?: { 
    police: string; 
    parks: string; 
    roads: string; 
    schools: string;
    colleges: string;
    hospitals: string;
    advice: string 
  } | null;
}

export const PublicSafetyHub: React.FC<PublicSafetyHubProps> = ({ t, locationInfo }) => {
    const isHindi = localStorage.getItem('appLanguage') === 'hi';
    const lh = (en: string, hi: string) => isHindi ? hi : en;

    const [activeSubTab, setActiveSubTab] = useState<'safety' | 'hierarchy'>('safety');

    const [wardData, setWardData] = useState<any>(null);
    const [crimeStats, setCrimeStats] = useState<any>(null);


    return (
        <div className="space-y-6" id="public-safety-hub">
            {/* High-density sub-tabs */}
            <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200/60 relative z-10" id="safety-portal-sub-tabs">
                <button
                    onClick={() => setActiveSubTab('safety')}
                    className={`flex-1 text-[10px] sm:text-xs font-extrabold py-2 px-1 rounded-xl transition-all cursor-pointer ${
                        activeSubTab === 'safety'
                            ? 'bg-white text-rose-600 shadow-xs'
                            : 'text-slate-500 hover:text-slate-800'
                    }`}
                >
                    👮 {lh('Safety', 'सुरक्षा')}
                </button>
                <button
                    onClick={() => setActiveSubTab('hierarchy')}
                    className={`flex-1 text-[10px] sm:text-xs font-extrabold py-2 px-1 rounded-xl transition-all cursor-pointer ${
                        activeSubTab === 'hierarchy'
                            ? 'bg-white text-rose-600 shadow-xs'
                            : 'text-slate-500 hover:text-slate-800'
                    }`}
                >
                    🌳 {lh('Hierarchy', 'अधिकारी')}
                </button>
            </div>

            <AnimatePresence mode="wait">
                {activeSubTab === 'safety' && (
                    <motion.div
                        key="safety"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="space-y-4 animate-fadeIn"
                    >
                        {/* Safety Rating Card */}
                        <div className="bg-white p-4 rounded-3xl border border-rose-150 shadow-3xs space-y-1 relative overflow-hidden">
                            {locationInfo && (
                                <div className="absolute top-2 right-2 p-1 bg-rose-50 rounded-lg">
                                    <ShieldAlert className="w-4 h-4 text-rose-500 animate-pulse" />
                                </div>
                            )}
                            <span className="block text-[8px] font-mono font-bold text-slate-400 uppercase tracking-wider">WARD SAFETY INDEX</span>
                            {wardData ? (
                                <>
                                    <p className="text-xl font-black text-rose-900 font-mono">{wardData.safetyRating}</p>
                                    <p className="text-[10px] font-bold text-slate-655">{wardData.name} (Ward {wardData.wardNumber})</p>
                                </>
                            ) : (
                                <p className="text-sm text-slate-500 font-medium">8.4 / 10</p>
                            )}
                            {locationInfo && (
                                <p className="text-[10px] text-slate-500 italic mt-3 border-t border-slate-50 pt-2 font-medium">"{locationInfo.advice}"</p>
                            )}
                        </div>

                        {/* Nearest police station info */}
                        <div className="bg-white p-4 rounded-3xl border border-blue-100 shadow-3xs space-y-3 relative">
                            {locationInfo && (
                                <div className="absolute top-4 right-4 flex gap-1">
                                    <div className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                                </div>
                            )}
                            <div>
                                <span className="text-[8px] font-mono font-bold text-slate-400 uppercase tracking-wider block">NEAREST ASSISTED PRECINCT</span>
                                <h4 className="text-sm font-black text-slate-900 mt-1 uppercase tracking-tight">{locationInfo?.police || "Westside Precinct #4"}</h4>
                                
                                <div className="space-y-1 mt-1.5">
                                    <p className="text-[11px] text-slate-655 flex items-center gap-1.5 font-medium">
                                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                        <span>{locationInfo ? lh('AI Assisted Location Search', 'AI सहायता प्राप्त स्थान खोज') : "1200 Safety Blvd, Downtown"}</span>
                                    </p>
                                    <div className="flex gap-2 mt-2">
                                        <a 
                                            href="tel:100" 
                                            className="flex-1 bg-rose-600 text-white py-2 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 shadow-sm"
                                        >
                                            <Phone className="w-3.5 h-3.5" /> Emergency
                                        </a>
                                        <button className="flex-1 bg-slate-100 text-slate-700 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2">
                                            <MapPin className="w-3.5 h-3.5" /> Directions
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Recent Crime statistics */}
                        <div className="bg-white p-4 rounded-3xl border border-rose-150 shadow-3xs space-y-3">
                            <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900 border-b border-slate-100 pb-2">
                                <AlertTriangle className="w-4 h-4 text-rose-600" />
                                <span>RECENT REGISTRY INCIDENTS</span>
                            </div>

                            <div className="grid grid-cols-2 gap-2 pt-1">
                                {crimeStats ? Object.entries(crimeStats).map(([key, value]) => (
                                    <div key={key} className="p-2.5 bg-rose-50/30 rounded-xl border border-rose-100 text-center">
                                        <span className="text-[8px] font-mono font-bold text-rose-800 uppercase block leading-none">{key.replace(/([A-Z])/g, ' $1')}</span>
                                        <span className="text-sm font-black text-rose-900 font-mono mt-1.5 block">{value as any}</span>
                                    </div>
                                )) : (
                                    <div className="col-span-2 text-center text-sm text-slate-500 font-medium py-2">Data pending...</div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}

                {activeSubTab === 'hierarchy' && (
                    <motion.div
                        key="hierarchy"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="space-y-4"
                    >
                        <div className="bg-white border border-slate-200 p-4 rounded-3xl shadow-xs space-y-3" id="mobile-embedded-hierarchy-card">
                            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                                <Network className="w-4 h-4 text-rose-600 animate-pulse" />
                                <span className="text-xs font-black text-slate-800 uppercase tracking-tight">Public Safety Dept Hierarchy</span>
                            </div>
                            <AccountabilityHierarchy highlightedId="marcus-vance" initialDept="safety" />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
