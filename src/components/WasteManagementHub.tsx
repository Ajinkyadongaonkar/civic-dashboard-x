import React, { useState, useEffect } from 'react';
import { 
  Clock3, 
  Calendar, 
  TrendingUp,
  Gauge,
  Truck,
  Sparkles,
  Info,
  ChevronRight,
  Network,
  Plus,
  Trash2,
  Shield,
  Leaf,
  Recycle,
  CheckCircle2,
  Activity
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AccountabilityHierarchy } from './AccountabilityHierarchy';
import { CivicIncident } from '../types';

interface WasteManagementHubProps {
  onOrganizeDrive?: () => void;
  incidents?: CivicIncident[];
  onUpdateIncident?: (id: string, updates: Partial<CivicIncident>) => Promise<void> | void;
  t?: (key: string) => string;
}

interface MonthlyAudit {
  month: string;
  score: number;
  grade: string;
  status: string;
  scannedCount: number;
}

export const WasteManagementHub: React.FC<WasteManagementHubProps> = ({ 
  onOrganizeDrive, 
  incidents = [],
  t
}) => {
    const isHindi = localStorage.getItem('appLanguage') === 'hi';
    const lh = (en: string, hi: string) => isHindi ? hi : en;

    const [activeSubTab, setActiveSubTab] = useState<'status' | 'hierarchy'>('status');
    const [monthlyAudits, setMonthlyAudits] = useState<MonthlyAudit[]>([]);
    const [currentSchedule, setCurrentSchedule] = useState<any>(null);
    // Derived real-time cleanliness metrics
    const activeReports = incidents.filter(i => 
      i.status !== 'Resolved' && 
      i.status !== 'Closed' && 
      i.status !== 'Retracted' &&
      !i.retracted
    );

    const cleanlinessReports = activeReports.filter(i => 
      i.category === 'Waste Management' || 
      (i as any).isCleanliness === true
    );

    const liveReportCount = cleanlinessReports.length;
    const currentCleanlinessScore = Math.max(10, 100 - (liveReportCount * 12));

    const juneAudit = monthlyAudits.find(a => a.month === 'June 2026');
    const displayHealthScore = juneAudit ? juneAudit.score : currentCleanlinessScore;

    // Responsive styling for progress bars and badges
    let healthLabel = 'Pristine';
    let healthColor = 'text-emerald-700 bg-emerald-50 border-emerald-100';
    let healthProgressColor = 'bg-emerald-500';
    let healthDesc = 'Outstanding sanitation standards. No significant active hazards reported.';

    if (displayHealthScore < 40) {
      healthLabel = 'Critical';
      healthColor = 'text-rose-700 bg-rose-50 border-rose-100';
      healthProgressColor = 'bg-rose-500';
      healthDesc = 'Action required. Multiple unaddressed sanitation blockages or litter incidents.';
    } else if (displayHealthScore < 70) {
      healthLabel = 'Attention Required';
      healthColor = 'text-amber-700 bg-amber-50 border-amber-100';
      healthProgressColor = 'bg-amber-500';
      healthDesc = 'Minor waste overflows detected. Community action or clean drives recommended.';
    } else if (displayHealthScore < 90) {
      healthLabel = 'Satisfactory';
      healthColor = 'text-teal-700 bg-teal-50 border-teal-100';
      healthProgressColor = 'bg-teal-500';
      healthDesc = 'Good municipal standards. Routine pickups keeping district clean.';
    }

    return (
        <div className="space-y-5 px-1 max-w-md mx-auto" id="waste-management-hub">
            {/* Header / Sub-banner info designed for Mobile viewports */}
            <div className="space-y-1 pb-2">
                <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-teal-50 text-teal-600 rounded-lg">
                        <Truck className="w-4 h-4" />
                    </div>
                    <h2 className="text-lg font-black text-slate-950 font-sans tracking-tight">
                        {lh('Sanitation & Waste', 'स्वच्छता और कचरा प्रबंधन')}
                    </h2>
                </div>
                <p className="text-[11px] text-slate-500 leading-normal font-medium">
                    {lh('District cleanliness index and refuse collection schedule.', 'जिला स्वच्छता सूचकांक और कचरा संग्रहण कार्यक्रम।')}
                </p>
            </div>

            {/* Mobile Touch Navigation Pills */}
            <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200/50" id="waste-portal-sub-tabs">
                <button
                    onClick={() => setActiveSubTab('status')}
                    className={`flex-1 text-[11px] font-bold py-2.5 rounded-lg transition-all cursor-pointer ${
                        activeSubTab === 'status'
                            ? 'bg-white text-teal-600 shadow-xs'
                            : 'text-slate-500 hover:text-slate-800'
                    }`}
                >
                    📊 {lh('Health Index', 'स्वास्थ्य सूचकांक')}
                </button>
                <button
                    onClick={() => setActiveSubTab('hierarchy')}
                    className={`flex-1 text-[11px] font-bold py-2.5 rounded-lg transition-all cursor-pointer ${
                        activeSubTab === 'hierarchy'
                            ? 'bg-white text-teal-600 shadow-xs'
                            : 'text-slate-500 hover:text-slate-800'
                    }`}
                >
                    🌳 {lh('Ward Hierarchy', 'अधिकारी पदानुक्रम')}
                </button>
            </div>

            <AnimatePresence mode="wait">
                {activeSubTab === 'status' && (
                    <motion.div
                        key="status"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="space-y-4"
                    >
                        {/* 1. Mobile-Optimized Cleanliness Health Gauge Card */}
                        <div className="bg-white p-5 rounded-2xl border border-slate-150 shadow-3xs space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <span className="text-[8.5px] font-mono font-bold text-slate-400 uppercase tracking-widest block">
                                        DISTRICT SCORE
                                    </span>
                                    <h3 className="text-xs font-black text-slate-950 mt-0.5">
                                        Cleanliness Health
                                    </h3>
                                </div>
                                <span className={`text-[8.5px] px-2.5 py-0.5 rounded-full font-black uppercase border leading-none ${healthColor}`}>
                                    {healthLabel}
                                </span>
                            </div>

                            <div className="flex items-center justify-between gap-4 py-1">
                                <div className="space-y-0.5">
                                    <div className="flex items-baseline gap-1">
                                        <span className="text-3xl font-black text-slate-950 tracking-tighter">
                                            {displayHealthScore}%
                                        </span>
                                        <span className="text-[10px] text-slate-400 font-mono">/100</span>
                                    </div>
                                    <p className="text-[10px] text-slate-400 font-semibold font-sans">
                                        Active Ward Reports: {liveReportCount}
                                    </p>
                                </div>

                                {/* Rounded miniature gauge */}
                                <div className="relative w-12 h-12 shrink-0 flex items-center justify-center bg-slate-50 rounded-full border border-slate-100">
                                    <svg className="w-10 h-10 transform -rotate-90">
                                        <circle
                                            cx="20"
                                            cy="20"
                                            r="16"
                                            stroke="#f1f5f9"
                                            strokeWidth="3.5"
                                            fill="transparent"
                                        />
                                        <circle
                                            cx="20"
                                            cy="20"
                                            r="16"
                                            stroke={displayHealthScore >= 85 ? '#10b981' : displayHealthScore >= 70 ? '#f59e0b' : '#ef4444'}
                                            strokeWidth="3.5"
                                            fill="transparent"
                                            strokeDasharray={100.5}
                                            strokeDashoffset={100.5 - (100.5 * displayHealthScore) / 100}
                                            strokeLinecap="round"
                                        />
                                    </svg>
                                    <Gauge className="w-4 h-4 text-slate-400 absolute" />
                                </div>
                            </div>

                            {/* Compact Health Progress Indicator */}
                            <div className="space-y-1.5 pt-3 border-t border-slate-100">
                                <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
                                    <div 
                                        className={`h-1 rounded-full transition-all duration-700 ${healthProgressColor}`}
                                        style={{ width: `${displayHealthScore}%` }}
                                    />
                                </div>
                                <p className="text-[10px] text-slate-500 leading-normal font-sans font-medium">
                                    {healthDesc}
                                </p>
                            </div>
                        </div>

                        {/* 2. Interactive Tactile Refuse Pickup Dispatch Panel */}
                        <div className="bg-slate-950 text-white p-5 rounded-2xl border border-slate-900 shadow-xl space-y-4">
                            <div className="space-y-0.5">
                                <span className="text-[8.5px] font-mono font-bold text-teal-400 uppercase tracking-widest block">
                                    PICKUP DISPATCH SCHEDULE
                                </span>
                                <h3 className="text-xs font-black text-slate-100">
                                    Refuse Collection Calendar
                                </h3>
                            </div>

                            {/* Detailed single selected item box */}
                            {currentSchedule && (
                                <div className="bg-slate-900 border border-slate-850 p-4 rounded-xl space-y-3">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-1.5">
                                            <currentSchedule.icon className="w-4 h-4 text-teal-400" />
                                            <span className="text-[11px] font-black text-teal-300 uppercase">
                                                {currentSchedule.title}
                                            </span>
                                        </div>
                                        <span className="bg-teal-500/10 text-teal-300 text-[8.5px] px-2.5 py-0.5 rounded-full font-black border border-teal-500/20">
                                            {currentSchedule.countdown}
                                        </span>
                                    </div>

                                    <div className="space-y-1">
                                        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-100">
                                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                            <span>{currentSchedule.date}</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-mono">
                                            <Clock3 className="w-3.5 h-3.5 text-slate-500" />
                                            <span>{currentSchedule.time}</span>
                                        </div>
                                    </div>

                                    {/* Custom checklist rule constraints */}
                                    <div className="pt-2 border-t border-slate-800 space-y-1.5">
                                        {currentSchedule.rules.map((rule: string, idx: number) => (
                                            <div key={idx} className="flex items-center gap-1.5 text-[10.5px] text-slate-300 font-medium">
                                                <CheckCircle2 className="w-3 h-3 text-teal-500 shrink-0" />
                                                <span>{rule}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* 3. Monthly Archive Index */}
                        <div className="bg-white p-5 rounded-2xl border border-slate-150 shadow-3xs space-y-3">
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <span className="text-[8.5px] font-mono font-bold text-indigo-600 uppercase tracking-widest block">
                                        OFFICIAL ARCHIVE
                                    </span>
                                    <h4 className="text-xs font-black text-slate-950 uppercase tracking-tight">
                                        Monthly Cleanliness Indexes
                                    </h4>
                                </div>
                                <TrendingUp className="w-4 h-4 text-slate-400" />
                            </div>

                            <div className="divide-y divide-slate-100 border border-slate-150 rounded-xl overflow-hidden bg-slate-50/20">
                                {monthlyAudits.length > 0 ? monthlyAudits.map((audit, idx) => (
                                    <div key={idx} className="p-3.5 flex items-center justify-between text-xs hover:bg-slate-50/50 transition-colors">
                                        <div className="flex items-center gap-2.5">
                                            <div className="p-1.5 bg-white rounded-lg border border-slate-200 text-slate-500 shrink-0">
                                                <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                                            </div>
                                            <div>
                                                <p className="font-extrabold text-slate-800 text-[11px]">{audit.month}</p>
                                                <p className="text-[9.5px] text-slate-400 font-semibold">
                                                    {audit.scannedCount} issues • Sealed
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right flex items-center gap-2">
                                            <div className="space-y-0.5">
                                                <p className="font-black text-slate-900 text-[11px]">{audit.score}%</p>
                                                <span className={`inline-block text-[7.5px] px-1.5 py-0.5 rounded font-black border uppercase leading-none ${
                                                    audit.score >= 85 ? 'bg-emerald-50 text-emerald-600 border-emerald-150' :
                                                    audit.score >= 70 ? 'bg-amber-50 text-amber-600 border-amber-150' : 'bg-rose-50 text-rose-600 border-rose-150'
                                                }`}>
                                                    Grade {audit.grade}
                                                </span>
                                            </div>
                                            <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
                                        </div>
                                    </div>
                                )) : (
                                    <div className="p-4 text-center text-xs text-slate-500">No audit records available.</div>
                                )}
                            </div>


                        </div>

                        {/* 4. Compact Community Spot-Clean CTA */}
                        <div className="bg-gradient-to-r from-teal-500/10 to-indigo-500/10 border border-teal-100/50 p-4 rounded-2xl flex flex-col gap-3 shadow-3xs">
                            <div className="space-y-0.5">
                                <p className="text-[11px] font-black text-slate-800 flex items-center gap-1">
                                    <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                                    <span>Boost District Health Score?</span>
                                </p>
                                <p className="text-[10px] text-slate-550 leading-relaxed">
                                    Organizing spot-clean drives adds a permanent +5% to the upcoming municipal audit index!
                                </p>
                            </div>
                            <button 
                                onClick={onOrganizeDrive}
                                className="w-full bg-teal-600 hover:bg-teal-700 text-white font-black text-[10.5px] py-3 rounded-xl flex items-center justify-center gap-1 transition-all shadow-xs active:scale-98 cursor-pointer uppercase"
                            >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Organize Spot-Clean Drive</span>
                            </button>
                        </div>
                    </motion.div>
                )}

                {activeSubTab === 'hierarchy' && (
                    <motion.div
                        key="hierarchy"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="space-y-3"
                    >
                        <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-xs space-y-3" id="mobile-embedded-hierarchy-card">
                            <div className="flex items-center gap-1.5 border-b border-slate-100 pb-2">
                                <Network className="w-3.5 h-3.5 text-teal-600" />
                                <span className="text-[11px] font-black text-slate-800 uppercase tracking-tight">Waste Department Hierarchy</span>
                            </div>
                            <AccountabilityHierarchy highlightedId="marcus-vance" initialDept="waste" />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
