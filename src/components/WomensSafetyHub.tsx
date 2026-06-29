import React, { useState } from 'react';
import { Users, AlertTriangle, Clock, ShieldCheck, Network, X, MapPin, Phone, User, Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AccountabilityHierarchy } from './AccountabilityHierarchy';

interface WomensSafetyHubProps {
  t?: (key: string) => string;
}

export const WomensSafetyHub: React.FC<WomensSafetyHubProps> = ({ t }) => {
    const isHindi = localStorage.getItem('appLanguage') === 'hi';
    const lh = (en: string, hi: string) => isHindi ? hi : en;

    const [isAlertEnabled, setIsAlertEnabled] = useState(false);
    const [scheduleTime, setScheduleTime] = useState('');
    const [activeSubTab, setActiveSubTab] = useState<'security' | 'hierarchy'>('security');
    const [dutyOfficer, setDutyOfficer] = useState<any>(null);
    const [supportHub, setSupportHub] = useState<any>(null);

    const scheduleEmergencyAlert = () => {
        if (!scheduleTime) {
            alert('Please select a target safety alert time.');
            return;
        }
        alert(`Emergency safety check alert scheduled for ${scheduleTime}. You will receive a secure wellness ping.`);
    };

    return (
        <div className="space-y-4" id="womens-safety-hub">
            {/* High-density sub-tabs */}
            <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200/60 relative z-10" id="womens-portal-sub-tabs">
                <button
                    onClick={() => setActiveSubTab('security')}
                    className={`flex-1 text-[10px] sm:text-xs font-extrabold py-2 px-1 rounded-xl transition-all cursor-pointer ${
                        activeSubTab === 'security'
                            ? 'bg-white text-pink-600 shadow-xs'
                            : 'text-slate-500 hover:text-slate-800'
                    }`}
                >
                    🛡️ {lh('Security', 'सुरक्षा')}
                </button>
                <button
                    onClick={() => setActiveSubTab('hierarchy')}
                    className={`flex-1 text-[10px] sm:text-xs font-extrabold py-2 px-1 rounded-xl transition-all cursor-pointer ${
                        activeSubTab === 'hierarchy'
                            ? 'bg-white text-pink-600 shadow-xs'
                            : 'text-slate-500 hover:text-slate-800'
                    }`}
                >
                    🌳 {lh('Hierarchy', 'अधिकारी')}
                </button>
            </div>

            <AnimatePresence mode="wait">
                {activeSubTab === 'security' && (
                    <motion.div
                        key="security"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="space-y-4 animate-fadeIn"
                    >
                        {/* Smart SOS and Safety Zone settings */}
                        <div className="grid grid-cols-1 gap-3">
                            {/* Safe zone notification toggle card */}
                            <div className="bg-white p-4.5 rounded-3xl border border-pink-100/80 shadow-3xs space-y-4">
                                <div className="flex items-start gap-3">
                                    <div className="p-2 bg-pink-50 text-pink-600 rounded-xl">
                                        <ShieldCheck className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h4 className="text-xs font-extrabold text-slate-900 uppercase">Geofenced Safety Alerts</h4>
                                        <p className="text-[10px] text-slate-500 mt-0.5 leading-normal">
                                            Receive secure, automatic push pings when entering poorly-lit, non-patrolled, or reported dark zones in the district.
                                        </p>
                                    </div>
                                </div>
                                
                                <button 
                                    onClick={() => setIsAlertEnabled(!isAlertEnabled)}
                                    className={`w-full py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                                        isAlertEnabled 
                                            ? 'bg-pink-600 text-white shadow-xs' 
                                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                    }`}
                                >
                                    {isAlertEnabled ? '✓ Safety Shield Enabled' : 'Enable Safety Shield Alerts'}
                                </button>
                            </div>

                            {/* Nearest support desk info */}
                            <div className="bg-white p-4.5 rounded-3xl border border-blue-100 shadow-3xs space-y-3.5">
                                <div>
                                    <span className="text-[8px] font-mono font-bold text-slate-400 uppercase tracking-wider block">SUPPORT HUB DIRECTORY</span>
                                    {supportHub ? (
                                        <>
                                            <h4 className="text-sm font-black text-slate-900 mt-1">{supportHub.name}</h4>
                                            
                                            <div className="space-y-1.5 mt-2">
                                                <p className="text-[11px] text-slate-655 flex items-center gap-1.5 font-medium">
                                                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                    <span>{supportHub.address}</span>
                                                </p>
                                                <a 
                                                    href={`tel:${supportHub.phone}`} 
                                                    className="text-[11px] font-bold text-rose-600 flex items-center gap-1.5 hover:underline w-fit"
                                                >
                                                    <Phone className="w-3.5 h-3.5 shrink-0" />
                                                    <span>Emergency Helpline: {supportHub.phone}</span>
                                                </a>
                                            </div>
                                        </>
                                    ) : (
                                        <p className="text-xs text-slate-500 font-medium py-2">Support hub info loading...</p>
                                    )}
                                </div>

                                {dutyOfficer ? (
                                    <div className="p-2.5 bg-blue-50/50 rounded-2xl border border-blue-100 flex items-center gap-2.5">
                                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                                            <User className="w-4 h-4 text-blue-700" />
                                        </div>
                                        <div className="text-[10px]">
                                            <p className="text-[8px] text-blue-800 font-bold uppercase tracking-wider leading-none">Duty Officer Assigned</p>
                                            <p className="text-slate-900 font-extrabold mt-0.5">{dutyOfficer.name}</p>
                                            <p className="text-slate-500 font-mono text-[9px] mt-0.5">Direct: {dutyOfficer.phone}</p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="p-2.5 bg-blue-50/50 rounded-2xl border border-blue-100 text-center text-xs text-slate-500 font-medium">Duty officer data pending...</div>
                                )}
                            </div>

                            {/* Scheduling custom alarm */}
                            <div className="bg-white p-4.5 rounded-3xl border border-pink-100/80 shadow-3xs space-y-3">
                                <div className="flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-pink-500" />
                                    <h4 className="text-xs font-extrabold text-slate-900 uppercase">Schedule Wellness Check-in</h4>
                                </div>
                                
                                <p className="text-[10px] text-slate-500 leading-normal">
                                    Headed somewhere? Schedule a timer check. If not cleared by you, our Central Support Desk triggers an immediate dispatch alert.
                                </p>

                                <div className="flex gap-2">
                                    <input 
                                        type="time" 
                                        value={scheduleTime}
                                        onChange={(e) => setScheduleTime(e.target.value)}
                                        className="flex-1 p-2 bg-slate-50 rounded-xl border border-slate-200 text-slate-800 text-xs font-mono focus:ring-1 focus:ring-pink-500 outline-none"
                                    />
                                    <button 
                                        onClick={scheduleEmergencyAlert}
                                        className="bg-pink-600 hover:bg-pink-700 text-white font-extrabold text-xs px-4 rounded-xl transition-all shadow-xs cursor-pointer"
                                    >
                                        Schedule
                                    </button>
                                </div>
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
                                <Network className="w-4 h-4 text-pink-600 animate-pulse" />
                                <span className="text-xs font-black text-slate-800 uppercase tracking-tight">Women's Safety Dept Hierarchy</span>
                            </div>
                            <AccountabilityHierarchy highlightedId="marcus-vance" initialDept="safety" />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
