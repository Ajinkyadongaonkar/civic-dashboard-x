import React, { useState } from 'react';
import { Leaf, ChevronLeft, CreditCard, TreeDeciduous, Info, Check, Landmark, AlertTriangle, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { WelfareSchedulerModal } from './WelfareSchedulerModal';

interface PlantationDrivePortalProps {
  userCredits: number;
  setUserCredits: (credits: number) => void;
  pendingDriveCredits: number;
  setPendingDriveCredits: (credits: number | ((prev: number) => number)) => void;
  onBack: () => void;
  onDriveCreated: () => void;
  // WelfareSchedulerModal props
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
  handleCreateDrive: (e: React.FormEvent, creditsToDeduct?: number) => void;
  govRequestCount: number;
  onPlantTree: (type: 'purchase' | 'government', count: number, ward: string, treeType: string, customLocationDesc?: string) => Promise<void>;
}

const TREE_COST = 1;

const TREE_SPECIES = [
  { id: 'English Oak', label: '🌳 English Oak (High Canopy)', emoji: '🌳' },
  { id: 'Scots Pine', label: '🌲 Scots Pine (Evergreen)', emoji: '🌲' },
  { id: 'Medicinal Neem', label: '🍃 Medicinal Neem (Air Purifying)', emoji: '🍃' },
  { id: 'Cherry Blossom', label: '🌸 Cherry Blossom (Pollinator)', emoji: '🌸' },
  { id: 'Mango Tree', label: '🥭 Mango Tree (Fruiting)', emoji: '🥭' },
  { id: 'Heritage Banyan', label: '🌿 Heritage Banyan Sapling', emoji: '🌿' }
];

const WARD_OPTIONS = [
  'Ward A: Westside Bay',
  'Ward B: Green Meadows',
  'Ward C: Downtown Core',
  'Ward D: Eastern Industrial'
];

export const PlantationDrivePortal: React.FC<PlantationDrivePortalProps> = ({
  userCredits,
  setUserCredits,
  pendingDriveCredits,
  setPendingDriveCredits,
  onBack,
  onDriveCreated,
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
  govRequestCount,
  onPlantTree,
}) => {
  const [purchaseAmount, setPurchaseAmount] = useState<number | ''>(1);
  const [procurementMode, setProcurementMode] = useState<'purchase' | 'government' | null>('purchase');

  // New form states for Plant & Submit
  const [selectedTreeType, setSelectedTreeType] = useState('English Oak');
  const [selectedWard, setSelectedWard] = useState('Ward B: Green Meadows');
  const [locationDetails, setLocationDetails] = useState('');
  const [isSubmittingPlant, setIsSubmittingPlant] = useState(false);

  const maxTreesPossible = Math.floor(userCredits / TREE_COST);
  const totalCost = (Number(purchaseAmount) || 0) * TREE_COST;

  const handleBack = () => {
    // App.tsx handles the refund logic via useEffect when tab changes
    onBack();
  };

  const handlePlantNow = async () => {
    if (procurementMode === 'purchase') {
      const amt = Number(purchaseAmount) || 1;
      if (amt * TREE_COST > userCredits) return;
      
      setIsSubmittingPlant(true);
      try {
        await onPlantTree('purchase', amt, selectedWard, selectedTreeType, locationDetails);
        setUserCredits(userCredits - (amt * TREE_COST));
        setLocationDetails('');
        setPurchaseAmount(1);
      } catch (err) {
        console.error(err);
      } finally {
        setIsSubmittingPlant(false);
      }
    } else if (procurementMode === 'government') {
      if (govRequestCount >= 2) return;
      
      setIsSubmittingPlant(true);
      try {
        await onPlantTree('government', 1, selectedWard, selectedTreeType, locationDetails);
        setLocationDetails('');
      } catch (err) {
        console.error(err);
      } finally {
        setIsSubmittingPlant(false);
      }
    }
  };

  return (
    <div className="animate-fadeIn box-border w-full min-h-screen pb-24 bg-slate-50" id="plantation-drive-portal">
      {/* Premium Header */}
      <div className="relative h-40 bg-emerald-600 overflow-hidden shrink-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.2),transparent)]" />
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-400/20 rounded-full blur-2xl translate-y-1/3 -translate-x-1/4" />
        
        <div className="relative h-full flex flex-col justify-end px-6 pb-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center gap-2 mb-1.5">
              <div className="w-7 h-7 rounded-lg bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30">
                <Leaf className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="text-[9px] font-bold text-emerald-100 uppercase tracking-[0.2em]">Ecology & Forestry Dept</span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight leading-none mb-1 uppercase">Plantation Drive</h1>
            <p className="text-emerald-100/70 text-[9px] font-mono font-bold leading-relaxed uppercase tracking-[0.2em]">Neighborhood Reforestation Protocol</p>
          </motion.div>
        </div>

        <button 
          onClick={handleBack}
          className="absolute top-4 left-4 p-2 bg-white/10 backdrop-blur-xl rounded-full text-white border border-white/20 hover:bg-white/20 transition-all active:scale-90 z-30"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* Credit Display */}
        <div className="absolute top-4 right-4 px-3 py-1.5 bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 flex items-center gap-2 z-30">
            <CreditCard className="w-3.5 h-3.5 text-emerald-300" />
            <span className="text-[10px] font-black text-white">{userCredits} Credits</span>
        </div>
      </div>

      <div className="max-w-2xl mx-auto space-y-3 -mt-3 relative z-20 px-4 sm:px-6">
        
        {/* PROCUREMENT SYSTEM */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-4 border-b border-slate-50 flex items-center justify-between">
            <div>
              <h2 className="text-[10px] font-black text-slate-900 uppercase tracking-wider">Seedling Procurement</h2>
              <p className="text-[8px] text-slate-400 font-bold uppercase tracking-wider leading-none">Acquire resources for your drive</p>
            </div>
            <div className="p-1.5 bg-emerald-50 rounded-lg">
              <TreeDeciduous className="w-3.5 h-3.5 text-emerald-600" />
            </div>
          </div>

          <div className="p-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {/* Option 1: Purchase */}
              <button 
                onClick={() => setProcurementMode('purchase')}
                className={`p-3.5 rounded-xl border-2 transition-all text-left group ${
                  procurementMode === 'purchase' 
                    ? 'border-emerald-500 bg-emerald-50/30' 
                    : 'border-slate-100 hover:border-emerald-200 bg-slate-50/30'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className={`p-1.5 rounded-lg ${procurementMode === 'purchase' ? 'bg-emerald-500 text-white' : 'bg-white text-slate-400 border border-slate-100'}`}>
                    <CreditCard className="w-3 h-3" />
                  </div>
                  {procurementMode === 'purchase' && <Check className="w-3 h-3 text-emerald-600" />}
                </div>
                <h3 className="text-[9px] font-black text-slate-900 uppercase mb-0.5 leading-none">Buy Seedlings</h3>
                <p className="text-[8px] text-slate-450 font-medium leading-tight">Use credits instantly. 1 Credit/Sapling.</p>
              </button>

              {/* Option 2: Government */}
              <button 
                onClick={() => {
                  setProcurementMode('government');
                  setPurchaseAmount(0);
                }}
                className={`p-3.5 rounded-xl border-2 transition-all text-left group ${
                  procurementMode === 'government' 
                    ? 'border-indigo-500 bg-indigo-50/30' 
                    : 'border-slate-100 hover:border-indigo-200 bg-slate-50/30'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className={`p-1.5 rounded-lg ${procurementMode === 'government' ? 'bg-indigo-500 text-white' : 'bg-white text-slate-400 border border-slate-100'}`}>
                    <Landmark className="w-3 h-3" />
                  </div>
                  {procurementMode === 'government' && <Check className="w-3 h-3 text-indigo-600" />}
                </div>
                <h3 className="text-[9px] font-black text-slate-900 uppercase mb-0.5 leading-none">Govt. Request</h3>
                <p className="text-[8px] text-slate-450 font-medium leading-tight">Limit: 2 requested trees a month.</p>
              </button>
            </div>

            <AnimatePresence mode="wait">
              {procurementMode === 'purchase' && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-4 pt-2 border-t border-slate-50"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Amount</label>
                      <span className="text-[8px] font-mono font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                        Max: {maxTreesPossible}
                      </span>
                    </div>
                    
                    <div className="relative">
                      <input 
                        type="number" 
                        min="1"
                        max={maxTreesPossible}
                        value={purchaseAmount}
                        placeholder="1"
                        onKeyDown={(e) => {
                          if (['e', 'E', '+', '-', '.'].includes(e.key)) {
                            e.preventDefault();
                          }
                        }}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === '') {
                            setPurchaseAmount('');
                          } else {
                            const parsed = parseInt(val);
                            if (!isNaN(parsed)) {
                              setPurchaseAmount(Math.min(maxTreesPossible, Math.max(1, parsed)));
                            }
                          }
                        }}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-slate-900 text-xs font-black focus:outline-none focus:border-emerald-500 focus:bg-white transition-all"
                      />
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-[9px] font-bold">
                        Trees
                      </div>
                    </div>
                  </div>

                  {/* Species Selector */}
                  <div className="space-y-1.5">
                    <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Select Tree Species</label>
                    <select
                      value={selectedTreeType}
                      onChange={(e) => setSelectedTreeType(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 text-xs font-bold focus:outline-none focus:border-emerald-500 focus:bg-white transition-all"
                    >
                      {TREE_SPECIES.map((spec) => (
                        <option key={spec.id} value={spec.id}>
                          {spec.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Ward Selection */}
                  <div className="space-y-1.5">
                    <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest font-bold">Planting Ward Area</label>
                    <select
                      value={selectedWard}
                      onChange={(e) => setSelectedWard(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 text-xs font-bold focus:outline-none focus:border-emerald-500 focus:bg-white transition-all"
                    >
                      {WARD_OPTIONS.map((ward) => (
                        <option key={ward} value={ward}>
                          {ward}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Location description */}
                  <div className="space-y-1.5">
                    <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Neighborhood Spot Description</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-450" />
                      <input
                        type="text"
                        placeholder="e.g. Next to the Sector 4 community playground fence"
                        value={locationDetails}
                        onChange={(e) => setLocationDetails(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-slate-900 text-xs font-medium focus:outline-none focus:border-emerald-500 focus:bg-white transition-all"
                      />
                    </div>
                  </div>

                  <div className="bg-emerald-50/50 rounded-xl p-3 flex items-center justify-between border border-emerald-100/50">
                    <div className="flex items-center gap-2">
                      <div className="p-1 bg-emerald-100 rounded-lg">
                        <Info className="w-3.5 h-3.5 text-emerald-600" />
                      </div>
                      <div>
                        <p className="text-[7px] font-bold text-slate-450 uppercase leading-none">Verification Cost</p>
                        <p className="text-xs font-black text-emerald-700 leading-tight font-mono">{totalCost} Credits</p>
                      </div>
                    </div>
                    <button 
                      onClick={handlePlantNow}
                      disabled={isSubmittingPlant || totalCost === 0 || totalCost > userCredits || !locationDetails.trim()}
                      className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-[9px] font-black uppercase tracking-widest shadow-md shadow-emerald-500/10 disabled:opacity-50 disabled:shadow-none hover:bg-emerald-700 transition-all active:scale-95 cursor-pointer"
                    >
                      {isSubmittingPlant ? 'Submitting...' : 'Plant & Register to Verify'}
                    </button>
                  </div>
                  {!locationDetails.trim() && (
                    <p className="text-[8px] text-amber-600 font-bold uppercase leading-none">
                      ⚠️ Please enter neighborhood location details to submit tree for community check.
                    </p>
                  )}
                </motion.div>
              )}

              {procurementMode === 'government' && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-4 pt-2 border-t border-slate-50"
                >
                  {govRequestCount >= 2 ? (
                    <div className="bg-amber-50 rounded-2xl p-3.5 border border-amber-200/80 flex items-start gap-3">
                      <div className="p-1.5 bg-amber-100 text-amber-700 rounded-lg shrink-0">
                        <AlertTriangle className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-[9px] font-black text-amber-900 uppercase mb-0.5">Government Request Limit Reached</h4>
                        <p className="text-[8px] text-amber-700/80 font-semibold leading-relaxed">
                          You have requested {govRequestCount}/2 government-provided trees this month (June 2026). To safeguard public forestry resources, citizen requests are capped at 2 trees per month. You can buy seedlings using community credits instead!
                        </p>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="bg-indigo-50/50 rounded-2xl p-3 border border-indigo-100 flex items-start gap-2.5">
                        <div className="p-1 bg-white rounded-lg shadow-2xs shrink-0">
                          <Landmark className="w-3.5 h-3.5 text-indigo-600" />
                        </div>
                        <div>
                          <h4 className="text-[9px] font-black text-indigo-950 uppercase mb-0.5">Government Forestry Grant (Limit: {govRequestCount}/2)</h4>
                          <p className="text-[8px] text-indigo-600/80 font-medium leading-relaxed">
                            Request up to 2 trees a month free from the municipal reserve. Neighbors will verify the planting to credit the municipality.
                          </p>
                        </div>
                      </div>

                      {/* Species Selector */}
                      <div className="space-y-1.5">
                        <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Select Tree Species</label>
                        <select
                          value={selectedTreeType}
                          onChange={(e) => setSelectedTreeType(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 text-xs font-bold focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                        >
                          {TREE_SPECIES.map((spec) => (
                            <option key={spec.id} value={spec.id}>
                              {spec.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Ward Selection */}
                      <div className="space-y-1.5">
                        <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest font-bold">Planting Ward Area</label>
                        <select
                          value={selectedWard}
                          onChange={(e) => setSelectedWard(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 text-xs font-bold focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                        >
                          {WARD_OPTIONS.map((ward) => (
                            <option key={ward} value={ward}>
                              {ward}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Location description */}
                      <div className="space-y-1.5">
                        <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Neighborhood Spot Description</label>
                        <div className="relative">
                          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-450" />
                          <input
                            type="text"
                            placeholder="e.g. Next to the Sector 4 community playground fence"
                            value={locationDetails}
                            onChange={(e) => setLocationDetails(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-slate-900 text-xs font-medium focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                          />
                        </div>
                      </div>

                      <button 
                        onClick={handlePlantNow}
                        disabled={isSubmittingPlant || !locationDetails.trim()}
                        className="w-full py-2.5 bg-indigo-600 text-white rounded-xl text-[9px] font-black uppercase tracking-widest shadow-md shadow-indigo-500/10 disabled:opacity-50 disabled:shadow-none hover:bg-indigo-700 transition-all active:scale-95 cursor-pointer"
                      >
                        {isSubmittingPlant ? 'Requesting...' : 'Request, Plant & Submit'}
                      </button>
                      {!locationDetails.trim() && (
                        <p className="text-[8px] text-amber-600 font-bold uppercase leading-none">
                          ⚠️ Please enter neighborhood location details to submit request.
                        </p>
                      )}
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* DRIVE DETAILS (The Form) */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <WelfareSchedulerModal
            isModal={false}
            driveModalOpen={true}
            setDriveModalOpen={onBack}
            driveTitle={driveTitle}
            setDriveTitle={setDriveTitle}
            driveCategory={driveCategory}
            setDriveCategory={setDriveCategory}
            driveDate={driveDate}
            setDriveDate={setDriveDate}
            driveTime={driveTime}
            setDriveTime={setDriveTime}
            driveLocation={driveLocation}
            setDriveLocation={setDriveLocation}
            driveOrganizer={driveOrganizer}
            setDriveOrganizer={setDriveOrganizer}
            handleCreateDrive={(e) => {
              let credits = 0;
              if (procurementMode === 'purchase' && totalCost > 0) {
                if (pendingDriveCredits > 0) {
                  credits = pendingDriveCredits;
                } else if (totalCost <= userCredits) {
                  // If the user didn't hit "Purchase" first, let handleCreateDrive deduct it in App.tsx
                  credits = totalCost;
                }
              }
              handleCreateDrive(e, credits);
              onDriveCreated();
            }}
          />
        </div>
      </div>
    </div>
  );
};
