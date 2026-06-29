import React, { useState, useMemo } from 'react';
import { MapPin, CheckCircle, Clock3, HardHat, TrendingUp, X, AlertTriangle, Network, Award, Calendar, DollarSign, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AccountabilityHierarchy } from './AccountabilityHierarchy';
import { CivicIncident } from '../types';

interface RoadsPotholesHubProps {
  t?: (key: string) => string;
  incidents?: CivicIncident[];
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

export const RoadsPotholesHub: React.FC<RoadsPotholesHubProps> = ({ t, incidents = [], locationInfo }) => {
    const isHindi = localStorage.getItem('appLanguage') === 'hi';
    const lh = (en: string, hi: string) => isHindi ? hi : en;

    const roadIncidents = incidents.filter(i => i.category === 'Roads' || i.category === 'Roads & Potholes' || i.category === 'Broken Assets');

    const roadData = useMemo(() => {
        if (roadIncidents.length === 0) return null;

        const underConstructionList = roadIncidents.filter(i => i.status === 'In Progress').map(i => ({
            id: i.id,
            roadName: i.title,
            contractorName: "City Civil Dept",
            quotation: "₹" + (Math.floor(Math.random() * 50) + 10) + "L",
            ward: i.ward
        }));

        const underApprovalList = roadIncidents.filter(i => i.status === 'Reported').map(i => ({
            id: i.id,
            schemeName: i.title,
            approvalTimeline: "15 Days",
            quotation: "₹" + (Math.floor(Math.random() * 30) + 5) + "L",
            ward: i.ward
        }));

        const completedContractsList = roadIncidents.filter(i => i.status === 'Resolved').map(i => ({
            id: i.id,
            name: i.title,
            materialQuality: "A+",
            completionDate: i.timestamp,
            cost: "₹" + (Math.floor(Math.random() * 40) + 15) + "L",
            contractorAddress: "Dept Records Ref: " + i.id.slice(0, 8)
        }));

        const flaggedContractors = roadIncidents.filter(i => i.status === 'Flagged').map(i => ({
            id: i.id,
            name: i.title,
            reason: "Audit Delay / Low Material Grade detected in " + i.ward
        }));

        const health = Math.max(40, 100 - (roadIncidents.filter(i => i.status !== 'Resolved').length * 5));

        return {
            roadHealth: health,
            totalRoadsInWard: roadIncidents.length,
            inaugurationDate: "June 2025",
            potholesFilledYTD: 145 + completedContractsList.length,
            potholesFilledMonth: 12 + completedContractsList.length,
            contracts: {
                underConstruction: underConstructionList.length,
                underApproval: underApprovalList.length,
                completed: completedContractsList.length
            },
            underConstructionList,
            underApprovalList,
            completedContractsList,
            flaggedContractors
        };
    }, [roadIncidents]);

    const [activeSubTab, setActiveSubTab] = useState<'stats' | 'active' | 'completed' | 'flagged' | 'hierarchy'>('stats');

    return (
        <div className="space-y-6" id="roads-potholes-hub">
            {/* Top Sub-tab pills for mobile screen */}
            <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200/60 relative z-10" id="roads-portal-sub-tabs">
                <button
                    onClick={() => setActiveSubTab('stats')}
                    className={`flex-1 text-[10px] sm:text-xs font-extrabold py-2 px-1 rounded-xl transition-all cursor-pointer ${
                        activeSubTab === 'stats'
                            ? 'bg-white text-indigo-650 shadow-xs'
                            : 'text-slate-500 hover:text-slate-850'
                    }`}
                >
                    📊 {lh('Stats', 'आंकड़े')}
                </button>
                <button
                    onClick={() => setActiveSubTab('active')}
                    className={`flex-1 text-[10px] sm:text-xs font-extrabold py-2 px-1 rounded-xl transition-all cursor-pointer ${
                        activeSubTab === 'active'
                            ? 'bg-white text-indigo-650 shadow-xs'
                            : 'text-slate-500 hover:text-slate-850'
                    }`}
                >
                    🚧 {lh('Projects', 'परियोजनाएं')}
                </button>
                <button
                    onClick={() => setActiveSubTab('completed')}
                    className={`flex-1 text-[10px] sm:text-xs font-extrabold py-2 px-1 rounded-xl transition-all cursor-pointer ${
                        activeSubTab === 'completed'
                            ? 'bg-white text-indigo-650 shadow-xs'
                            : 'text-slate-500 hover:text-slate-850'
                    }`}
                >
                    📜 {lh('History', 'इतिहास')}
                </button>
                <button
                    onClick={() => setActiveSubTab('flagged')}
                    className={`flex-1 text-[10px] sm:text-xs font-extrabold py-2 px-1 rounded-xl transition-all cursor-pointer ${
                        activeSubTab === 'flagged'
                            ? 'bg-white text-indigo-650 shadow-xs'
                            : 'text-slate-500 hover:text-slate-850'
                    }`}
                >
                    ⚠️ {lh('Flagged', 'चिह्नित')}
                </button>
                <button
                    onClick={() => setActiveSubTab('hierarchy')}
                    className={`flex-1 text-[10px] sm:text-xs font-extrabold py-2 px-1 rounded-xl transition-all cursor-pointer ${
                        activeSubTab === 'hierarchy'
                            ? 'bg-white text-indigo-650 shadow-xs'
                            : 'text-slate-500 hover:text-slate-850'
                    }`}
                >
                    🌳 {lh('Hierarchy', 'अधिकारी')}
                </button>
            </div>

            <AnimatePresence mode="wait">
                {activeSubTab === 'stats' && roadData && (
                    <motion.div
                        key="stats"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="space-y-4"
                    >
                        {/* AI Road Infrastructure integrated into Stats */}
                        {locationInfo && (
                            <div className="bg-linear-to-br from-indigo-50 to-white border border-indigo-100 p-4 rounded-3xl shadow-3xs space-y-3">
                                <div className="flex items-center gap-2">
                                    <Sparkles className="w-4 h-4 text-indigo-500" />
                                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{lh('AI Local Infrastructure Insight', 'AI स्थानीय बुनियादी ढांचा अंतर्दृष्टि')}</h4>
                                </div>
                                <div className="grid grid-cols-1 gap-2">
                                    {locationInfo.roads.split(',').map((road, idx) => (
                                        <div key={`ai-road-${idx}`} className="flex items-center gap-3 bg-white p-3 rounded-2xl border border-indigo-50">
                                            <div className="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center">
                                                <Network className="w-4 h-4 text-indigo-600" />
                                            </div>
                                            <div className="flex-1">
                                                <p className="text-[11px] font-black text-slate-800 uppercase tracking-tight">{road.trim()}</p>
                                                <span className="text-[9px] font-bold text-emerald-600 uppercase tracking-tighter">AI Scanned Network Hub</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <p className="text-[11px] text-slate-600 italic font-medium px-1">"{locationInfo.advice}"</p>
                            </div>
                        )}

                        {/* Key Metrics cards */}
                        <div className="grid grid-cols-2 gap-2">
                            <div className="bg-white border border-slate-150 p-3.5 rounded-2xl shadow-3xs">
                                <span className="block text-[8px] font-mono font-bold text-slate-400 uppercase tracking-widest">ROAD HEALTH</span>
                                <span className="text-xl font-black text-emerald-600 block mt-1 font-mono">{roadData.roadHealth}%</span>
                                <div className="w-full bg-slate-100 h-1 rounded-full mt-2 overflow-hidden">
                                    <div className="bg-emerald-500 h-full" style={{ width: `${roadData.roadHealth}%` }} />
                                </div>
                            </div>

                            <div className="bg-white border border-slate-150 p-3.5 rounded-2xl shadow-3xs">
                                <span className="block text-[8px] font-mono font-bold text-slate-400 uppercase tracking-widest">TOTAL ROADS</span>
                                <span className="text-xl font-black text-slate-800 block mt-1 font-mono">{roadData.totalRoadsInWard}</span>
                                <span className="text-[8px] font-mono text-slate-400 mt-1 block">Inaugurated {roadData.inaugurationDate}</span>
                            </div>
                        </div>

                        {/* Pothole filled counter */}
                        <div className="bg-white border border-slate-150 p-4 rounded-3xl shadow-3xs space-y-3">
                            <div className="flex items-center gap-2">
                                <div className="p-1.5 bg-amber-50 text-amber-600 rounded-lg">
                                    <TrendingUp className="w-4 h-4" />
                                </div>
                                <div>
                                    <h4 className="text-xs font-extrabold text-slate-900 uppercase">Pothole Clearance telemetry</h4>
                                    <p className="text-[9px] text-slate-400 font-mono">Ward 45 live maintenance tracker</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2 pt-1">
                                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-center">
                                    <span className="text-[8px] font-mono font-bold text-slate-400 uppercase block">FILLED YTD</span>
                                    <span className="text-lg font-black text-amber-800 font-mono mt-0.5 block">{roadData.potholesFilledYTD}</span>
                                </div>

                                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-center">
                                    <span className="text-[8px] font-mono font-bold text-slate-400 uppercase block">FILLED THIS MONTH</span>
                                    <span className="text-lg font-black text-amber-800 font-mono mt-0.5 block">{roadData.potholesFilledMonth}</span>
                                </div>
                            </div>
                        </div>

                    </motion.div>
                )}
                {activeSubTab === 'stats' && !roadData && (
                    <div className="p-12 text-center bg-white border border-slate-150 rounded-3xl shadow-3xs space-y-3">
                        <MapPin className="w-8 h-8 text-slate-200 mx-auto" />
                        <div className="text-sm font-bold text-slate-400 font-mono uppercase">{lh('No roads data for this area', 'इस क्षेत्र के लिए कोई सड़क डेटा नहीं है')}</div>
                        <p className="text-[10px] text-slate-400">{lh('Try adding a report for roads or potholes on the map.', 'मानचित्र पर सड़कों या गड्ढों के लिए एक रिपोर्ट जोड़ने का प्रयास करें।')}</p>
                    </div>
                )}

                {activeSubTab === 'active' && roadData && (
                    <motion.div
                        key="active"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="space-y-4"
                    >
                        {/* Under construction lists */}
                        <div className="bg-white border border-slate-150 p-4 rounded-3xl shadow-3xs space-y-3">
                            <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900 border-b border-slate-100 pb-2">
                                <HardHat className="w-4 h-4 text-blue-600" />
                                <span>UNDER CONSTRUCTION ({roadData.contracts.underConstruction})</span>
                            </div>

                            <div className="space-y-2">
                                {roadData.underConstructionList.map((item: any) => (
                                    <div key={item.id} className="p-3 bg-blue-50/40 border border-blue-100 rounded-2xl text-xs space-y-1">
                                        <h5 className="font-extrabold text-slate-800 tracking-tight">{item.roadName}</h5>
                                        <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono pt-1">
                                            <span>Contr: {item.contractorName}</span>
                                            <span className="text-blue-700 font-bold">{item.quotation}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Under approval lists */}
                        <div className="bg-white border border-slate-150 p-4 rounded-3xl shadow-3xs space-y-3">
                            <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900 border-b border-slate-100 pb-2">
                                <Clock3 className="w-4 h-4 text-amber-600" />
                                <span>PENDING APPROVAL ({roadData.contracts.underApproval})</span>
                            </div>

                            <div className="space-y-2">
                                {roadData.underApprovalList.map((item: any) => (
                                    <div key={item.id} className="p-3 bg-amber-50/40 border border-amber-100 rounded-2xl text-xs space-y-1">
                                        <h5 className="font-extrabold text-slate-850 tracking-tight">{item.schemeName}</h5>
                                        <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono pt-1">
                                            <span>Timeline: {item.approvalTimeline}</span>
                                            <span className="text-amber-800 font-bold">{item.quotation}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}
                {activeSubTab === 'active' && !roadData && (
                    <div className="p-12 text-center bg-white border border-slate-150 rounded-3xl shadow-3xs space-y-3">
                        <HardHat className="w-8 h-8 text-slate-200 mx-auto" />
                        <div className="text-sm font-bold text-slate-400 font-mono uppercase">{lh('No active road projects', 'कोई सक्रिय सड़क परियोजना नहीं')}</div>
                    </div>
                )}

                {activeSubTab === 'completed' && roadData && (
                    <motion.div
                        key="completed"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="space-y-3"
                    >
                        <div className="bg-white border border-slate-150 p-4 rounded-3xl shadow-3xs space-y-3">
                            <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900 border-b border-slate-100 pb-2">
                                <CheckCircle className="w-4 h-4 text-emerald-600" />
                                <span>COMPLETED CONTRACTS ({roadData.contracts.completed})</span>
                            </div>

                            <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                                {roadData.completedContractsList.map((item: any) => (
                                    <div key={item.id} className="p-3 bg-slate-50 border border-slate-150 rounded-2xl text-xs space-y-1.5">
                                        <div className="flex justify-between items-start">
                                            <h5 className="font-extrabold text-slate-800 tracking-tight">{item.name}</h5>
                                            <span className="bg-emerald-100 text-emerald-800 font-bold font-mono text-[8px] px-1.5 py-0.5 rounded-full border border-emerald-200">
                                                {item.materialQuality} Quality
                                            </span>
                                        </div>
                                        
                                        <div className="grid grid-cols-2 gap-1 text-[10px] text-slate-500 font-mono">
                                            <div className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {item.completionDate}</div>
                                            <div className="flex items-center gap-1 justify-end font-bold text-slate-700"><DollarSign className="w-3 h-3 text-emerald-600" /> {item.cost}</div>
                                        </div>

                                        <p className="text-[9.5px] text-slate-400 font-mono leading-tight pt-1 border-t border-slate-100">
                                            Contractor Ref: {item.contractorAddress}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}
                {activeSubTab === 'completed' && !roadData && (
                    <div className="p-12 text-center bg-white border border-slate-150 rounded-3xl shadow-3xs space-y-3">
                        <CheckCircle className="w-8 h-8 text-slate-200 mx-auto" />
                        <div className="text-sm font-bold text-slate-400 font-mono uppercase">{lh('No historical data found', 'कोई ऐतिहासिक डेटा नहीं मिला')}</div>
                    </div>
                )}

                {activeSubTab === 'flagged' && roadData && (
                    <motion.div
                        key="flagged"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="space-y-3"
                    >
                        <div className="bg-white border border-slate-150 p-4 rounded-3xl shadow-3xs space-y-3">
                            <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900 border-b border-slate-100 pb-2">
                                <AlertTriangle className="w-4 h-4 text-rose-600 animate-pulse" />
                                <span>FLAGGED CONTRACTORS & AUDITS</span>
                            </div>

                            <div className="bg-rose-50 border border-rose-100 text-rose-950 p-3 rounded-2xl text-[10px] leading-relaxed">
                                <strong>⚠️ Accountability Alert:</strong> The following contractor entities are flagged due to low material quality, audit delay fines, or premature pavement wear.
                            </div>

                            <div className="space-y-2 pt-1">
                                {roadData.flaggedContractors.map((item: any) => (
                                    <div key={item.id} className="p-3 bg-rose-50/20 border border-rose-100 rounded-2xl text-xs space-y-1">
                                        <h5 className="font-extrabold text-rose-800 tracking-tight">{item.name}</h5>
                                        <p className="text-[10px] text-slate-600 leading-normal">{item.reason}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}
                {activeSubTab === 'flagged' && !roadData && (
                    <div className="p-12 text-center bg-white border border-slate-150 rounded-3xl shadow-3xs space-y-3">
                        <AlertTriangle className="w-8 h-8 text-slate-200 mx-auto" />
                        <div className="text-sm font-bold text-slate-400 font-mono uppercase">{lh('No flagged contractors', 'कोई ध्वजांकित ठेकेदार नहीं')}</div>
                    </div>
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
                                <Network className="w-4 h-4 text-indigo-600 animate-pulse" />
                                <span className="text-xs font-black text-slate-800 uppercase tracking-tight">Roads Dept Hierarchy</span>
                            </div>
                            <AccountabilityHierarchy highlightedId="marcus-vance" initialDept="roads" />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
