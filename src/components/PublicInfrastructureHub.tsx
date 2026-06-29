import React, { useState } from 'react';
import { 
  Building2, School, Landmark, Search, ShieldCheck, Trash2, 
  Droplet, CheckCircle2, ChevronDown, ChevronUp, MapPin, 
  AlertTriangle, Calendar, Star, Users, Sparkles, Plus, Send
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CivicIncident } from '../types';
import { useCredits } from '../contexts/CreditsContext';

interface PublicFacility {
  id: string;
  name: string;
  type: 'school' | 'hospital' | 'college';
  ward: string;
  cleanlinessScore: number;
  healthScore: number;
  studentCount?: number;
  bedCount?: number;
  lastInspected: string;
  supervisor: string;
  coords: string;
  metrics: {
    toilets: number;
    drinkingWater: number;
    wasteSegregation: number;
    structuralSafety: number;
  };
}

interface PublicInfrastructureHubProps {
  onRaiseIncident?: (title: string, category: string) => void;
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

export const PublicInfrastructureHub: React.FC<PublicInfrastructureHubProps> = ({
  onRaiseIncident,
  t,
  locationInfo
}) => {
  const isHindi = localStorage.getItem('appLanguage') === 'hi';
  const lh = (en: string, hi: string) => isHindi ? hi : en;
  const { userCredits, setUserCredits } = useCredits();

  const [facilities, setFacilities] = useState<PublicFacility[]>([]);
  
  // Seed facilities from locationInfo or defaults
  React.useEffect(() => {
    if (facilities.length > 0) return;

    const seedFacilities: PublicFacility[] = [];
    
    // Process schools
    if (locationInfo?.schools) {
      locationInfo.schools.split(',').forEach((name, idx) => {
        seedFacilities.push({
          id: `FAC-SCH-${idx}`,
          name: name.trim(),
          type: 'school',
          ward: 'Central Ward',
          cleanlinessScore: 75 + Math.floor(Math.random() * 20),
          healthScore: 80 + Math.floor(Math.random() * 15),
          studentCount: 400 + Math.floor(Math.random() * 800),
          lastInspected: '14 Days Ago',
          supervisor: 'Dr. Ramesh Kumar',
          coords: `${150 + idx * 40},${150 + idx * 30}`,
          metrics: {
            toilets: 70,
            drinkingWater: 85,
            wasteSegregation: 60,
            structuralSafety: 90
          }
        });
      });
    }

    // Process hospitals
    if (locationInfo?.hospitals) {
      locationInfo.hospitals.split(',').forEach((name, idx) => {
        seedFacilities.push({
          id: `FAC-HOS-${idx}`,
          name: name.trim(),
          type: 'hospital',
          ward: 'Central Ward',
          cleanlinessScore: 85 + Math.floor(Math.random() * 10),
          healthScore: 90 + Math.floor(Math.random() * 5),
          bedCount: 50 + Math.floor(Math.random() * 200),
          lastInspected: '5 Days Ago',
          supervisor: 'Dr. Anita Sharma',
          coords: `${200 + idx * 50},${100 + idx * 40}`,
          metrics: {
            toilets: 90,
            drinkingWater: 95,
            wasteSegregation: 80,
            structuralSafety: 95
          }
        });
      });
    }

    // Process colleges
    if (locationInfo?.colleges) {
      locationInfo.colleges.split(',').forEach((name, idx) => {
        seedFacilities.push({
          id: `FAC-COL-${idx}`,
          name: name.trim(),
          type: 'college',
          ward: 'Central Ward',
          cleanlinessScore: 70 + Math.floor(Math.random() * 20),
          healthScore: 75 + Math.floor(Math.random() * 15),
          studentCount: 1200 + Math.floor(Math.random() * 3000),
          lastInspected: '21 Days Ago',
          supervisor: 'Prof. S. Venkatesh',
          coords: `${100 + idx * 60},${200 + idx * 20}`,
          metrics: {
            toilets: 65,
            drinkingWater: 80,
            wasteSegregation: 50,
            structuralSafety: 85
          }
        });
      });
    }

    // If still empty (no locationInfo yet), add some defaults
    if (seedFacilities.length === 0) {
      seedFacilities.push({
        id: 'FAC-SCH-DEF',
        name: 'Central Government Senior Secondary',
        type: 'school',
        ward: 'Central Ward',
        cleanlinessScore: 82,
        healthScore: 88,
        studentCount: 850,
        lastInspected: '10 Days Ago',
        supervisor: 'Principal Meena Das',
        coords: '210,140',
        metrics: { toilets: 80, drinkingWater: 90, wasteSegregation: 75, structuralSafety: 85 }
      });
      seedFacilities.push({
        id: 'FAC-HOS-DEF',
        name: 'District Civil Hospital',
        type: 'hospital',
        ward: 'Westside',
        cleanlinessScore: 91,
        healthScore: 94,
        bedCount: 250,
        lastInspected: '2 Days Ago',
        supervisor: 'Dr. K.P. Singh (CMO)',
        coords: '120,180',
        metrics: { toilets: 95, drinkingWater: 90, wasteSegregation: 85, structuralSafety: 95 }
      });
    }

    setFacilities(seedFacilities);
  }, [locationInfo]);

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<'school' | 'hospital' | 'college'>('school');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedWard, setSelectedWard] = useState<string>('all');

  // Interactive Auditing States
  const [auditFacilityId, setAuditFacilityId] = useState<string | null>(null);
  const [toiletScore, setToiletScore] = useState<number>(80);
  const [waterScore, setWaterScore] = useState<number>(80);
  const [wasteScore, setWasteScore] = useState<number>(80);
  const [safetyScore, setSafetyScore] = useState<number>(80);
  const [auditError, setAuditError] = useState<string | null>(null);

  // Deep Cleaning booking state
  const [bookingCleanlinessId, setBookingCleanlinessId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedId(prev => prev === id ? null : id);
  };

  const handleOpenAudit = (facilityId: string) => {
    // Check if audited in the last 30 days
    const lastAudits = JSON.parse(localStorage.getItem('infraLastAudits') || '{}');
    const lastAuditDate = lastAudits[facilityId];
    if (lastAuditDate) {
      const diffDays = Math.ceil(Math.abs(new Date().getTime() - new Date(lastAuditDate).getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays < 30) {
        setAuditError(`You have already audited this facility this month. Please wait ${30 - diffDays} days.`);
      } else {
        setAuditError(null);
      }
    } else {
      setAuditError(null);
    }
    setAuditFacilityId(facilityId);
    setToiletScore(80);
    setWaterScore(80);
    setWasteScore(80);
    setSafetyScore(80);
  };

  const handleAuditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!auditFacilityId || auditError) return;

    // Save audit date
    const lastAudits = JSON.parse(localStorage.getItem('infraLastAudits') || '{}');
    lastAudits[auditFacilityId] = new Date().toISOString();
    localStorage.setItem('infraLastAudits', JSON.stringify(lastAudits));

    setFacilities(prev => prev.map(fac => {
      if (fac.id === auditFacilityId) {
        // Calculate new metrics
        const newMetrics = {
          toilets: toiletScore,
          drinkingWater: waterScore,
          wasteSegregation: wasteScore,
          structuralSafety: safetyScore
        };
        // Recalculate average scores
        const newCleanliness = Math.round((toiletScore + wasteScore + waterScore) / 3);
        const newHealth = Math.round((toiletScore + waterScore + safetyScore) / 3);
        return {
          ...fac,
          cleanlinessScore: newCleanliness,
          healthScore: newHealth,
          metrics: newMetrics,
          lastInspected: 'Just Now (Citizen Certified)'
        };
      }
      return fac;
    }));

    // Trigger central safety/cleanliness report update notifications
    const targetFacility = facilities.find(f => f.id === auditFacilityId);
    if (targetFacility) {
      const newCleanliness = Math.round((toiletScore + wasteScore + waterScore) / 3);
      const newHealth = Math.round((toiletScore + waterScore + safetyScore) / 3);
      const requiresAction = newCleanliness < 50 || newHealth < 50;
      
      onRaiseIncident(
        `Infrastructure Safety Check: ${targetFacility.name}`,
        'Water & Sanitation',
        targetFacility.ward,
        `Citizen completed public infrastructure audit for ${targetFacility.name}. Scores updated - Toilet Hygiene: ${toiletScore}%, Water Quality: ${waterScore}%, Waste: ${wasteScore}%, Structural Health: ${safetyScore}%. Verified and updated locally.${requiresAction ? ` WARNING: Scores critically low. ${targetFacility.supervisor} is now under review.` : ''}`,
        requiresAction ? 'High' : 'Low'
      );
    }

    setAuditFacilityId(null);
  };

  const handleBookDeepCleaning = (facilityId: string) => {
    if (userCredits < 15) return;
    setUserCredits(prev => prev - 15);

    setFacilities(prev => prev.map(fac => {
      if (fac.id === facilityId) {
        return {
          ...fac,
          cleanlinessScore: Math.min(100, fac.cleanlinessScore + 18),
          healthScore: Math.min(100, fac.healthScore + 10),
          metrics: {
            toilets: Math.min(100, fac.metrics.toilets + 20),
            drinkingWater: Math.min(100, fac.metrics.drinkingWater + 15),
            wasteSegregation: Math.min(100, fac.metrics.wasteSegregation + 25),
            structuralSafety: fac.metrics.structuralSafety
          },
          lastInspected: 'Deep Cleaned via Credits Program'
        };
      }
      return fac;
    }));

    const targetFacility = facilities.find(f => f.id === facilityId);
    if (targetFacility) {
      onRaiseIncident(
        `Deep Cleaning Completed: ${targetFacility.name}`,
        'Waste Management',
        targetFacility.ward,
        `Citizen spent 15 Welfare Credits to dispatch an emergency deep cleaning crew to ${targetFacility.name}. High-grade sanitization and general refurbishment fully resolved!`,
        'Low'
      );
    }
    
    setBookingCleanlinessId(null);
  };

  const handleReportIssueDirect = (facility: PublicFacility) => {
    onRaiseIncident(
      `Infrastructure Defect: ${facility.name}`,
      facility.type === 'hospital' ? 'Water & Sanitation' : 'Waste Management',
      facility.ward,
      `Unsatisfactory maintenance and cleanliness noted at ${facility.name}. Specific indicators: Cleanliness score is ${facility.cleanlinessScore}%, Health/Structural score is ${facility.healthScore}%. Immediate inspect is requested.`,
      facility.cleanlinessScore < 50 ? 'High' : 'Medium'
    );
  };

  const filteredFacilities = facilities.filter(fac => {
    const matchesFilter = fac.type === selectedFilter;
    const matchesWard = selectedWard === 'all' || fac.ward.includes(selectedWard);
    const matchesSearch = fac.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          fac.ward.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesWard && matchesSearch;
  });

  // Calculate high-level ward stats
  const averageCleanliness = facilities.length > 0 ? Math.round(
    facilities.reduce((acc, f) => acc + f.cleanlinessScore, 0) / facilities.length
  ) : 0;
  const averageHealth = facilities.length > 0 ? Math.round(
    facilities.reduce((acc, f) => acc + f.healthScore, 0) / facilities.length
  ) : 0;

  const facilitiesByType = {
    school: filteredFacilities.filter(f => f.type === 'school'),
    hospital: filteredFacilities.filter(f => f.type === 'hospital'),
    college: filteredFacilities.filter(f => f.type === 'college'),
  };

  return (
    <div className="space-y-8 animate-fadeIn w-full" id="public-infrastructure-hub">
      {/* City Pulse Stats - Professional Registry Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-slate-100 pb-6 gap-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Public Facilities Registry</h2>
          <p className="text-xs font-bold text-slate-500 mt-2">Real-time Infrastructure Hygiene & Safety Monitor</p>
        </div>
        <div className="flex gap-6 sm:gap-8">
          <div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">City Cleanliness</span>
            <span className="text-2xl sm:text-3xl font-mono font-black text-emerald-600">{averageCleanliness}%</span>
          </div>
          <div className="w-px h-12 bg-slate-200" />
          <div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Structural Safety</span>
            <span className="text-2xl sm:text-3xl font-mono font-black text-indigo-600">{averageHealth}%</span>
          </div>
        </div>
      </div>

      {/* Modern Filter Strip */}
      <div className="space-y-6">
        {/* Tabs */}
        <div className="flex flex-wrap border-b border-slate-100 w-full gap-2 sm:gap-6 justify-center sm:justify-start">
          {['school', 'hospital', 'college'].map(tab => (
            <button
              key={tab}
              onClick={() => setSelectedFilter(tab as any)}
              className={`flex-1 sm:flex-none px-2 sm:px-6 py-3 sm:py-4 text-[11px] sm:text-xs font-bold transition-all cursor-pointer whitespace-nowrap border-b-2 text-center ${
                selectedFilter === tab
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
              }`}
            >
              {tab === 'school' ? lh('Schools', 'स्कूल') : tab === 'hospital' ? lh('Hospitals', 'अस्पताल') : lh('Colleges', 'कॉलेज')}
            </button>
          ))}
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
            <input
              type="text"
              placeholder={lh('Search facility...', 'सुविधा खोजें...')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all shadow-sm"
            />
          </div>
          
          <select
            value={selectedWard}
            onChange={(e) => setSelectedWard(e.target.value)}
            className="w-full sm:w-48 bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium text-slate-700 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 cursor-pointer shadow-sm appearance-none"
          >
            <option value="all">{lh('All Wards', 'सभी वार्ड')}</option>
            <option value="Ward A">{lh('Ward A', 'वार्ड ए')}</option>
            <option value="Ward B">{lh('Ward B', 'वार्ड बी')}</option>
            <option value="Ward C">{lh('Ward C', 'वार्ड सी')}</option>
            <option value="Ward D">{lh('Ward D', 'वार्ड डी')}</option>
          </select>
        </div>
      </div>

      {/* Grouped Facility Grid */}
      <div className="space-y-12">
        {['school', 'hospital', 'college'].map((type) => {
          if (selectedFilter !== type) return null;

          const Icon = type === 'school' ? School : type === 'hospital' ? Building2 : Landmark;
          const typeLabel = type === 'school' ? 'Government Schools' : type === 'hospital' ? 'Public Medical Centers' : 'Government Colleges';
          const typeColor = type === 'school' ? 'text-amber-500 bg-amber-50 border-amber-100' : type === 'hospital' ? 'text-rose-500 bg-rose-50 border-rose-100' : 'text-indigo-500 bg-indigo-50 border-indigo-100';
          const aiNearest = type === 'school' ? locationInfo?.schools : type === 'hospital' ? locationInfo?.hospitals : locationInfo?.colleges;
          const currentFacilities = facilitiesByType[type as keyof typeof facilitiesByType];

          return (
            <div key={type} className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className={`p-2.5 rounded-xl border ${typeColor}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 leading-tight">{typeLabel}</h3>
                    <span className="text-xs font-semibold text-slate-500">{currentFacilities.length} Verified Institutions</span>
                  </div>
                </div>

                {aiNearest && (
                  <div className="bg-linear-to-r from-indigo-50 to-white border border-indigo-100 p-3.5 rounded-2xl flex items-center gap-4 max-w-md shadow-3xs">
                    <div className="p-2.5 bg-white rounded-xl shadow-xs border border-indigo-50">
                      <Sparkles className="w-4 h-4 text-indigo-600 animate-pulse" />
                    </div>
                    <div className="flex-1">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">{lh('AI Location Scout Discovery', 'AI स्थान स्काउट खोज')}</p>
                      <div className="space-y-1">
                        {aiNearest.split(',').map((val, idx) => (
                          <div key={idx} className="flex items-center gap-1.5">
                            <div className="w-1 h-1 rounded-full bg-indigo-500" />
                            <p className="text-[11px] font-extrabold text-slate-800 uppercase tracking-tight truncate">{val.trim()}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="p-2 bg-indigo-600 text-white rounded-lg">
                       <MapPin className="w-3.5 h-3.5" />
                    </div>
                  </div>
                )}
              </div>

              {currentFacilities.length === 0 ? (
                <div className="bg-slate-50 border border-slate-100 rounded-3xl p-12 text-center space-y-4">
                  <div className="mx-auto w-16 h-16 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center">
                    <Search className="w-8 h-8 text-slate-300" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-600">No local registry items found for this ward</h4>
                    <p className="text-xs text-slate-400 mt-1 max-w-[200px] mx-auto">AI has scouted nearest options above. You can also report a new facility for verification.</p>
                  </div>
                  <button 
                    onClick={() => onRaiseIncident?.(`Register Facility: ${typeLabel}`, 'Infrastructure')}
                    className="p-3 px-6 bg-white border border-slate-200 text-slate-700 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-colors shadow-3xs"
                  >
                    Raise Registry Request
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {currentFacilities.map(facility => {
                    const isExpanded = expandedId === facility.id;
                    const scoreColor = facility.cleanlinessScore >= 80 ? 'text-emerald-600' : facility.cleanlinessScore >= 50 ? 'text-amber-600' : 'text-rose-600';
                    const safetyColor = facility.healthScore >= 80 ? 'text-emerald-600' : facility.healthScore >= 50 ? 'text-amber-600' : 'text-rose-600';

                    return (
                      <div 
                        key={facility.id}
                        className={`group bg-white border transition-all duration-300 rounded-2xl overflow-hidden ${
                          isExpanded ? 'border-indigo-200 shadow-lg shadow-indigo-100/50' : 'border-slate-200 hover:border-indigo-300 hover:shadow-md'
                        }`}
                      >
                      <div 
                        onClick={() => toggleExpand(facility.id)}
                        className="p-5 sm:p-6 cursor-pointer"
                      >
                        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                          <div className="space-y-1.5 flex-1">
                            <h4 className="font-bold text-slate-900 text-lg group-hover:text-indigo-600 transition-colors">
                              {facility.name}
                            </h4>
                            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                              <div className="flex items-center gap-1.5 text-slate-600">
                                <MapPin className="w-4 h-4 text-slate-400" />
                                <span className="text-sm font-medium">{facility.ward}</span>
                              </div>
                              <div className="flex items-center gap-1.5 text-slate-600">
                                <Star className="w-4 h-4 text-slate-400" />
                                <span className="text-sm font-medium">Cleanliness: <span className={`font-bold ${scoreColor}`}>{facility.cleanlinessScore}%</span></span>
                              </div>
                              <div className="flex items-center gap-1.5 text-slate-600">
                                <AlertTriangle className="w-4 h-4 text-slate-400" />
                                <span className="text-sm font-medium">Safety: <span className={`font-bold ${safetyColor}`}>{facility.healthScore}%</span></span>
                              </div>
                            </div>
                          </div>
                          
                          <div className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-colors self-end sm:self-auto ${isExpanded ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-50 text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600'}`}>
                            <ChevronDown className={`w-5 h-5 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />
                          </div>
                        </div>
                      </div>

                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="bg-slate-50/50 border-t border-slate-100"
                          >
                            <div className="p-5 sm:p-6 space-y-8">
                              {/* Detailed Metrics Grid */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                {[
                                  { label: 'Toilet Hygiene', val: facility.metrics.toilets },
                                  { label: 'Potable Water', val: facility.metrics.drinkingWater },
                                  { label: 'Waste Systems', val: facility.metrics.wasteSegregation },
                                  { label: 'Structural Integrity', val: facility.metrics.structuralSafety }
                                ].map((m, i) => (
                                  <div key={i} className="space-y-2">
                                    <div className="flex justify-between items-center">
                                      <span className="text-xs font-semibold text-slate-600">{m.label}</span>
                                      <span className="text-xs font-bold text-slate-900">{m.val}%</span>
                                    </div>
                                    <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                      <motion.div 
                                        initial={{ width: 0 }}
                                        animate={{ width: `${m.val}%` }}
                                        className={`h-full ${m.val >= 80 ? 'bg-emerald-500' : m.val >= 50 ? 'bg-amber-500' : 'bg-rose-500'}`} 
                                      />
                                    </div>
                                  </div>
                                ))}
                              </div>

                              {/* Admin Info Card */}
                              <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="flex items-center gap-4">
                                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                                    <Users className="w-5 h-5 text-slate-500" />
                                  </div>
                                  <div>
                                    <span className="text-[10px] font-bold text-slate-400 uppercase block mb-0.5">Registered Supervisor</span>
                                    <span className="text-sm font-bold text-slate-900">{facility.supervisor}</span>
                                  </div>
                                </div>
                                <div className="text-left sm:text-right">
                                   <span className="text-[10px] font-bold text-slate-400 uppercase block mb-0.5">Asset ID</span>
                                   <span className="text-xs font-mono font-bold text-slate-500">{facility.id}</span>
                                </div>
                              </div>

                              {/* Primary Actions */}
                              <div className="flex flex-col sm:flex-row gap-3">
                                <button
                                  onClick={(e) => { e.stopPropagation(); handleOpenAudit(facility.id); }}
                                  className="flex-1 py-3 bg-white border border-slate-300 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-50 hover:border-slate-400 transition-all flex items-center justify-center gap-2 shadow-sm"
                                >
                                  <Send className="w-4 h-4" /> Submit Audit
                                </button>
                                <button
                                  onClick={(e) => { e.stopPropagation(); setBookingCleanlinessId(facility.id); }}
                                  className="flex-1 py-3 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 shadow-md transition-all flex items-center justify-center gap-2"
                                >
                                  <Sparkles className="w-4 h-4 text-indigo-200" /> Request Clean
                                </button>
                              </div>

                              {/* Danger Action */}
                              <button
                                onClick={(e) => { e.stopPropagation(); handleReportIssueDirect(facility); }}
                                className="w-full text-center py-2 text-rose-600 text-xs font-bold hover:underline"
                              >
                                Report Management Negligence
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          );
        })}

        {filteredFacilities.length === 0 && (
          <div className="py-20 text-center">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Building2 className="w-8 h-8 text-slate-300" />
            </div>
            <p className="text-base font-bold text-slate-900">No matching infrastructure found</p>
            <p className="text-sm text-slate-500 mt-1">Try adjusting your filters or search terms</p>
          </div>
        )}
      </div>

      {/* Citizen Audit Modal Form */}
      {auditFacilityId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-fadeIn">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-sm bg-white rounded-[32px] border border-slate-150 p-6 shadow-xl space-y-4 relative"
          >
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-tight">Citizen Inspection Audit</h3>
                <p className="text-[9px] text-slate-450 font-bold uppercase mt-0.5">Grade current infrastructure cleanliness &amp; health</p>
              </div>
              <button 
                onClick={() => setAuditFacilityId(null)}
                className="p-1 bg-slate-50 text-slate-400 hover:text-slate-650 rounded-full"
              >
                <ChevronDown className="w-5 h-5 rotate-180" />
              </button>
            </div>

            {auditError ? (
              <div className="py-4 text-center space-y-4">
                <div className="w-12 h-12 bg-amber-50 rounded-full flex items-center justify-center mx-auto">
                  <Calendar className="w-6 h-6 text-amber-500" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">{auditError}</p>
                  <p className="text-xs text-slate-500 mt-1">To prevent spam, citizens can only submit one official infrastructure audit per facility per month.</p>
                </div>
                <button
                  onClick={() => setAuditFacilityId(null)}
                  className="w-full py-2.5 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-200 transition-colors"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleAuditSubmit} className="space-y-3.5">
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold text-slate-700">
                    <span>Toilets / Restrooms Hygiene</span>
                    <span className="font-mono text-indigo-600">{toiletScore}%</span>
                  </div>
                  <input
                    type="range" min="10" max="100" step="5"
                    value={toiletScore}
                    onChange={(e) => setToiletScore(Number(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold text-slate-700">
                    <span>Drinking Water &amp; Filtration</span>
                    <span className="font-mono text-indigo-600">{waterScore}%</span>
                  </div>
                  <input
                    type="range" min="10" max="100" step="5"
                    value={waterScore}
                    onChange={(e) => setWaterScore(Number(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold text-slate-700">
                    <span>Waste Segregation &amp; Disposal</span>
                    <span className="font-mono text-indigo-600">{wasteScore}%</span>
                  </div>
                  <input
                    type="range" min="10" max="100" step="5"
                    value={wasteScore}
                    onChange={(e) => setWasteScore(Number(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold text-slate-700">
                    <span>Structural Safety / Electricals</span>
                    <span className="font-mono text-indigo-600">{safetyScore}%</span>
                  </div>
                  <input
                    type="range" min="10" max="100" step="5"
                    value={safetyScore}
                    onChange={(e) => setSafetyScore(Number(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </div>

                <div className="pt-2">
                  <p className="text-[10px] text-slate-500 mb-3 text-center">Audits reflecting critical scores (under 50%) will automatically trigger a review of the assigned supervisor.</p>
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold shadow-md hover:bg-indigo-700 transition-colors"
                  >
                    Submit Citizen Inspection
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}

      {/* Deep Cleaning Booking Confirmation Modal */}
      {bookingCleanlinessId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-fadeIn">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-sm bg-white rounded-[32px] border border-slate-150 p-6 shadow-xl space-y-4"
          >
            <div className="flex items-start gap-3">
              <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-2xl">
                <Sparkles className="w-5 h-5 animate-spin" />
              </div>
              <div>
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-tight">Confirm Deep Cleaning</h3>
                <p className="text-[9px] text-slate-450 font-semibold leading-relaxed mt-1">
                  Are you sure you want to spend 15 Community Credits to dispatch an emergency cleaning team to this facility? This will significantly boost the local cleanliness &amp; toilet scores.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between border border-slate-150 p-3 bg-slate-50 rounded-2xl text-xs font-mono">
              <span className="text-[8px] font-bold text-slate-400 uppercase">Your Balance</span>
              <span className="font-bold text-slate-800">{userCredits} Credits → <span className="text-emerald-600 font-extrabold">{userCredits - 15} Credits</span></span>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setBookingCleanlinessId(null)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl text-[9px] font-black uppercase tracking-widest transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => handleBookDeepCleaning(bookingCleanlinessId)}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-[9px] font-black uppercase tracking-widest shadow-md shadow-emerald-500/10 transition-colors cursor-pointer"
              >
                Confirm Booking
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
