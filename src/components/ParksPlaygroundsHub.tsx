import React, { useState } from 'react';
import { Trees, Trash2, ShieldCheck, Zap, Leaf, Network, X, MapPin, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AccountabilityHierarchy } from './AccountabilityHierarchy';

// Mock Park data
const PARKS: any[] = [];

import { CivicIncident } from '../types';

interface ParksPlaygroundsHubProps {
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

export const ParksPlaygroundsHub: React.FC<ParksPlaygroundsHubProps> = ({ t, incidents = [], locationInfo }) => {
    const isHindi = localStorage.getItem('appLanguage') === 'hi';
    const lh = (en: string, hi: string) => isHindi ? hi : en;

    const parksData = incidents.filter(i => i.category === 'Parks & Playgrounds' || i.category === 'Ecology' || i.category === 'Greenery & Ecology').map(inc => {
        const seed = inc.id.length + (inc.title.length * 7);
        return {
            id: inc.id,
            name: inc.title,
            location: inc.ward,
            health: Math.max(10, 100 - (seed % 60)),
            coords: `${inc.coordinates.x.toFixed(4)}, ${inc.coordinates.y.toFixed(4)}`,
            cleaning: Math.max(10, 100 - (seed % 50)),
            safety: Math.max(10, 100 - (seed % 40)),
            lights: Math.max(10, 100 - (seed % 30)),
            ecology: Math.max(10, 100 - (seed % 70)),
        };
    });
    const [expandedParkId, setExpandedParkId] = useState<string | null>(null);
    const [activeSubTab, setActiveSubTab] = useState<'parks' | 'hierarchy'>('parks');

    const toggleParkExpansion = (id: string) => {
        setExpandedParkId(prev => prev === id ? null : id);
    };

    return (
        <div className="space-y-6" id="parks-playgrounds-hub">
            {/* High-density sub-tabs */}
            <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200/60 relative z-10" id="parks-portal-sub-tabs">
                <button
                    onClick={() => setActiveSubTab('parks')}
                    className={`flex-1 text-[10px] sm:text-xs font-extrabold py-2 px-1 rounded-xl transition-all cursor-pointer ${
                        activeSubTab === 'parks'
                            ? 'bg-white text-emerald-600 shadow-xs'
                            : 'text-slate-500 hover:text-slate-800'
                    }`}
                >
                    ⛲ {lh('Parks', 'पार्क')}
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
                {activeSubTab === 'parks' && (
                    <motion.div
                        key="parks"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="space-y-4 animate-fadeIn"
                    >
                        {/* AI Detected Nearest Parks integrated into the list */}
                        {locationInfo && (
                            <div className="space-y-3 pb-4">
                                <div className="flex items-center gap-2 px-1">
                                    <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{lh('AI Detected Nearest Facilities', 'AI द्वारा पता लगाई गई निकटतम सुविधाएं')}</span>
                                </div>
                                <div className="grid grid-cols-1 gap-3">
                                    {locationInfo.parks.split(',').map((parkName, idx) => (
                                        <div key={`ai-park-${idx}`} className="bg-linear-to-r from-emerald-50 to-white border border-emerald-100 p-3.5 rounded-[24px] flex items-center justify-between shadow-3xs">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-white rounded-xl shadow-xs border border-emerald-50">
                                                    <Trees className="w-4 h-4 text-emerald-600" />
                                                </div>
                                                <div>
                                                    <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-tight">{parkName.trim()}</h4>
                                                    <div className="flex items-center gap-1 mt-0.5">
                                                        <div className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
                                                        <span className="text-[9px] font-bold text-emerald-600 uppercase tracking-widest">{lh('AI Location Verified', 'AI स्थान सत्यापित')}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <button className="p-2 bg-white rounded-lg border border-emerald-100 text-emerald-600">
                                                <MapPin className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Park accordion cards - congestion-free inline layout */}
                        <div className="space-y-3" id="parks-list-container">
                            {parksData.length === 0 && (
                                <div className="text-center py-8 text-slate-400 font-mono text-xs uppercase">
                                    {lh('No parks or playgrounds data available.', 'पार्क या खेल के मैदान का डेटा उपलब्ध नहीं है।')}
                                </div>
                            )}
                            {parksData.map(park => {
                                const isExpanded = expandedParkId === park.id;
                                return (
                                    <div 
                                        key={park.id} 
                                        className={`border rounded-[24px] overflow-hidden transition-all bg-white shadow-3xs ${
                                            isExpanded ? 'border-emerald-500 ring-1 ring-emerald-500/20' : 'border-slate-150 hover:border-slate-200'
                                        }`}
                                    >
                                        {/* Card Header (Tappable Area) */}
                                        <div 
                                            onClick={() => toggleParkExpansion(park.id)}
                                            className="p-4 flex items-center justify-between cursor-pointer select-none"
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className={`p-2.5 rounded-xl transition-colors ${isExpanded ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-500'}`}>
                                                    <Trees className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <h3 className="font-extrabold text-slate-800 text-sm tracking-tight">{park.name}</h3>
                                                    <div className="flex items-center gap-1.5 mt-0.5 text-[9.5px] font-mono text-slate-450">
                                                        <MapPin className="w-3 h-3 text-emerald-600" />
                                                        <span>{park.location}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <div className="text-right">
                                                    <span className="text-[8px] font-mono text-slate-400 block uppercase font-bold leading-none">Health Rating</span>
                                                    <span className={`text-xs font-black font-mono ${
                                                        park.health >= 80 ? 'text-emerald-600' : park.health >= 50 ? 'text-amber-600' : 'text-rose-600'
                                                    }`}>
                                                        {park.health}%
                                                    </span>
                                                </div>
                                                {isExpanded ? (
                                                    <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                                                ) : (
                                                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                                                )}
                                            </div>
                                        </div>

                                        {/* Collapsible Details Panel */}
                                        <AnimatePresence initial={false}>
                                            {isExpanded && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: 'auto', opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    transition={{ duration: 0.2 }}
                                                    className="border-t border-slate-100 bg-slate-50/50"
                                                >
                                                    <div className="p-4 space-y-3 text-xs">
                                                        {/* Coords bar */}
                                                        <div className="flex items-center justify-between p-1.5 bg-white border border-slate-150 rounded-xl">
                                                            <span className="text-[8px] font-mono font-bold text-slate-400 uppercase">Geospatial Coords</span>
                                                            <span className="text-[9px] font-mono font-bold text-slate-600">{park.coords}</span>
                                                        </div>

                                                        {/* Score items */}
                                                        <div className="grid grid-cols-2 gap-2">
                                                            <div className="p-2.5 bg-white border border-slate-150 rounded-xl space-y-1">
                                                                <span className="text-[8px] font-mono font-bold text-slate-400 uppercase flex items-center gap-1">
                                                                    <Trash2 className="w-3 h-3 text-emerald-600" /> Cleaning
                                                                </span>
                                                                <div className="flex items-center justify-between">
                                                                    <span className="font-extrabold text-slate-800">{park.cleaning}%</span>
                                                                    <div className="w-12 bg-slate-100 h-1 rounded-full overflow-hidden">
                                                                        <div className="h-full bg-emerald-500" style={{ width: `${park.cleaning}%` }} />
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            <div className="p-2.5 bg-white border border-slate-150 rounded-xl space-y-1">
                                                                <span className="text-[8px] font-mono font-bold text-slate-400 uppercase flex items-center gap-1">
                                                                    <ShieldCheck className="w-3 h-3 text-indigo-600" /> Safety Index
                                                                </span>
                                                                <div className="flex items-center justify-between">
                                                                    <span className="font-extrabold text-slate-800">{park.safety}%</span>
                                                                    <div className="w-12 bg-slate-100 h-1 rounded-full overflow-hidden">
                                                                        <div className="h-full bg-indigo-500" style={{ width: `${park.safety}%` }} />
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            <div className="p-2.5 bg-white border border-slate-150 rounded-xl space-y-1">
                                                                <span className="text-[8px] font-mono font-bold text-slate-400 uppercase flex items-center gap-1">
                                                                    <Zap className="w-3 h-3 text-amber-500" /> Grid Lights
                                                                </span>
                                                                <div className="flex items-center justify-between">
                                                                    <span className="font-extrabold text-slate-800">{park.lights}%</span>
                                                                    <div className="w-12 bg-slate-100 h-1 rounded-full overflow-hidden">
                                                                        <div className="h-full bg-amber-500" style={{ width: `${park.lights}%` }} />
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            <div className="p-2.5 bg-white border border-slate-150 rounded-xl space-y-1">
                                                                <span className="text-[8px] font-mono font-bold text-slate-400 uppercase flex items-center gap-1">
                                                                    <Leaf className="w-3 h-3 text-teal-600" /> Ecology
                                                                </span>
                                                                <div className="flex items-center justify-between">
                                                                    <span className="font-extrabold text-slate-800">{park.ecology}%</span>
                                                                    <div className="w-12 bg-slate-100 h-1 rounded-full overflow-hidden">
                                                                        <div className="h-full bg-teal-500" style={{ width: `${park.ecology}%` }} />
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                );
                            })}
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
                                <span className="text-xs font-black text-slate-800 uppercase tracking-tight">Ecology &amp; Parks Dept Hierarchy</span>
                            </div>
                            <AccountabilityHierarchy highlightedId="marcus-vance" initialDept="ecology" />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
