import React from 'react';
import { ChevronRight, RefreshCw, Droplet, Sliders, Shield } from 'lucide-react';
import { CivicIncident, CommunityDrive, ActiveLayerType } from '../types';
import { INITIAL_INCIDENTS } from '../data';

interface DeviceSettingsProps {
  setIncidents: React.Dispatch<React.SetStateAction<CivicIncident[]>>;
  setSelectedIncident: (msg: CivicIncident | null) => void;
  setWaterTankLevel: React.Dispatch<React.SetStateAction<number>>;
  waterTankLevel: number;
  setCriticalEmergency: (active: boolean) => void;
  setActiveLayer: (layer: ActiveLayerType) => void;
  setMapSearch: (search: string) => void;
  avgResponseTime: number;
  setAvgResponseTime: React.Dispatch<React.SetStateAction<number>>;
  onLogout: () => void;
  onChangePassword: () => void;
}

export const DeviceSettings: React.FC<DeviceSettingsProps> = ({
  setIncidents,
  setSelectedIncident,
  setWaterTankLevel,
  waterTankLevel,
  setCriticalEmergency,
  setActiveLayer,
  setMapSearch,
  avgResponseTime,
  setAvgResponseTime,
  onLogout,
  onChangePassword,
}) => {
  return (
    <div className="px-6 py-4 space-y-6 animate-fadeIn" id="tab-settings-pane">
      
      <div className="bg-white border border-slate-200 p-4 rounded-[28px] space-y-4 shadow-xs">
        
        {/* Visual Settings Operator Row */}
        <div className="flex items-center justify-between p-2 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold tracking-tight text-sm">
              OP
            </div>
            <div>
              <h4 className="text-xs font-extrabold text-[#0f172a] tracking-tight leading-snug">Authorized operator</h4>
              <p className="text-[10px] text-slate-450 font-mono leading-none">ajinkyadongaonkar6@gmail.com</p>
            </div>
          </div>
          <button 
            onClick={onLogout}
            className="px-3 py-1.5 bg-rose-50 text-rose-600 rounded-lg text-[10px] font-bold uppercase tracking-wider hover:bg-rose-100 transition-colors flex items-center gap-1.5"
          >
            Logout
          </button>
        </div>

        {/* Structured row lists like standard OS */}
        <div className="space-y-2">
          <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest pl-1 block mb-1">Telemetry Adjustments</span>
          
          {/* Option Row: Change Password */}
          <div 
            onClick={onChangePassword}
            className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/50 cursor-pointer active:scale-97 transition-all group"
          >
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
                <Shield className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs font-bold text-slate-800">Change Password</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
          </div>
          {/* Option Row: Reset database */}
          <div 
            onClick={async () => {
              if (confirm("Factory Reset: Clear all local cache, citizen reports, and system logs?")) {
                try {
                  // Clear Local state
                  setIncidents([]);
                  setSelectedIncident(null);
                  setWaterTankLevel(0);
                  setCriticalEmergency(false);
                  setActiveLayer('All');
                  setMapSearch('');
                  localStorage.clear(); // Nuclear reset for settings

                  // Clear Firestore (using the same logic as App.tsx main reset)
                  alert("Please use the 'Reset Logs' button on the main dashboard for a full cloud sync reset, or refreshing after this local reset will clear most states.");
                } catch (err) {
                  console.error(err);
                }
              }
            }}
            className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/50 cursor-pointer active:scale-97 transition-all group"
          >
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-rose-50 text-rose-600 rounded-lg">
                <RefreshCw className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs font-bold text-slate-800">Clear Cache &amp; Factory Reset</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
          </div>

          {/* Option Row: Water Tank Override */}
          <div 
            onClick={() => setWaterTankLevel(prev => (prev >= 90 ? 45 : prev + 15))}
            className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/50 cursor-pointer active:scale-97 transition-all group"
          >
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
                <Droplet className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs font-bold text-slate-800">IoT Water level simulation</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-[10px] font-mono text-slate-400 font-bold">{waterTankLevel}%</span>
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>

          {/* Option Row: Calibrate Lidar */}
          <div 
            onClick={() => {
              setAvgResponseTime(Math.max(5, avgResponseTime - 2));
            }}
            className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/50 cursor-pointer active:scale-97 transition-all group"
          >
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-indigo-50 text-indigo-650 rounded-lg">
                <Sliders className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs font-bold text-slate-800">Calibrate signal feeds</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
          </div>

        </div>

        {/* About Information Box */}
        <div className="bg-slate-50 border border-slate-200/90 p-4 rounded-xl flex flex-col gap-1 text-[11px] font-mono text-slate-500">
          <div className="flex justify-between">
            <span>APP LABEL:</span>
            <span className="font-bold text-slate-700">CivicPulse Mobile</span>
          </div>
          <div className="flex justify-between">
            <span>VERSION:</span>
            <span className="font-bold text-slate-700">v4.12.0 (Stable)</span>
          </div>
          <div className="flex justify-between">
            <span>MUTABLE STATE:</span>
            <span className="font-bold text-emerald-600">ONLINE</span>
          </div>
          <div className="flex justify-between pt-1 border-t border-slate-200/60 text-[9px] text-slate-450 text-center justify-center">
            <span>Central Ward District Command © 2026.</span>
          </div>
        </div>

      </div>

    </div>
  );
};
