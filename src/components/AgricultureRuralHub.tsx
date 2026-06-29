import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Tractor, Zap, Clock, Hospital, CloudLightning, MapPin, AlertTriangle, CloudRain, Wind, Sprout, ChevronRight, Activity, BookOpen, Calendar, CheckCircle, Search, Loader2, Sparkles, Droplets, Users } from 'lucide-react';

interface AgricultureRuralHubProps {
  t?: (key: string) => string;
  currentUser?: any;
}

export const AgricultureRuralHub: React.FC<AgricultureRuralHubProps> = ({ t, currentUser }) => {
  const isHindi = localStorage.getItem('appLanguage') === 'hi';
  const lh = (en: string, hi: string) => isHindi ? hi : en;

  const isElectricalHead = currentUser?.role === 'Head of Electrical Department' || currentUser?.role === 'Admin';

  const [selectedVillage, setSelectedVillage] = useState('');
  const [activeTab, setActiveTab] = useState<'status' | 'schemes' | 'informants'>('status');
  
  // Informants state
  const [informants, setInformants] = useState<any[]>([
    { id: 1, name: 'Rajesh Kumar', village: 'Green Meadows', role: 'Power Informant', status: 'Active' },
    { id: 2, name: 'Suresh Patil', village: 'River Bend', role: 'Power Informant', status: 'Active' }
  ]);
  const [newInformantName, setNewInformantName] = useState('');
  const [newInformantVillage, setNewInformantVillage] = useState('');

  // Search state
  const [landArea, setLandArea] = useState('');
  const [crop, setCrop] = useState('');
  const [coords, setCoords] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [aiSchemes, setAiSchemes] = useState<any[] | null>(null);
  const [aiAdvice, setAiAdvice] = useState<string | null>(null);

  const handleSearchSchemes = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!landArea || !crop) return;
    setIsSearching(true);
    setAiSchemes(null);
    setAiAdvice(null);

    try {
      const response = await fetch('/api/gemini/farmer-schemes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ landArea, crop, coords })
      });

      if (!response.ok) throw new Error("Failed to fetch schemes");

      const data = await response.json();
      setAiSchemes(data.schemes || []);
      setAiAdvice(data.aiAdvice || "Here are some schemes based on your information.");
    } catch (err) {
      console.error(err);
      setAiAdvice("There was an issue connecting to the AI assistant. Please verify your connection or try again later.");
    } finally {
      setIsSearching(false);
    }
  };

  const [villageData, setVillageData] = useState<any>({});

  const [farmerSchemes, setFarmerSchemes] = useState<any[]>([]);

  const currentData = villageData[selectedVillage as keyof typeof villageData];

  const formatTime = (isoString: string | null) => {
    if (!isoString) return 'N/A';
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' (' + date.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ')';
  };

  return (
    <div className="space-y-6 animate-fadeIn w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-100 pb-6 gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">{lh('Agriculture & Rural', 'कृषि और ग्रामीण')}</h2>
          <p className="text-xs font-bold text-slate-500 mt-2">{lh('Grid Status, Emergency Access & Government Schemes', 'ग्रिड स्थिति, आपातकालीन पहुंच और सरकारी योजनाएं')}</p>
        </div>
      </div>

      <div className="flex gap-2 p-1.5 bg-slate-100 rounded-2xl overflow-x-auto">
        <button
          onClick={() => setActiveTab('status')}
          className={`flex-1 min-w-[150px] py-3 px-4 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${
            activeTab === 'status' 
              ? 'bg-white text-slate-900 shadow-sm border border-slate-200/50' 
              : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
          }`}
        >
          <Activity className="w-4 h-4" /> {lh('Operations', 'संचालन')}
        </button>
        <button
          onClick={() => setActiveTab('schemes')}
          className={`flex-1 min-w-[150px] py-3 px-4 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${
            activeTab === 'schemes' 
              ? 'bg-white text-slate-900 shadow-sm border border-slate-200/50' 
              : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
          }`}
        >
          <BookOpen className="w-4 h-4" /> {lh('Farmer Schemes', 'किसान योजनाएं')}
        </button>
        {isElectricalHead && (
          <button
            onClick={() => setActiveTab('informants')}
            className={`flex-1 min-w-[150px] py-3 px-4 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${
              activeTab === 'informants' 
                ? 'bg-white text-slate-900 shadow-sm border border-slate-200/50' 
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
            }`}
          >
            <Users className="w-4 h-4" /> {lh('Informants', 'सूचनादाता')}
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'status' && (
          <motion.div
            key="status"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-8"
          >
            <div className="flex justify-end">
              <select
                value={selectedVillage}
                onChange={(e) => setSelectedVillage(e.target.value)}
                className="w-full sm:w-auto bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium text-slate-700 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 cursor-pointer shadow-sm appearance-none"
              >
                {Object.keys(villageData).map(village => (
                  <option key={village} value={village}>{village}</option>
                ))}
              </select>
            </div>
            
            {currentData ? (
                <>
                  {/* Load Shedding Card */}
                  <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
                    <div className="flex items-center gap-4 mb-6">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${currentData.loadShedding.status === 'Active' ? 'bg-amber-100' : currentData.loadShedding.status === 'Scheduled' ? 'bg-indigo-100' : 'bg-emerald-100'}`}>
                        <Zap className={`w-6 h-6 ${currentData.loadShedding.status === 'Active' ? 'text-amber-600' : currentData.loadShedding.status === 'Scheduled' ? 'text-indigo-600' : 'text-emerald-600'}`} />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-slate-900 leading-tight">Power Grid Status</h3>
                        <span className="text-sm font-semibold text-slate-500">{currentData.loadShedding.status}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-4">
                      <div className="flex-1 min-w-[250px] bg-slate-50 rounded-2xl p-5 flex flex-col justify-center items-start border border-slate-100 gap-3">
                        <div className="flex items-center gap-2">
                          <CloudLightning className="w-5 h-5 text-slate-400" />
                          <span className="text-sm font-bold text-slate-700">Cut-off Time</span>
                        </div>
                        <span className="font-mono text-base lg:text-lg font-bold text-slate-900">
                          {formatTime(currentData.loadShedding.cutoffTime)}
                        </span>
                      </div>

                      <div className="flex-1 min-w-[250px] bg-slate-50 rounded-2xl p-5 flex flex-col justify-center items-start border border-slate-100 gap-3">
                        <div className="flex items-center gap-2">
                          <Clock className="w-5 h-5 text-slate-400" />
                          <span className="text-sm font-bold text-slate-700">Restoration Time</span>
                        </div>
                        <span className="font-mono text-base lg:text-lg font-bold text-emerald-600">
                          {formatTime(currentData.loadShedding.restoreTime)}
                        </span>
                      </div>

                      <div className="flex-1 min-w-[250px] bg-slate-50 rounded-2xl p-5 flex flex-col justify-center items-start border border-slate-100 gap-3">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="w-5 h-5 text-slate-400" />
                          <span className="text-sm font-bold text-slate-700">Reason</span>
                        </div>
                        <span className="text-base lg:text-lg font-bold text-slate-900 truncate w-full">
                          {currentData.loadShedding.reason}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Hospital Response Card */}
                  <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-12 h-12 rounded-2xl bg-rose-50 flex items-center justify-center">
                        <Hospital className="w-6 h-6 text-rose-500" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-slate-900 leading-tight">Emergency Response</h3>
                        <span className="text-sm font-semibold text-slate-500">Nearest Medical Facility</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-4">
                      <div className="flex-1 min-w-[250px] bg-slate-50 rounded-2xl p-5 flex flex-col justify-center items-start border border-slate-100 gap-3">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-5 h-5 text-slate-400" />
                          <span className="text-sm font-bold text-slate-700">Facility</span>
                        </div>
                        <span className="text-base lg:text-lg font-bold text-slate-900 truncate w-full">
                          {currentData.hospitalResponse.nearest}
                        </span>
                      </div>

                      <div className="flex-1 min-w-[250px] bg-slate-50 rounded-2xl p-5 flex flex-col justify-center items-start border border-slate-100 gap-3">
                        <div className="flex items-center gap-2">
                          <Wind className="w-5 h-5 text-slate-400" />
                          <span className="text-sm font-bold text-slate-700">Distance</span>
                        </div>
                        <span className="font-mono text-base lg:text-lg font-bold text-slate-900">
                          {currentData.hospitalResponse.distance}
                        </span>
                      </div>

                      <div className="flex-1 min-w-[250px] bg-slate-50 rounded-2xl p-5 flex flex-col justify-center items-start border border-slate-100 gap-3">
                        <div className="flex items-center gap-2">
                          <Clock className="w-5 h-5 text-slate-400" />
                          <span className="text-sm font-bold text-slate-700">ETA to Village</span>
                        </div>
                        <span className="font-mono text-base lg:text-lg font-bold text-rose-600">
                          {currentData.hospitalResponse.estimatedTime}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Water Supply Card */}
                  <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
                    <div className="flex items-center gap-4 mb-6">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${currentData.waterSupply.status === 'Flowing' ? 'bg-blue-100' : currentData.waterSupply.status === 'Scheduled' ? 'bg-indigo-100' : 'bg-slate-100'}`}>
                        <Droplets className={`w-6 h-6 ${currentData.waterSupply.status === 'Flowing' ? 'text-blue-600' : currentData.waterSupply.status === 'Scheduled' ? 'text-indigo-600' : 'text-slate-600'}`} />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-slate-900 leading-tight">Water Supply Timing</h3>
                        <span className="text-sm font-semibold text-slate-500">{currentData.waterSupply.status}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-4">
                      <div className="flex-1 min-w-[250px] bg-slate-50 rounded-2xl p-5 flex flex-col justify-center items-start border border-slate-100 gap-3">
                        <div className="flex items-center gap-2">
                          <Clock className="w-5 h-5 text-slate-400" />
                          <span className="text-sm font-bold text-slate-700">Supply Starts</span>
                        </div>
                        <span className="font-mono text-base lg:text-lg font-bold text-slate-900">
                          {formatTime(currentData.waterSupply.startTime)}
                        </span>
                      </div>

                      <div className="flex-1 min-w-[250px] bg-slate-50 rounded-2xl p-5 flex flex-col justify-center items-start border border-slate-100 gap-3">
                        <div className="flex items-center gap-2">
                          <Clock className="w-5 h-5 text-slate-400" />
                          <span className="text-sm font-bold text-slate-700">Supply Ends</span>
                        </div>
                        <span className="font-mono text-base lg:text-lg font-bold text-blue-600">
                          {formatTime(currentData.waterSupply.endTime)}
                        </span>
                      </div>

                      <div className="flex-1 min-w-[250px] bg-slate-50 rounded-2xl p-5 flex flex-col justify-center items-start border border-slate-100 gap-3">
                        <div className="flex items-center gap-2">
                          <Wind className="w-5 h-5 text-slate-400" />
                          <span className="text-sm font-bold text-slate-700">Pressure Status</span>
                        </div>
                        <span className="text-base lg:text-lg font-bold text-slate-900 truncate w-full">
                          {currentData.waterSupply.pressure}
                        </span>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="py-12 text-center text-sm text-slate-500 font-medium">Village operations data pending...</div>
              )}
          </motion.div>
        )}

        {activeTab === 'schemes' && (
          <motion.div
            key="schemes"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* AI Scheme Search Form */}
            <div className="bg-white border border-indigo-100 rounded-3xl p-6 shadow-sm overflow-hidden relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-bl-[100px] -z-10"></div>
              
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900">AI Scheme Finder</h3>
                  <p className="text-xs font-semibold text-slate-500">Discover personalized agricultural grants and subsidies.</p>
                </div>
              </div>

              <form onSubmit={handleSearchSchemes} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700">Land Area</label>
                    <input
                      type="text"
                      placeholder="e.g. 5 acres, 2 hectares"
                      value={landArea}
                      onChange={(e) => setLandArea(e.target.value)}
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors placeholder:text-slate-400"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700">Crop Type</label>
                    <input
                      type="text"
                      placeholder="e.g. Wheat, Soybeans"
                      value={crop}
                      onChange={(e) => setCrop(e.target.value)}
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors placeholder:text-slate-400"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700">Location / Village</label>
                    <input
                      type="text"
                      placeholder="e.g. Green Meadows or Coordinates"
                      value={coords}
                      onChange={(e) => setCoords(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors placeholder:text-slate-400"
                    />
                  </div>
                </div>
                
                <button
                  type="submit"
                  disabled={isSearching || !landArea || !crop}
                  className="w-full py-3.5 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-md hover:bg-indigo-700 transition-colors disabled:opacity-70 flex items-center justify-center gap-2"
                >
                  {isSearching ? <><Loader2 className="w-5 h-5 animate-spin" /> Searching Database...</> : <><Search className="w-5 h-5" /> Find Perfect Schemes</>}
                </button>
              </form>
            </div>

            {aiAdvice && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-indigo-50 border border-indigo-100 rounded-2xl p-5 flex items-start gap-4">
                <Sparkles className="w-6 h-6 text-indigo-600 shrink-0 mt-0.5" />
                <p className="text-sm font-medium text-indigo-900 leading-relaxed">{aiAdvice}</p>
              </motion.div>
            )}

            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-700 mb-2 pl-2">
                {aiSchemes ? 'Recommended For You' : 'General Active Schemes'}
              </h3>
              
              {(aiSchemes || farmerSchemes).map((scheme: any, idx: number) => (
                <div key={scheme.id || idx} className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm hover:shadow-md transition-shadow group cursor-pointer relative overflow-hidden">
                  <div className={`absolute top-0 left-0 w-1.5 h-full ${aiSchemes ? 'bg-indigo-500' : `bg-${scheme.color || 'emerald'}-500`}`} />
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-black text-slate-900 group-hover:text-indigo-600 transition-colors">{scheme.title}</h3>
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${aiSchemes ? 'bg-indigo-100 text-indigo-700 border border-indigo-200' : `bg-${scheme.color || 'emerald'}-100 text-${scheme.color || 'emerald'}-700 border border-${scheme.color || 'emerald'}-200`}`}>
                          {scheme.status || 'Verified'}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 mb-4 font-medium">{scheme.description}</p>
                      <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-slate-500">
                        <div className="flex items-center gap-1.5">
                          <CheckCircle className="w-4 h-4 text-emerald-500" />
                          <span>Eligibility: {scheme.eligibility}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-4 h-4 text-rose-500" />
                          <span>Deadline: {scheme.deadline}</span>
                        </div>
                      </div>
                    </div>
                    <div className="shrink-0 flex items-center justify-center w-12 h-12 rounded-2xl bg-slate-50 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                      <ChevronRight className="w-6 h-6 text-slate-400 group-hover:text-indigo-600" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === 'informants' && isElectricalHead && (
          <motion.div
            key="informants"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                  <Users className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900">{lh('Assign Power Informant', 'पावर सूचनादाता नियुक्त करें')}</h3>
                  <p className="text-xs font-semibold text-slate-500">{lh('Designate local residents to report power status in rural areas.', 'ग्रामीण क्षेत्रों में बिजली की स्थिति की रिपोर्ट करने के लिए स्थानीय निवासियों को नामित करें।')}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700">{lh('Full Name', 'पूरा नाम')}</label>
                  <input
                    type="text"
                    value={newInformantName}
                    onChange={(e) => setNewInformantName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm"
                    placeholder="e.g. Rahul Sharma"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700">{lh('Village', 'गाँव')}</label>
                  <input
                    type="text"
                    value={newInformantVillage}
                    onChange={(e) => setNewInformantVillage(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm"
                    placeholder="e.g. Green Meadows"
                  />
                </div>
              </div>

              <button 
                onClick={() => {
                  if (newInformantName && newInformantVillage) {
                    setInformants(prev => [...prev, {
                      id: prev.length + 1,
                      name: newInformantName,
                      village: newInformantVillage,
                      role: 'Power Informant',
                      status: 'Active'
                    }]);
                    setNewInformantName('');
                    setNewInformantVillage('');
                  }
                }}
                className="w-full py-3 bg-slate-900 text-white rounded-xl text-sm font-bold shadow-md hover:bg-slate-800 transition-all"
              >
                {lh('Assign Informant', 'सूचनादाता नियुक्त करें')}
              </button>
            </div>

            <div className="space-y-4">
              <h4 className="text-sm font-bold text-slate-700 pl-2">{lh('Active Informants', 'सक्रिय सूचनादाता')}</h4>
              {informants.map(inf => (
                <div key={inf.id} className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-black text-slate-600">
                      {inf.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{inf.name}</p>
                      <p className="text-[10px] font-bold text-slate-500 uppercase">{inf.village} • {inf.role}</p>
                    </div>
                  </div>
                  <span className="px-2 py-1 bg-emerald-50 text-emerald-600 text-[10px] font-black rounded-lg border border-emerald-100">
                    {inf.status}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};

