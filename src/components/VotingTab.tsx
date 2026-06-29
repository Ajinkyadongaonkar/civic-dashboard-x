import React, { useMemo } from 'react';
import { ShieldAlert, Award, TrendingDown, TrendingUp, User, MapPin, Lock, CheckCircle2 } from 'lucide-react';
import { useCredits } from '../contexts/CreditsContext';
import { GovernmentEmployee } from '../types';

interface VotingTabProps {
  t?: (key: string) => string;
  employees: GovernmentEmployee[];
  userCredits?: number;
  setUserCredits?: React.Dispatch<React.SetStateAction<number>>;
}

export const VotingTab: React.FC<VotingTabProps> = ({ t, employees, userCredits, setUserCredits }) => {
  const isHindi = localStorage.getItem('appLanguage') === 'hi';
  const lh = (en: string, hi: string) => isHindi ? hi : en;
  const { addCredits } = useCredits();

  const [votedEmployees, setVotedEmployees] = React.useState<Record<string, boolean>>({});
  const [userWard, setUserWard] = React.useState<string>(() => localStorage.getItem('citizenWard') || 'Ward A');

  const handleWardChange = (ward: string) => {
    setUserWard(ward);
    localStorage.setItem('citizenWard', ward);
  };

  const handleVote = (empId: string, empWard: string) => {
    if (empWard !== userWard) {
      alert(`Access Denied! Under City Bylaw 44B, you can only vote for employees within your registered ward (${userWard}).`);
      return;
    }
    if (votedEmployees[empId]) return;
    addCredits(15);
    setVotedEmployees(prev => ({ ...prev, [empId]: true }));
    alert("Audit Vote Recorded! You've been awarded +15 Community Credits.");
  };

  const wards = ['Ward A', 'Ward B', 'Ward C', 'Ward D'];

  const employeesByWard = useMemo(() => {
    return wards.reduce((acc, ward) => {
      acc[ward] = employees.filter(emp => emp.ward === ward && (emp.performanceScore ?? 100) < 50);
      return acc;
    }, {} as Record<string, GovernmentEmployee[]>);
  }, [employees]);

  return (
    <div className="px-6 py-6 space-y-6 animate-fadeIn pb-24">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-12 h-12 bg-rose-100 rounded-2xl flex items-center justify-center text-rose-600">
          <TrendingDown className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-black text-slate-900 leading-tight">{lh('Performance Audit', 'प्रदर्शन ऑडिट')}</h2>
          <p className="text-xs text-slate-500 font-medium">{lh('Monitoring accountability across departments', 'विभागों में जवाबदेही की निगरानी')}</p>
        </div>
      </div>

      {/* Citizen Voter Registration Card */}
      <div className="bg-white border border-slate-200 rounded-[32px] p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
             <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600 shrink-0">
               <MapPin className="w-6 h-6" />
             </div>
             <div>
               <h3 className="text-sm font-black text-slate-900 leading-snug">
                 {lh('Citizen Voter Registry', 'नागरिक मतदाता रजिस्ट्री')}
               </h3>
               <p className="text-[11px] text-slate-500 font-medium max-w-md mt-0.5 leading-relaxed">
                 {lh('Under City Council Bylaw 44B, community members may only vote on performance audits for officers assigned to their own residential ward.', 
                     'नगर परिषद उपनियम 44B के तहत, समुदाय के सदस्य केवल अपने स्वयं के आवासीय वार्ड में तैनात अधिकारियों के प्रदर्शन ऑडिट पर मतदान कर सकते हैं।')}
               </p>
             </div>
          </div>
          <div className="flex flex-col gap-1.5 min-w-[180px] sm:self-center">
             <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest block">
               {lh('Registered Residency Ward', 'पंजीकृत आवासीय वार्ड')}
             </label>
             <select
               value={userWard}
               onChange={(e) => handleWardChange(e.target.value)}
               className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 focus:outline-hidden focus:ring-1.5 focus:ring-indigo-500"
             >
               {wards.map((w) => (
                 <option key={w} value={w}>
                   {lh(w, w === 'Ward A' ? 'वार्ड ए' : w === 'Ward B' ? 'वार्ड बी' : w === 'Ward C' ? 'वार्ड सी' : 'वार्ड डी')}
                 </option>
               ))}
             </select>
             <span className="text-[9px] font-bold text-emerald-600 flex items-center gap-1 mt-0.5">
               <CheckCircle2 className="w-3 h-3" />
               {lh(`Active in ${userWard}`, `सक्रिय: ${userWard}`)}
             </span>
          </div>
        </div>
      </div>

      {wards.map((ward) => {
        const lowPerformers = employeesByWard[ward] || [];
        if (lowPerformers.length === 0) return null;

        const isUserInThisWard = ward === userWard;

        return (
          <div key={ward} className="space-y-4">
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <h3 className={`text-[10px] font-mono font-bold uppercase tracking-widest ${isUserInThisWard ? 'text-indigo-600' : 'text-slate-400'}`}>
                  {ward}
                </h3>
                {isUserInThisWard ? (
                  <span className="bg-emerald-50 text-emerald-700 text-[8px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-tight">
                    {lh('Your Ward', 'आपका वार्ड')}
                  </span>
                ) : (
                  <span className="bg-slate-100 text-slate-400 text-[8px] font-bold px-2 py-0.5 rounded-full uppercase tracking-tight">
                    {lh('Restricted', 'प्रतिबंधित')}
                  </span>
                )}
              </div>
              <span className="text-[9px] font-bold text-rose-500 uppercase tracking-tighter">Lowest Reputation Audit</span>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {lowPerformers.map((emp) => {
                const isEligible = emp.ward === userWard;

                return (
                  <div key={emp.id} className={`bg-white border rounded-[28px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs transition-all ${!isEligible ? 'opacity-85 border-slate-150' : 'border-slate-200'}`}>
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isEligible ? 'bg-slate-100 text-slate-400' : 'bg-slate-50 text-slate-300'}`}>
                        <User className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-slate-900">{emp.name}</h4>
                        <p className="text-[10px] font-mono text-slate-400">{emp.designation}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4">
                      {isEligible ? (
                        <button 
                          onClick={() => handleVote(emp.id, emp.ward || '')}
                          disabled={votedEmployees[emp.id]}
                          className={`px-3 py-1.5 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all ${
                            votedEmployees[emp.id]
                              ? 'bg-slate-50 text-slate-300 cursor-not-allowed border border-slate-100'
                              : 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95 shadow-xs'
                          }`}
                        >
                          {votedEmployees[emp.id] ? 'Audited' : 'Audit'}
                        </button>
                      ) : (
                        <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200/50 rounded-xl px-2.5 py-1.5">
                          <Lock className="w-3 h-3 text-slate-400" />
                          <span className="text-[8px] font-black text-slate-400 uppercase tracking-wider">
                            {lh(`Locked`, `बंद`)}
                          </span>
                        </div>
                      )}
                      
                      <div className="w-12 h-12 rounded-full border-4 border-slate-50 flex items-center justify-center relative">
                        <svg className="absolute inset-0 w-full h-full -rotate-90">
                          <circle 
                            cx="24" cy="24" r="20" 
                            fill="none" 
                            stroke={(emp.performanceScore ?? 100) > 50 ? "#10b981" : "#f43f5e"} 
                            strokeWidth="4"
                            strokeDasharray={`${((emp.performanceScore ?? 100) / 100) * 125} 125`}
                          />
                        </svg>
                        <span className="text-[10px] font-black text-slate-900">{(emp.performanceScore ?? 100)}%</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
      
      {employees.filter(emp => (emp.performanceScore ?? 100) < 50).length === 0 && (
        <div className="p-8 text-center text-slate-400 text-sm">No employees found for audit in any ward.</div>
      )}

      <div className="bg-rose-50 border border-rose-100 rounded-[28px] p-5 flex items-start gap-4">
        <div className="p-2 bg-white rounded-xl shadow-sm text-rose-600">
          <ShieldAlert className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-xs font-black text-rose-900 mb-1">Administrative Action Required</h4>
          <p className="text-[10px] text-rose-700 font-medium leading-relaxed">
            Employees highlighted above have fallen below the 50% reputation threshold. Automated warnings have been issued to their respective ward supervisors.
          </p>
        </div>
      </div>
    </div>
  );
};
