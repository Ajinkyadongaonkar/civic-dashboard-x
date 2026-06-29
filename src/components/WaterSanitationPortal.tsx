import React, { useState } from 'react';
import { 
  Droplet, Waves, Calendar, Clock, AlertTriangle, 
  CheckCircle, Plus, Activity, RefreshCw, Sliders, 
  Thermometer, User, Mail, Phone, Award, Shield, 
  HelpCircle, Trash2, CheckCircle2, Network
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CivicIncident, CommunityDrive, WaterSchedule } from '../types';
import { AccountabilityHierarchy } from './AccountabilityHierarchy';

interface WaterSanitationPortalProps {
  incidents: CivicIncident[];
  setIncidents: React.Dispatch<React.SetStateAction<CivicIncident[]>>;
  waterTankLevel: number;
  setWaterTankLevel: (level: number) => void;
  waterReleaseDate: string;
  setWaterReleaseDate: (date: string) => void;
  waterDelayReason: string;
  setWaterDelayReason: (reason: string) => void;
  isWaterDelayed: boolean;
  setIsWaterDelayed: (delayed: boolean) => void;
  drives: CommunityDrive[];
  setDrives: React.Dispatch<React.SetStateAction<CommunityDrive[]>>;
  waterSchedules?: WaterSchedule[];
}


export const WaterSanitationPortal: React.FC<WaterSanitationPortalProps> = ({
  incidents,
  setIncidents,
  waterTankLevel,
  setWaterTankLevel,
  waterReleaseDate,
  setWaterReleaseDate,
  waterDelayReason,
  setWaterDelayReason,
  isWaterDelayed,
  setIsWaterDelayed,
  drives,
  setDrives,
  waterSchedules = [],
}) => {
  const isHindi = localStorage.getItem('appLanguage') === 'hi';
  const lh = (en: string, hi: string) => isHindi ? hi : en;

  // Local water quality parameters
  const [phValue, setPhValue] = useState<number>(0);
  const [turbidity, setTurbidity] = useState<number>(0);
  const [chlorine, setChlorine] = useState<number>(0);
  const [temperature, setTemperature] = useState<number>(0);
  const [sensorStatus, setSensorStatus] = useState<'online' | 'refreshing'>('online');

  // Footprint calculator local state
  const [showerMinutes, setShowerMinutes] = useState<number>(0);
  const [laundryLoads, setLaundryLoads] = useState<number>(0);
  const [lawnWatering, setLawnWatering] = useState<number>(0); // minutes/week
  const [showFootprintResult, setShowFootprintResult] = useState<boolean>(false);

  // Quick report local state
  const [newReportTitle, setNewReportTitle] = useState<string>('');
  const [newReportDesc, setNewReportDesc] = useState<string>('');
  const [newReportWard, setNewReportWard] = useState<string>('');
  const [newReportSeverity, setNewReportSeverity] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [successMsg, setSuccessMsg] = useState<string>('');

  // Local grid selected point for interactive simulation map
  const [selectedGridSector, setSelectedGridSector] = useState<string | null>(null);
  const [pressureStatus, setPressureStatus] = useState<Record<string, 'Normal' | 'Overpressure' | 'Low Pressure'>>({});

  // Calculate stats
  const isDummyId = (id: string) => {
    const dummyPatterns = ['INC-2026-E-DUMMY', 'INC-2026-FINAL-VERIFY', 'INC-2026-COMMUNITY-TRUST', 'INC-2026-I', 'INC-H2O', 'INC-2026-R', 'INC-2026-TREE'];
    return dummyPatterns.some(p => id.startsWith(p));
  };

  const waterIncidents = incidents.filter(inc => {
    if (isDummyId(inc.id)) return false;
    const title = inc.title.toLowerCase();
    const desc = inc.description.toLowerCase();
    return (
      inc.category === 'Infrastructure' ||
      title.includes('water') ||
      title.includes('leak') ||
      title.includes('pump') ||
      title.includes('drain') ||
      desc.includes('water') ||
      desc.includes('leak')
    );
  });

  const activeWaterIncidentsCount = waterIncidents.filter(i => i.status !== 'Resolved').length;

  // Sensor refresh handler
  const handleRefreshSensors = () => {
    setSensorStatus('refreshing');
    setTimeout(() => {
      setPhValue(Number((7.1 + Math.random() * 0.3).toFixed(2)));
      setTurbidity(Number((0.9 + Math.random() * 0.5).toFixed(2)));
      setChlorine(Number((1.2 + Math.random() * 0.6).toFixed(2)));
      setTemperature(Math.floor(18 + Math.random() * 4));
      setSensorStatus('online');
    }, 1200);
  };

  // Quick report action
  const handleQuickReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReportTitle.trim()) return;

    const newInc: CivicIncident = {
      id: `INC-H2O-${Math.floor(1000 + Math.random() * 9000)}`,
      title: newReportTitle,
      category: 'Infrastructure',
      ward: newReportWard,
      coordinates: { 
        x: 100 + Math.floor(Math.random() * 300), 
        y: 80 + Math.floor(Math.random() * 200) 
      },
      status: 'Awaiting Verification',
      timestamp: 'Just Now',
      description: newReportDesc || `Citizen priority report regarding water infrastructure or sanitation quality. Reported via dedicated Portal.`,
      reportedBy: 'Citizen Node',
      severity: newReportSeverity,
      verificationCount: 0,
      verifiedBy: []
    };

    setIncidents(prev => [newInc, ...prev]);
    setNewReportTitle('');
    setNewReportDesc('');
    setSuccessMsg('Issue logged successfully! Map grid point assigned.');
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  // Volunteer campaign
  const handleVolunteer = (title: string) => {
    setDrives(prev => prev.map(drive => {
      if (drive.title.toLowerCase().includes('water') || drive.title === title) {
        return { ...drive, volunteers: drive.volunteers + 1 };
      }
      return drive;
    }));
    alert(`Thank you for registering to volunteer for: ${title}!`);
  };

  // Direct average consumption stats:
  // Shower: ~2.1 gallons per minute
  // Laundry: ~15 gallons per load
  // Lawn: ~9 gallons per minute
  const totalWeeklyGallons = (showerMinutes * 7 * 2.1) + (laundryLoads * 15) + (lawnWatering * 9);
  const dailyFootprint = Math.round(totalWeeklyGallons / 7);
  const districtAvg = 0; // district average placeholder
  const targetDiff = dailyFootprint - districtAvg;

  const [activeDepartment, setActiveDepartment] = useState<'water_supply' | 'drainage' | 'health'>('water_supply');
  const [activeSubTab, setActiveSubTab] = useState<'status' | 'schedule' | 'hierarchy'>('status');

  return (
    <div className="space-y-4" id="water-sanitation-portal">
      
      {/* Sub-tab pills for mobile viewing - congestion free navigation */}
      <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200/60 relative z-10" id="water-portal-sub-tabs">
        <button
          onClick={() => setActiveSubTab('status')}
          className={`flex-1 text-[10px] sm:text-xs font-extrabold py-2 px-1 rounded-xl transition-all cursor-pointer ${
            activeSubTab === 'status'
              ? 'bg-white text-indigo-600 shadow-xs'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          📊 {lh('Status', 'स्थिति')}
        </button>
        <button
          onClick={() => setActiveSubTab('schedule')}
          className={`flex-1 text-[10px] sm:text-xs font-extrabold py-2 px-1 rounded-xl transition-all cursor-pointer ${
            activeSubTab === 'schedule'
              ? 'bg-white text-indigo-600 shadow-xs'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          ⏱️ {lh('Supply', 'आपूर्ति')}
        </button>
        <button
          onClick={() => setActiveSubTab('hierarchy')}
          className={`flex-1 text-[10px] sm:text-xs font-extrabold py-2 px-1 rounded-xl transition-all cursor-pointer ${
            activeSubTab === 'hierarchy'
              ? 'bg-white text-indigo-600 shadow-xs'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          🌳 {lh('Hierarchy', 'अधिकारी')}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeSubTab === 'status' && (
          <motion.div
            key={`status-${activeDepartment}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="space-y-4"
          >
            {activeDepartment === 'water_supply' && (
              <>
                {/* Storage level card */}
                <div className="bg-white border border-slate-200 p-4 rounded-3xl shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                        <Droplet className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-extrabold text-slate-900 uppercase">Storage &amp; Capacity</h4>
                        <p className="text-[9px] text-slate-400 font-mono">Ref-H2O Tank</p>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-bold text-slate-850 bg-slate-50 px-2 py-0.5 rounded-full border border-slate-100">
                      {waterTankLevel}%
                    </span>
                  </div>

                  {/* level Gauge */}
                  <div className="relative h-28 bg-slate-50 border border-slate-150/80 rounded-2xl flex items-center justify-center overflow-hidden">
                    <div 
                      className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-blue-600 to-blue-500 transition-all duration-700 ease-out flex items-center justify-center" 
                      style={{ height: `${waterTankLevel}%` }}
                    >
                      <div className="absolute inset-x-0 -top-1.5 h-1.5 bg-blue-400/40 animate-pulse" />
                      <div className="text-white font-mono text-center select-none">
                        <Waves className="w-4 h-4 mx-auto mb-0.5 animate-bounce" />
                        <span className="text-lg font-black">{waterTankLevel}%</span>
                      </div>
                    </div>
                    <span className="absolute top-2 right-2 text-[8px] font-mono text-slate-400 bg-white border border-slate-150 px-1.5 py-0.5 rounded-full font-bold">
                      {lh('Live Monitoring', 'लाइव मॉनिटरिंग')}
                    </span>
                  </div>

                  {waterTankLevel < 40 && (
                    <div className="bg-red-50 border border-red-150 p-2.5 rounded-xl text-red-900 text-[10px] font-bold flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 animate-pulse" />
                      <span>Storage below standard operating level</span>
                    </div>
                  )}
                </div>

                {/* Ward-wise real-time storage units */}
                <div className="bg-white border border-slate-200 p-5 rounded-[28px] shadow-xs space-y-4">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wide">💧 Ward Water Storage Units</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {waterSchedules.map(ward => (
                      <div key={ward.wardId} className="bg-slate-50 border border-slate-100 p-4 rounded-2xl space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-extrabold text-slate-800">{ward.wardId}</span>
                          <span className="text-[10px] font-mono font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                            {ward.tankLevel || 0}%
                          </span>
                        </div>
                        {/* Battery-like gauge */}
                        <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-blue-500 rounded-full transition-all duration-500" 
                            style={{ width: `${ward.tankLevel || 0}%` }}
                          />
                        </div>
                        <p className="text-[8px] font-mono font-bold text-slate-400 uppercase">Capacity Status</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Chemical diagnostics card */}
                <div className="bg-white border border-slate-200 p-4 rounded-3xl shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                        <Activity className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-extrabold text-slate-900 uppercase">Chemical Diagnostics</h4>
                        <p className="text-[9px] text-slate-400 font-mono">Real-time Sensors</p>
                      </div>
                    </div>
                    <button
                      onClick={handleRefreshSensors}
                      className={`p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all ${sensorStatus === 'refreshing' ? 'animate-spin' : ''}`}
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-slate-50 p-2 rounded-xl border border-slate-100">
                      <span className="text-[8px] font-bold text-slate-400 uppercase font-mono block">pH LEVEL</span>
                      <span className="text-xs font-extrabold text-slate-800">{phValue} pH</span>
                      <span className="text-[8px] font-mono block text-emerald-600 font-bold mt-0.5">✓ Neutral</span>
                    </div>

                    <div className="bg-slate-50 p-2 rounded-xl border border-slate-100">
                      <span className="text-[8px] font-bold text-slate-400 uppercase font-mono block">TURBIDITY</span>
                      <span className="text-xs font-extrabold text-slate-800">{turbidity} NTU</span>
                      <span className="text-[8px] font-mono block text-blue-600 font-bold mt-0.5">✓ Clear</span>
                    </div>

                    <div className="bg-slate-50 p-2 rounded-xl border border-slate-100">
                      <span className="text-[8px] font-bold text-slate-400 uppercase font-mono block">CHLORINE</span>
                      <span className="text-xs font-extrabold text-slate-800">{chlorine} mg/L</span>
                      <span className="text-[8px] font-mono block text-indigo-650 font-bold mt-0.5">✓ Sterile</span>
                    </div>

                    <div className="bg-slate-50 p-2 rounded-xl border border-slate-100">
                      <span className="text-[8px] font-bold text-slate-400 uppercase font-mono block">TEMPERATURE</span>
                      <span className="text-xs font-extrabold text-slate-800">{temperature}°C</span>
                      <span className="text-[8px] font-mono block text-slate-500 mt-0.5">{Math.round(temperature * 1.8 + 32)}°F</span>
                    </div>
                  </div>
                </div>
              </>
            )}

            {activeDepartment === 'drainage' && (
              <>
                <div className="bg-white border border-slate-200 p-4 rounded-3xl shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-slate-100 text-slate-600 rounded-xl">
                        <Waves className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-extrabold text-slate-900 uppercase">Drainage Flow</h4>
                        <p className="text-[9px] text-slate-400 font-mono">Main Sewer Lines</p>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                      Optimal
                    </span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-150">
                    <div className="flex justify-between text-xs mb-2">
                      <span className="font-bold text-slate-600">Flow Rate</span>
                      <span className="font-mono font-bold text-slate-800">450 L/s</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-1.5">
                      <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: '45%' }}></div>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 p-4 rounded-3xl shadow-xs space-y-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="p-2 bg-amber-50 text-amber-600 rounded-xl">
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-extrabold text-slate-900 uppercase">Blockage Risk</h4>
                      <p className="text-[9px] text-slate-400 font-mono">AI Predictive Model</p>
                    </div>
                  </div>
                  <div className="p-3 bg-amber-50 border border-amber-100 rounded-2xl text-[10px] text-amber-900 font-medium">
                    Sector 4 shows a 15% increase in silt accumulation. Preventative maintenance scheduled for next week.
                  </div>
                </div>
              </>
            )}

            {activeDepartment === 'health' && (
              <>
                <div className="bg-white border border-slate-200 p-4 rounded-3xl shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-rose-50 text-rose-600 rounded-xl">
                        <Thermometer className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-extrabold text-slate-900 uppercase">Epidemic Watch</h4>
                        <p className="text-[9px] text-slate-400 font-mono">Vector-borne Diseases</p>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                      Low Risk
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-3 bg-slate-50 border border-slate-100 rounded-2xl">
                      <span className="block text-[9px] font-bold text-slate-400 uppercase">Reported Cases</span>
                      <span className="text-lg font-black text-slate-800">0</span>
                      <span className="block text-[8px] text-slate-400 mt-1">Last 7 days</span>
                    </div>
                    <div className="p-3 bg-slate-50 border border-slate-100 rounded-2xl">
                      <span className="block text-[9px] font-bold text-slate-400 uppercase">Mosquito Index</span>
                      <span className="text-lg font-black text-emerald-600">0.2</span>
                      <span className="block text-[8px] text-slate-400 mt-1">Normal &lt; 1.0</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 p-4 rounded-3xl shadow-xs space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                      <User className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-extrabold text-slate-900 uppercase">Sanitation Teams</h4>
                      <p className="text-[9px] text-slate-400 font-mono">Active Deployment</p>
                    </div>
                  </div>
                  <div className="p-3 bg-slate-50 border border-slate-150 rounded-2xl flex justify-between items-center">
                    <div>
                      <span className="block text-xs font-bold text-slate-700">Sector 1 & 2 Cleaning</span>
                      <span className="block text-[9px] text-slate-500">Currently active - 14 workers</span>
                    </div>
                    <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded-lg text-[9px] font-bold">On Duty</span>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}

        {activeSubTab === 'schedule' && (
          <motion.div
            key={`schedule-${activeDepartment}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="space-y-4"
          >
            {activeDepartment === 'water_supply' && (
              <div className="space-y-4">
                <div className="bg-white border border-slate-200 p-4 rounded-3xl shadow-xs space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-purple-50 text-purple-600 rounded-xl">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-extrabold text-slate-900 uppercase">Supply Schedule</h4>
                      <p className="text-[9px] text-slate-400 font-mono">Automated Release Matrix</p>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-150/80">
                    <span className="block text-[8px] font-mono font-bold text-slate-400 uppercase mb-0.5">Target Distribution:</span>
                    <p className="text-sm font-extrabold text-indigo-600 flex items-center gap-1.5">
                      <Clock className="w-4 h-4 stroke-[2.2]" /> {waterReleaseDate}
                    </p>
                  </div>

                  <div className="bg-indigo-50 border border-indigo-150 p-3 rounded-2xl text-[10px] font-sans text-indigo-800 leading-relaxed">
                    <strong>📢 {lh('Localized Advisory:', 'स्थानीय सलाह:')}</strong> {lh('Valve distribution opens automatically and sequentially across all Ward Sectors. Real-time updates will appear here.', 'वाल्व वितरण सभी वार्ड क्षेत्रों में स्वचालित और क्रमिक रूप से खुलता है। रीयल-टाइम अपडेट यहां दिखाई देंगे।')}
                  </div>
                </div>

                {/* Ward-wise Real-time timings */}
                <div className="bg-white border border-slate-200 p-5 rounded-[28px] shadow-xs space-y-4">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wide">📍 Neighborhood Supply Timings</h4>
                  <div className="grid grid-cols-1 gap-3">
                    {waterSchedules.map(schedule => (
                      <div key={schedule.wardId} className="p-4 bg-slate-50/50 border border-slate-100 rounded-2xl flex items-center justify-between">
                        <div>
                          <h5 className="text-xs font-extrabold text-slate-900">{schedule.wardId}</h5>
                          <p className="text-[9px] text-slate-400 mt-0.5">Officer: <span className="text-indigo-600 font-bold">{schedule.assignedOfficerName || 'Unassigned'}</span></p>
                        </div>
                        <div className="text-right">
                          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-xl border border-indigo-100">
                            <Clock className="w-3.5 h-3.5" /> {schedule.timing || 'Not scheduled yet'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeDepartment === 'drainage' && (
              <div className="bg-white border border-slate-200 p-4 rounded-3xl shadow-xs space-y-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-amber-50 text-amber-600 rounded-xl">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-extrabold text-slate-900 uppercase">Desilting Schedule</h4>
                    <p className="text-[9px] text-slate-400 font-mono">Pre-Monsoon Preparedness</p>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-150/80">
                  <span className="block text-[8px] font-mono font-bold text-slate-400 uppercase mb-0.5">Next Planned Drive:</span>
                  <p className="text-sm font-extrabold text-slate-800 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 stroke-[2.2] text-amber-500" /> Sector 4 & 5
                  </p>
                </div>

                <div className="bg-amber-50 border border-amber-150 p-3 rounded-2xl text-[10px] font-sans text-amber-800 leading-relaxed">
                  <strong>📢 {lh('Advisory:', 'सलाह:')}</strong> Heavy machinery will be deployed next week for deep sewer cleaning. Please avoid parking on main drainage lines.
                </div>
              </div>
            )}

            {activeDepartment === 'health' && (
              <div className="bg-white border border-slate-200 p-4 rounded-3xl shadow-xs space-y-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-extrabold text-slate-900 uppercase">Fogging & Vaccination</h4>
                    <p className="text-[9px] text-slate-400 font-mono">Public Health Drives</p>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-150/80">
                  <span className="block text-[8px] font-mono font-bold text-slate-400 uppercase mb-0.5">Vector Control Fogging:</span>
                  <p className="text-sm font-extrabold text-slate-800 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 stroke-[2.2] text-emerald-500" /> Today, 18:00 hrs
                  </p>
                </div>

                <div className="bg-emerald-50 border border-emerald-150 p-3 rounded-2xl text-[10px] font-sans text-emerald-800 leading-relaxed">
                  <strong>📢 {lh('Advisory:', 'सलाह:')}</strong> Keep windows closed between 18:00 and 19:00 hrs in Sector 3 during the anti-dengue fogging drive.
                </div>
              </div>
            )}
          </motion.div>
        )}

        {activeSubTab === 'hierarchy' && (
          <motion.div
            key={`hierarchy-${activeDepartment}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="space-y-4"
          >
            <div className="bg-white border border-slate-200 p-4 rounded-3xl shadow-xs space-y-3" id="mobile-embedded-hierarchy-card">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                <Network className="w-4 h-4 text-indigo-600 animate-pulse" />
                <div>
                  <h4 className="text-xs font-extrabold text-slate-900 uppercase">
                    {activeDepartment === 'water_supply' ? 'Water Dept Hierarchy' : activeDepartment === 'drainage' ? 'Drainage Dept Hierarchy' : 'Health Dept Hierarchy'}
                  </h4>
                  <p className="text-[9px] text-slate-400 font-mono">Live mobile accountability map & structure</p>
                </div>
              </div>
              
              <div className="border border-slate-100 rounded-2xl overflow-hidden bg-slate-50/20 p-1">
                <AccountabilityHierarchy 
                  initialDept={
                    activeDepartment === 'water_supply' ? 'water' : 
                    activeDepartment === 'drainage' ? 'water' : 'health'
                  } 
                  highlightedId="marcus-vance" 
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
