import React from 'react';
import { Users, MapPin, CalendarPlus, Check, Trash2 } from 'lucide-react';
import { CommunityDrive } from '../types';

interface WelfareDrivesProps {
  drives: CommunityDrive[];
  setDrives: React.Dispatch<React.SetStateAction<CommunityDrive[]>>;
  setDriveModalOpen: (open: boolean) => void;
  onDeleteDrive?: (id: string) => void;
  currentUserOrganizer?: string;
  t?: (key: string) => string;
}

export const WelfareDrives: React.FC<WelfareDrivesProps> = ({
  drives,
  setDrives,
  setDriveModalOpen,
  onDeleteDrive,
  currentUserOrganizer,
  t,
}) => {
  const translate = t || ((s: string) => s);

  return (
    <div className="px-6 py-4 space-y-6 animate-fadeIn" id="tab-drives-pane">
      
      <div className="bg-white border border-slate-200 p-4 rounded-[28px] space-y-3.5 shadow-xs">
        
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">{translate("Citizen Welfare Drives")}</h3>
            <p className="text-[10px] text-slate-450 mt-0.5">{translate("Grassroots neighborhood improvement campaigns")}</p>
          </div>
          <span className="text-[9px] font-mono bg-indigo-50 text-indigo-700 border border-indigo-105 font-bold px-2 py-0.5 rounded">
            {drives.length} {translate("DISPATCHED")}
          </span>
        </div>

        <button
          onClick={() => setDriveModalOpen(true)}
          className="w-full py-4 px-6 bg-indigo-650 hover:bg-indigo-700 text-white rounded-2xl text-xs font-bold tracking-wider active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-md shadow-indigo-105 leading-none uppercase"
          id="mobile-schedule-drive-btn"
        >
          <CalendarPlus className="w-4 h-4" /> {translate("Schedule Welfare Drive")}
        </button>

        <div className="space-y-3 pt-2" id="tactile-drives-stack">
          {drives.map((drv) => (
            <div 
              key={drv.id}
              className="border border-slate-200 hover:border-indigo-150 bg-slate-50/50 p-4 rounded-xl flex flex-col justify-between transition-all group shadow-2xs"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[9px] font-mono font-extrabold uppercase tracking-widest text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded animate-fadeIn">
                      {translate(drv.category)}
                    </span>
                    {drv.creditsSpent && drv.creditsSpent > 0 ? (
                      <span className="text-[9px] font-mono font-black text-amber-700 bg-amber-55 border border-amber-200 px-2 py-0.5 rounded flex items-center gap-0.5 animate-pulse">
                        🪙 {drv.creditsSpent} {translate("Credits")}
                      </span>
                    ) : null}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-600 font-mono flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-slate-400" />
                      <span>{drv.volunteers} {translate("joined")}</span>
                    </span>
                    {onDeleteDrive && (() => {
                      const isUserOrganizer = (drv.organizer?.trim().toLowerCase() === currentUserOrganizer?.trim().toLowerCase()) ||
                                              (drv.organizer?.trim().toLowerCase() === 'mobilizer app user');
                      return isUserOrganizer ? (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteDrive(drv.id);
                          }}
                          className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition-all cursor-pointer active:scale-90"
                          title={translate("Cancel Drive & Notify Members")}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <span
                          className="p-1.5 text-slate-200 rounded-lg cursor-not-allowed"
                          title={translate("Only the drive organizer can cancel this drive")}
                        >
                          <Trash2 className="w-3.5 h-3.5 opacity-40" />
                        </span>
                      );
                    })()}
                  </div>
                </div>
                
                <h4 className="text-xs font-extrabold text-slate-900 font-sans group-hover:text-indigo-600 transition-colors leading-snug">
                  {drv.title}
                </h4>
                
                <p className="text-[10px] text-slate-450 mt-1.5 flex items-center gap-1 font-sans">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{drv.location}</span>
                </p>
                
                <p className="text-[9px] text-slate-400 font-mono mt-1 leading-none">
                  🗓️ {translate("Scheduled")}: {drv.date} {translate("at")} {drv.time}
                </p>
              </div>

              <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
                <span className="text-slate-400 text-[10px] font-mono leading-none truncate max-w-[150px]">
                  {translate("By")}: <b className="text-slate-700 font-sans font-bold">{drv.organizer}</b>
                </span>
                
                {drv.hasJoined ? (
                  <span className="text-[10px] font-bold text-emerald-650 bg-emerald-50 border border-emerald-150 rounded-lg px-2.5 py-1.5 leading-none flex items-center gap-1">
                    <Check className="w-3 h-3 shrink-0" /> {translate("Joined Initiative")}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setDrives(prev => prev.map(d => {
                        if (d.id === drv.id) {
                          return { ...d, volunteers: d.volunteers + 1, hasJoined: true };
                        }
                        return d;
                      }));
                    }}
                    className="text-[10px] font-bold text-indigo-650 hover:text-indigo-800 bg-white border border-slate-200 hover:border-indigo-100 rounded-lg px-2.5 py-1.5 shadow-3xs cursor-pointer active:scale-90 transition-transform leading-none"
                  >
                    {translate("Join Initiative +")}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

      </div>
      
    </div>
  );
};
