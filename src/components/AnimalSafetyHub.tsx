import React, { useState } from 'react';
import { PawPrint, ShieldCheck, AlertTriangle, Plus, Network, X, Award } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AccountabilityHierarchy } from './AccountabilityHierarchy';

interface AnimalSafetyHubProps {
    onReportDistress?: () => void;
    t?: (key: string) => string;
}

export const AnimalSafetyHub: React.FC<AnimalSafetyHubProps> = ({ onReportDistress, t }) => {
    const isHindi = localStorage.getItem('appLanguage') === 'hi';
    const lh = (en: string, hi: string) => isHindi ? hi : en;

    const [activeSubTab, setActiveSubTab] = useState<'status' | 'hierarchy'>('status');

    const [stats, setStats] = useState({
        totalAnimals: 0,
        vaccinatedAnimals: 0,
        distribution: [] as { type: string; total: number; vaccinated: number }[]
    });

    return (
        <div className="space-y-4" id="animal-safety-hub">
            {/* High-density sub-tabs */}
            <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200/60 relative z-10" id="animal-portal-sub-tabs">
                <button
                    onClick={() => setActiveSubTab('status')}
                    className={`flex-1 text-[10px] sm:text-xs font-extrabold py-2 px-1 rounded-xl transition-all cursor-pointer ${
                        activeSubTab === 'status'
                            ? 'bg-white text-purple-600 shadow-xs'
                            : 'text-slate-500 hover:text-slate-800'
                    }`}
                >
                    🐾 {lh('Status', 'स्थिति')}
                </button>
                <button
                    onClick={() => setActiveSubTab('hierarchy')}
                    className={`flex-1 text-[10px] sm:text-xs font-extrabold py-2 px-1 rounded-xl transition-all cursor-pointer ${
                        activeSubTab === 'hierarchy'
                            ? 'bg-white text-purple-600 shadow-xs'
                            : 'text-slate-500 hover:text-slate-800'
                    }`}
                >
                    🌳 {lh('Hierarchy', 'अधिकारी')}
                </button>
            </div>

            <AnimatePresence mode="wait">
                {activeSubTab === 'status' && (
                    <motion.div
                        key="status"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="space-y-4 animate-fadeIn"
                    >
                        {/* Quick Metrics */}
                        <div className="grid grid-cols-2 gap-2">
                            <div className="bg-white p-4 rounded-3xl border border-purple-100/60 shadow-3xs space-y-1">
                                <span className="block text-[8px] font-mono font-bold text-slate-400 uppercase tracking-widest">TOTAL ANIMALS</span>
                                <span className="text-xl font-black text-purple-900 block font-mono">{stats.totalAnimals}</span>
                            </div>

                            <div className="bg-white p-4 rounded-3xl border border-purple-100/60 shadow-3xs space-y-1">
                                <span className="block text-[8px] font-mono font-bold text-slate-400 uppercase tracking-widest">VACCINATED</span>
                                <span className="text-xl font-black text-emerald-600 block font-mono">{stats.vaccinatedAnimals}</span>
                                <div className="w-full bg-slate-100 h-1 rounded-full mt-1.5 overflow-hidden">
                                    <div className="bg-emerald-500 h-full" style={{ width: `${stats.totalAnimals > 0 ? Math.round((stats.vaccinatedAnimals / stats.totalAnimals) * 100) : 0}%` }} />
                                </div>
                            </div>
                        </div>

                        {/* Distribution */}
                        <div className="bg-white p-4.5 rounded-3xl border border-purple-100/50 shadow-3xs space-y-3">
                            <h3 className="text-xs font-extrabold text-slate-900 uppercase">Animal Population &amp; Welfare</h3>
                            <div className="space-y-2">
                                {stats.distribution.map((animal) => (
                                    <div key={animal.type} className="flex justify-between items-center p-3 bg-slate-50/50 rounded-2xl border border-slate-150">
                                        <span className="font-extrabold text-slate-800 text-xs">{animal.type}</span>
                                        <div className="flex gap-3 text-[10px] font-mono text-slate-500">
                                            <span>Total: <strong className="text-slate-800">{animal.total}</strong></span>
                                            <span>Vacc: <strong className="text-emerald-700">{animal.vaccinated}</strong></span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Main Action Call */}
                        <button 
                            onClick={onReportDistress}
                            className="w-full bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs py-3.5 rounded-2xl flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer"
                        >
                            <Plus className="w-4 h-4" />
                            <span>Report Stray Animal Distress</span>
                        </button>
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
                                <Network className="w-4 h-4 text-purple-600 animate-pulse" />
                                <span className="text-xs font-black text-slate-800 uppercase tracking-tight">Animal Welfare Dept Hierarchy</span>
                            </div>
                            <AccountabilityHierarchy highlightedId="marcus-vance" initialDept="animal" />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
