import React, { useState } from 'react';
import { Zap, BatteryCharging, Network, X, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AccountabilityHierarchy } from './AccountabilityHierarchy';

interface StreetlightsGridHubProps {
  t?: (key: string) => string;
  currentUser?: any;
}

export const StreetlightsGridHub: React.FC<StreetlightsGridHubProps> = ({ t, currentUser }) => {
    const isHindi = localStorage.getItem('appLanguage') === 'hi';
    const lh = (en: string, hi: string) => isHindi ? hi : en;

    const isDeptHead = currentUser?.role === 'Head of Electrical Department' || currentUser?.role === 'Admin';

    const [gridData, setGridData] = useState<any>({
        workingStreetlights: 312,
        userConsumption: '14.5 MW/h',
        wardA: 78,
        wardB: 82,
        wardC: 75,
        wardD: 77
    });

    const [activeSubTab, setActiveSubTab] = useState<'grid' | 'hierarchy' | 'admin'>('grid');

    const handleUpdateStreetlights = (ward: string, count: number) => {
        setGridData((prev: any) => ({
            ...prev,
            [ward]: count,
            workingStreetlights: Object.entries({ ...prev, [ward]: count })
                .filter(([k]) => k.startsWith('ward'))
                .reduce((acc, [_, v]) => acc + (v as number), 0)
        }));
    };

    return (
        <div className="space-y-4" id="streetlights-grid-hub">
            {/* High-density sub-tabs */}
            <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200/60 relative z-10" id="streetlights-portal-sub-tabs">
                <button
                    onClick={() => setActiveSubTab('grid')}
                    className={`flex-1 text-[10px] sm:text-xs font-extrabold py-2 px-1 rounded-xl transition-all cursor-pointer ${
                        activeSubTab === 'grid'
                            ? 'bg-white text-amber-600 shadow-xs'
                            : 'text-slate-500 hover:text-slate-800'
                    }`}
                >
                    💡 {lh('Grid', 'ग्रिड')}
                </button>
                {isDeptHead && (
                    <button
                        onClick={() => setActiveSubTab('admin')}
                        className={`flex-1 text-[10px] sm:text-xs font-extrabold py-2 px-1 rounded-xl transition-all cursor-pointer ${
                            activeSubTab === 'admin'
                                ? 'bg-white text-amber-600 shadow-xs'
                                : 'text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        ⚙️ {lh('Admin', 'प्रशासन')}
                    </button>
                )}
                <button
                    onClick={() => setActiveSubTab('hierarchy')}
                    className={`flex-1 text-[10px] sm:text-xs font-extrabold py-2 px-1 rounded-xl transition-all cursor-pointer ${
                        activeSubTab === 'hierarchy'
                            ? 'bg-white text-amber-600 shadow-xs'
                            : 'text-slate-500 hover:text-slate-800'
                    }`}
                >
                    🌳 {lh('Hierarchy', 'अधिकारी')}
                </button>
            </div>

            <AnimatePresence mode="wait">
                {activeSubTab === 'grid' && gridData && (
                    <motion.div
                        key="grid"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="space-y-4 animate-fadeIn"
                    >
                        {/* Metrics cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <div className="bg-white p-4 rounded-3xl border border-slate-150 shadow-3xs flex items-center gap-3.5">
                                <div className="p-2.5 bg-amber-50 rounded-xl text-amber-600 shrink-0">
                                    <BatteryCharging className="w-5 h-5" />
                                </div>
                                <div>
                                    <span className="text-[8px] font-mono font-bold text-slate-400 uppercase block tracking-wider">WORKING STREETLIGHTS</span>
                                    <p className="text-lg font-black text-slate-900 mt-0.5 font-mono">{gridData.workingStreetlights} / 350</p>
                                </div>
                            </div>

                            <div className="bg-white p-4 rounded-3xl border border-slate-150 shadow-3xs flex items-center gap-3.5">
                                <div className="p-2.5 bg-indigo-50 rounded-xl text-indigo-600 shrink-0">
                                    <Zap className="w-5 h-5" />
                                </div>
                                <div>
                                    <span className="text-[8px] font-mono font-bold text-slate-400 uppercase block tracking-wider">HOUSEHOLD CONSUMPTION</span>
                                    <p className="text-lg font-black text-slate-900 mt-0.5 font-mono">{gridData.userConsumption}</p>
                                </div>
                            </div>
                        </div>

                        {/* Ward Breakdown */}
                        <div className="bg-white p-4 rounded-3xl border border-slate-150 shadow-3xs space-y-3">
                            <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight">Ward-wise Distribution</span>
                            <div className="grid grid-cols-2 gap-3">
                                {['wardA', 'wardB', 'wardC', 'wardD'].map((w) => (
                                    <div key={w} className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                                        <p className="text-[8px] font-mono font-bold text-slate-400 uppercase">WARD {w.slice(-1)}</p>
                                        <p className="text-sm font-black text-slate-900">{gridData[w]} Lamps</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}

                {activeSubTab === 'admin' && isDeptHead && (
                    <motion.div
                        key="admin"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="space-y-4"
                    >
                        <div className="bg-white p-6 rounded-3xl border border-amber-100 shadow-sm space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-amber-50 rounded-lg">
                                    <RefreshCw className="w-5 h-5 text-amber-600" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">Master Grid Control</h3>
                                    <p className="text-[10px] text-slate-500">Update streetlight counts across all wards</p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                {['wardA', 'wardB', 'wardC', 'wardD'].map((w) => (
                                    <div key={w} className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl border border-slate-100">
                                        <span className="text-xs font-bold text-slate-700">Ward {w.slice(-1)}</span>
                                        <div className="flex items-center gap-2">
                                            <input 
                                                type="number" 
                                                value={gridData[w]} 
                                                onChange={(e) => handleUpdateStreetlights(w, parseInt(e.target.value) || 0)}
                                                className="w-20 bg-white border border-slate-200 rounded-lg px-2 py-1 text-right text-xs font-mono font-bold"
                                            />
                                            <span className="text-[10px] font-bold text-slate-400 uppercase">Lamps</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            
                            <button className="w-full py-3 bg-amber-600 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-md hover:bg-amber-700 transition-all">
                                {lh('Push Grid Update', 'ग्रिड अपडेट पुश करें')}
                            </button>
                        </div>
                    </motion.div>
                )}
                {activeSubTab === 'grid' && !gridData && <div className="p-4 text-center text-sm text-slate-500">Data pending...</div>}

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
                                <Network className="w-4 h-4 text-amber-500 animate-pulse" />
                                <span className="text-xs font-black text-slate-800 uppercase tracking-tight">Streetlights Dept Hierarchy</span>
                            </div>
                            <AccountabilityHierarchy highlightedId="marcus-vance" initialDept="roads" />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
