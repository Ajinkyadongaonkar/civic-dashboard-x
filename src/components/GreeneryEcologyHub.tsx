import React, { useState } from 'react';
import { Leaf, TreeDeciduous, Wind, MapPin, Building2, Landmark, Network, X, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AccountabilityHierarchy } from './AccountabilityHierarchy';

const TREE_PROGRAMS: any[] = [];

interface GreeneryEcologyHubProps {
  onOrganizeDrive?: () => void;
  t?: (key: string) => string;
}

export const GreeneryEcologyHub: React.FC<GreeneryEcologyHubProps> = ({ onOrganizeDrive, t }) => {
    const isHindi = localStorage.getItem('appLanguage') === 'hi';
    const lh = (en: string, hi: string) => isHindi ? hi : en;

    const [activeSubTab, setActiveSubTab] = useState<'ecology' | 'hierarchy'>('ecology');
    const [metrics, setMetrics] = useState({ canopyCount: 0, aqi: 0, aqiLabel: 'N/A' });

    return (
        <div className="space-y-4" id="greenery-ecology-hub">
            {/* High-density sub-tabs */}
            <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200/60 relative z-10" id="ecology-portal-sub-tabs">
                <button
                    onClick={() => setActiveSubTab('ecology')}
                    className={`flex-1 text-[10px] sm:text-xs font-extrabold py-2 px-1 rounded-xl transition-all cursor-pointer ${
                        activeSubTab === 'ecology'
                            ? 'bg-white text-emerald-600 shadow-xs'
                            : 'text-slate-500 hover:text-slate-800'
                    }`}
                >
                    🌱 {lh('Ecology', 'पारिस्थितिकी')}
                </button>
                <button
                    onClick={() => setActiveSubTab('hierarchy')}
                    className={`flex-1 text-[10px] sm:text-xs font-extrabold py-2 px-1 rounded-xl transition-all cursor-pointer ${
                        activeSubTab === 'hierarchy'
                            ? 'bg-white text-emerald-600 shadow-xs'
                            : 'text-slate-500 hover:text-slate-800'
                    }`}
                >
                    🌳 {lh('Hierarchy', 'अधिकारी')}
                </button>
            </div>

            <AnimatePresence mode="wait">
                {activeSubTab === 'ecology' && (
                    <motion.div
                        key="ecology"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="space-y-4 animate-fadeIn"
                    >
                        {/* Quick stats */}
                        <div className="grid grid-cols-1 gap-2.5">
                            {/* City vs Ward counts */}
                            <div className="bg-white p-4 rounded-3xl border border-emerald-100/60 shadow-3xs flex items-center gap-3.5">
                                <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl shrink-0">
                                    <TreeDeciduous className="w-5 h-5" />
                                </div>
                                <div>
                                    <span className="text-[8px] font-mono font-bold text-slate-400 uppercase block tracking-wider">WARD CANOPY COUNT</span>
                                    <p className="text-sm font-black text-slate-900 mt-0.5 font-mono">{metrics.canopyCount.toLocaleString()} Trees</p>
                                </div>
                            </div>

                            {/* AQI */}
                            <div className="bg-white p-4 rounded-3xl border border-emerald-100/60 shadow-3xs flex items-center gap-3.5">
                                <div className="p-2.5 bg-teal-50 text-teal-600 rounded-xl shrink-0">
                                    <Wind className="w-5 h-5" />
                                </div>
                                <div>
                                    <span className="text-[8px] font-mono font-bold text-slate-400 uppercase block tracking-wider">AIR QUALITY INDEX</span>
                                    <p className="text-sm font-black text-slate-900 mt-0.5">{metrics.aqi} | {metrics.aqiLabel}</p>
                                </div>
                            </div>
                        </div>

                        {/* Plantation Drive Action */}
                        <button 
                            onClick={onOrganizeDrive}
                            className="w-full py-3 bg-emerald-600 text-white rounded-2xl font-bold flex items-center justify-center space-x-2 hover:bg-emerald-700 transition-all cursor-pointer"
                        >
                            <Plus className="w-4 h-4" />
                            <span>Create Plantation Drive</span>
                        </button>

                        {/* Neighborhood programs */}
                        <div className="bg-white p-4.5 rounded-3xl border border-emerald-100/50 shadow-3xs space-y-3.5">
                            <h3 className="text-xs font-extrabold text-slate-900 uppercase">Urban Tree Plantings</h3>
                            <div className="space-y-3">
                                {TREE_PROGRAMS.length > 0 ? TREE_PROGRAMS.map((program, index) => (
                                    <div key={index} className="p-3 bg-slate-50/50 rounded-2xl border border-slate-150 space-y-2 text-xs">
                                        <div className="flex items-center gap-1.5 font-extrabold text-slate-800">
                                            <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                                            <span>{program.location} ({program.neighborhood})</span>
                                        </div>
                                        
                                        <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[10px] text-slate-500 font-mono">
                                            <div>Scheme: <strong className="text-slate-700 font-sans">{program.scheme}</strong></div>
                                            <div>Lead: <strong className="text-slate-700 font-sans">{program.company}</strong></div>
                                        </div>

                                        <p className="text-[10px] font-bold text-emerald-750 flex items-center gap-1 pt-1.5 border-t border-slate-100">
                                            <Landmark className="w-3.5 h-3.5 text-emerald-600" /> Paid Budget: {program.amount}
                                        </p>
                                    </div>
                                )) : (
                                    <div className="p-4 text-center text-xs text-slate-500">No urban tree planting programs active.</div>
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
                                <Network className="w-4 h-4 text-emerald-600 animate-pulse" />
                                <span className="text-xs font-black text-slate-800 uppercase tracking-tight">Ecology &amp; Forestry Dept Hierarchy</span>
                            </div>
                            <AccountabilityHierarchy highlightedId="marcus-vance" initialDept="ecology" />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
