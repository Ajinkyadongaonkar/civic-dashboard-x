import React, { useState } from 'react';
import { X, CalendarPlus, Plus, ChevronDown, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface WelfareSchedulerModalProps {
  isModal?: boolean;
  driveModalOpen: boolean;
  setDriveModalOpen: (open: boolean) => void;
  driveTitle: string;
  setDriveTitle: (title: string) => void;
  driveCategory: 'Clean-up' | 'Tree Plantation' | 'Welfare' | 'Safety Drive';
  setDriveCategory: (category: 'Clean-up' | 'Tree Plantation' | 'Welfare' | 'Safety Drive') => void;
  driveDate: string;
  setDriveDate: (date: string) => void;
  driveTime: string;
  setDriveTime: (time: string) => void;
  driveLocation: string;
  setDriveLocation: (loc: string) => void;
  driveOrganizer: string;
  setDriveOrganizer: (org: string) => void;
  handleCreateDrive: (e: React.FormEvent) => void;
}

const DUMMY_MAP_POINTS = [
  { id: 1, name: 'Main Square Gate', x: 20, y: 30 },
  { id: 2, name: 'Riverside Walkway', x: 60, y: 45 },
  { id: 3, name: 'North Park Entrance', x: 40, y: 70 },
  { id: 4, name: 'East Market Junction', x: 80, y: 20 },
];

export const WelfareSchedulerModal: React.FC<WelfareSchedulerModalProps> = ({
  isModal = true,
  driveModalOpen,
  setDriveModalOpen,
  driveTitle,
  setDriveTitle,
  driveCategory,
  setDriveCategory,
  driveDate,
  setDriveDate,
  driveTime,
  setDriveTime,
  driveLocation,
  setDriveLocation,
  driveOrganizer,
  setDriveOrganizer,
  handleCreateDrive,
}) => {
  const [showMap, setShowMap] = useState(false);
  const [selectedCoord, setSelectedCoord] = useState<{ x: number, y: number } | null>(null);

  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    setSelectedCoord({ x, y });
    setDriveLocation(`Zone Grid ${x},${y} (Civic Quadrant)`);
  };

  const content = (
    <div className={`${isModal ? 'bg-white rounded-t-[32px] border-t border-slate-205 w-full max-h-[85%] shadow-2xl overflow-y-auto flex flex-col relative z-50 custom-font-sans' : 'bg-white w-full min-h-screen flex flex-col pb-32'}`} id="drive-scheduler-modal-content">
      
      {/* Notch handle bar */}
      {isModal && <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto my-3 shrink-0" />}

      {/* Form Title */}
      <div className={`px-6 pb-4 ${isModal ? 'border-b border-slate-100' : 'pt-8'} flex items-center justify-between shrink-0`}>
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center border border-indigo-100 shadow-sm">
            <CalendarPlus className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h3 className="font-black text-slate-900 text-base tracking-tight uppercase leading-none mb-1">
              Schedule Drive
            </h3>
            <p className="text-[9px] text-slate-400 font-mono font-black leading-none tracking-[0.25em]">CIVIC ACTION PROTOCOL</p>
          </div>
        </div>
        
        {isModal && (
          <button
            type="button"
            onClick={() => setDriveModalOpen(false)}
            className="p-2 bg-slate-50 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-700 transition-colors cursor-pointer active:scale-90"
            id="close-drive-modal-btn"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <form onSubmit={handleCreateDrive} className="p-6 space-y-6 flex-grow text-slate-705">
        
        <div className="space-y-5">
          {/* Title */}
          <div className="space-y-2">
            <label className="block text-[10px] font-mono font-black text-slate-400 uppercase tracking-[0.25em] pl-1 leading-none">Campaign Name</label>
            <input 
              type="text" 
              required
              value={driveTitle}
              onChange={(e) => setDriveTitle(e.target.value)}
              placeholder="e.g. Ward B Botanical Planting Drive"
              className="w-full text-sm font-bold border border-slate-200 focus:outline-none focus:border-indigo-400 rounded-2xl px-5 py-3.5 font-sans bg-slate-50/30 transition-all focus:bg-white focus:shadow-xl focus:shadow-indigo-500/10 placeholder:text-slate-300"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Category select */}
            <div className="space-y-2">
              <label className="block text-[10px] font-mono font-black text-slate-400 uppercase tracking-[0.25em] pl-1 leading-none">Objective Goal</label>
              <div className="relative">
                <select
                  value={driveCategory}
                  onChange={(e) => setDriveCategory(e.target.value as any)}
                  className="w-full text-sm font-bold border border-slate-200 outline-none rounded-2xl px-5 py-3.5 bg-slate-50/30 cursor-pointer text-slate-705 appearance-none focus:bg-white focus:border-indigo-400 transition-all"
                >
                  <option value="Clean-up">Clean-up</option>
                  <option value="Tree Plantation">Tree Plantation</option>
                  <option value="Welfare">Welfare</option>
                  <option value="Safety Drive">Safety Drive</option>
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                  <ChevronDown className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* Organizer */}
            <div className="space-y-2">
              <label className="block text-[10px] font-mono font-black text-slate-400 uppercase tracking-[0.25em] pl-1 leading-none">Organizing Group</label>
              <input 
                type="text" 
                required
                value={driveOrganizer}
                onChange={(e) => setDriveOrganizer(e.target.value)}
                placeholder="e.g. Green Meadows Coalition"
                className="w-full text-sm font-bold border border-slate-200 focus:outline-none focus:border-indigo-400 rounded-2xl px-5 py-3.5 font-sans bg-slate-50/30 transition-all focus:bg-white focus:shadow-xl focus:shadow-indigo-500/10 placeholder:text-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Scheduled Date */}
            <div className="space-y-2">
              <label className="block text-[10px] font-mono font-black text-slate-400 uppercase tracking-[0.25em] pl-1 leading-none">Calendar Date</label>
              <input 
                type="date" 
                required
                value={driveDate}
                onChange={(e) => setDriveDate(e.target.value)}
                className="w-full text-sm font-bold border border-slate-200 outline-none rounded-2xl px-5 py-3.5 bg-slate-50/30 cursor-pointer text-slate-600 focus:bg-white focus:border-indigo-400 transition-all"
              />
            </div>

            {/* Time */}
            <div className="space-y-2">
              <label className="block text-[10px] font-mono font-black text-slate-400 uppercase tracking-[0.25em] pl-1 leading-none">Meeting Time</label>
              <input 
                type="time" 
                required
                value={driveTime}
                onChange={(e) => setDriveTime(e.target.value)}
                className="w-full text-sm font-bold border border-slate-200 outline-none rounded-2xl px-5 py-3.5 bg-slate-50/30 cursor-pointer text-slate-600 focus:bg-white focus:border-indigo-400 transition-all"
              />
            </div>
          </div>

          {/* Location detail with Map Trigger */}
          <div className="space-y-3">
            <div className="flex items-center justify-between pl-1">
              <label className="block text-[10px] font-mono font-black text-slate-400 uppercase tracking-[0.25em] leading-none">Meeting Point</label>
              <button 
                type="button"
                onClick={() => setShowMap(!showMap)}
                className="text-[9px] font-black text-indigo-600 uppercase tracking-[0.2em] flex items-center gap-2 hover:text-indigo-700 transition-colors"
              >
                <MapPin className="w-3.5 h-3.5" />
                {showMap ? 'Confirm' : 'Map Picker'}
              </button>
            </div>

            <AnimatePresence>
              {showMap && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 240 }}
                  exit={{ opacity: 0, height: 0 }}
                  className="relative rounded-3xl overflow-hidden bg-slate-50 border-2 border-slate-100 shadow-inner group mb-3"
                >
                  <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/graphy.png')] opacity-15 pointer-events-none" />
                  
                  {/* Map Grid Click Area */}
                  <div 
                    className="absolute inset-0 cursor-crosshair"
                    onClick={handleMapClick}
                  >
                    <div className="absolute inset-0 flex items-center justify-center text-[9px] font-mono font-black text-slate-300 uppercase tracking-[0.5em] pointer-events-none select-none text-center px-6">
                      Tap map for coordinates
                    </div>
                    {/* Active Selection Marker */}
                    {selectedCoord && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        style={{ left: `${selectedCoord.x}%`, top: `${selectedCoord.y}%` }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none"
                      >
                        <div className="relative">
                          <div className="absolute -inset-4 bg-indigo-500/25 rounded-full animate-ping" />
                          <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center shadow-xl border-2 border-white">
                            <MapPin className="w-4 h-4 text-white" />
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="relative">
              <input 
                type="text" 
                required
                value={driveLocation}
                onChange={(e) => setDriveLocation(e.target.value)}
                placeholder="Location detail..."
                className="w-full text-sm font-bold border border-slate-200 focus:outline-none focus:border-indigo-400 rounded-2xl px-5 py-3.5 font-sans bg-slate-50/30 transition-all focus:bg-white focus:shadow-xl focus:shadow-indigo-500/10 placeholder:text-slate-300 pr-12"
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300">
                <MapPin className="w-5 h-5" />
              </div>
            </div>
          </div>

        </div>

        {/* Submit Actions */}
        <div className={`pt-6 border-t border-slate-100 flex items-center gap-2 shrink-0 ${!isModal ? 'pb-24' : ''}`}>
          <button
            type="button"
            onClick={() => setDriveModalOpen(false)}
            className="flex-1 px-3 py-3 border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-500 font-black text-[10px] transition-all cursor-pointer active:scale-95 uppercase tracking-[0.2em]"
          >
            {isModal ? 'Dismiss' : 'Cancel'}
          </button>
          <button
            type="submit"
            className="flex-[2] px-3 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-black text-[10px] transition-all cursor-pointer flex items-center justify-center gap-2 uppercase tracking-[0.2em] active:scale-95 leading-none shadow-md shadow-indigo-500/10"
          >
            <Plus className="w-4 h-4" /> Initialize Drive
          </button>
        </div>


      </form>
    </div>
  );

  if (!isModal) return content;

  return (
    <AnimatePresence>
      {driveModalOpen && (
        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs flex items-end justify-center z-50 overflow-y-auto" id="drive-scheduler-modal">
          {/* Tap backdrop to safe exit */}
          <div className="absolute inset-0 cursor-pointer" onClick={() => setDriveModalOpen(false)} />
          
          <motion.div 
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="w-full max-h-[85%] relative z-50"
          >
            {content}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
