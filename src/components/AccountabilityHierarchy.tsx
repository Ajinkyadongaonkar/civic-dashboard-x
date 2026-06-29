import React, { useState, useEffect } from 'react';
import { Shield, ChevronRight, Mail, Phone, Award, Star, ArrowDown, User, CheckCircle2, ZoomIn, ZoomOut, Droplet, Construction, ShieldAlert, Trash2, Dog, TreePine, Building2, Network } from 'lucide-react';

interface HierarchyNode {
  id: string;
  role: string;
  name: string;
  email: string;
  phone: string;
  reputation: string;
  rating: number;
  resolvedRate: string;
  tier: 'Gold Elite' | 'Gold' | 'Silver' | 'Bronze';
  level: 'Officer' | 'Head' | 'Supervisor';
  children?: HierarchyNode[];
}

export const AccountabilityHierarchy: React.FC<{highlightedId?: string, initialDept?: string}> = ({ highlightedId, initialDept }) => {
  const [zoomLevel, setZoomLevel] = useState(0.6);
  const [selectedDept, setSelectedDept] = useState(initialDept || 'administration');
  const [layoutMode, setLayoutMode] = useState<'chart' | 'list'>('list');

  useEffect(() => {
    if (initialDept) {
      setSelectedDept(initialDept);
    }
  }, [initialDept]);

  const handleZoomIn = () => setZoomLevel(prev => Math.min(prev + 0.1, 1.5));
  const handleZoomOut = () => setZoomLevel(prev => Math.max(prev - 0.1, 0.3));

  const DEPARTMENTS = [
    { id: 'administration', name: 'Administration', icon: Building2 },
    { id: 'water', name: 'Water & Sanitation', icon: Droplet },
    { id: 'roads', name: 'Roads & Infra', icon: Construction },
    { id: 'safety', name: 'Public Safety', icon: Shield },
    { id: 'waste', name: 'Waste Management', icon: Trash2 },
    { id: 'animal', name: 'Animal Welfare', icon: Dog },
    { id: 'ecology', name: 'Ecology & Parks', icon: TreePine },
  ];

  const WEO_NODE: Omit<HierarchyNode, 'children'> = {
    id: 'marcus-vance',
    role: 'Ward Executive Officer (WEO)',
    name: 'Director Marcus Vance',
    email: 'm.vance@wardhq.gov',
    phone: '+1 (555) 901-2041',
    reputation: 'Gold Elite / 4.9★',
    rating: 4.9,
    resolvedRate: 'Data Unavailable',
    tier: 'Gold Elite',
    level: 'Officer',
  };

  const HIERARCHY_DATA: Record<string, HierarchyNode[]> = {};

  const renderTierBadge = (tier: string) => {
    switch (tier) {
      case 'Gold Elite':
        return (
          <span className="text-[7.5px] sm:text-[9px] font-mono font-bold bg-amber-500 text-slate-900 px-1.5 py-0.5 rounded-full flex items-center gap-0.5 border border-amber-400 shadow-3xs">
            <Award className="w-2 sm:w-2.5 h-2 sm:h-2.5 shrink-0" /> Gold Elite
          </span>
        );
      case 'Gold':
        return (
          <span className="text-[7.5px] sm:text-[9px] font-mono font-bold bg-amber-100 text-amber-850 px-1.5 py-0.5 rounded-full flex items-center gap-0.5 border border-amber-200">
            <Award className="w-2 sm:w-2.5 h-2 sm:h-2.5 shrink-0 animate-pulse" /> Gold
          </span>
        );
      case 'Silver':
        return (
          <span className="text-[7.5px] sm:text-[9px] font-mono font-bold bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded-full flex items-center gap-0.5 border border-slate-200">
            <Award className="w-2 sm:w-2.5 h-2 sm:h-2.5 shrink-0" /> Silver
          </span>
        );
      default:
        return (
          <span className="text-[7.5px] sm:text-[9px] font-mono font-bold bg-amber-700 text-amber-50 px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
            <Award className="w-2 sm:w-2.5 h-2 sm:h-2.5 shrink-0" /> Bronze
          </span>
        );
    }
  };

  const renderNode = (node: HierarchyNode, isHighlighted: boolean) => (
    <div className={`p-2.5 sm:p-4 rounded-[16px] sm:rounded-[20px] border w-40 sm:w-56 transition-all duration-500 ${
      isHighlighted 
        ? 'bg-amber-50 border-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.15)] ring-1.5 ring-amber-400 ring-offset-1 scale-102 z-10' 
        : 'bg-white border-slate-200 shadow-xs'
    }`}>
        {isHighlighted && (
          <div className="flex items-center gap-1 mb-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
            <span className="text-[8px] sm:text-[10px] font-black text-amber-700 uppercase tracking-widest">Primary Contact</span>
          </div>
        )}
        <p className="text-xs sm:text-sm font-black text-slate-900 tracking-tight truncate" title={node.name}>{node.name}</p>
        <p className="text-[8px] sm:text-[10px] text-slate-500 font-bold font-mono mt-0.5 uppercase tracking-tight truncate" title={node.role}>{node.role}</p>
        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between mt-2 pt-2 border-t border-slate-100">
            <div className="flex-1 min-w-0 space-y-0.5">
               <p className="text-[7.5px] sm:text-[9px] text-slate-400 font-mono truncate" title={node.email}>{node.email}</p>
               <p className="text-[7.5px] sm:text-[9px] text-slate-400 font-mono truncate" title={node.phone}>{node.phone}</p>
            </div>
            <div className="shrink-0">
               {renderTierBadge(node.tier)}
            </div>
        </div>
    </div>
  );

  const renderTree = (nodes: HierarchyNode[], highlightedId?: string, direction: 'col' | 'row' = 'col') => (
    <div className={`flex flex-${direction} items-center`}>
      {nodes.map(node => (
        <div key={node.id} className="flex flex-col items-center mb-4 sm:mb-6 mx-1 sm:mx-2">
          {renderNode(node, highlightedId === node.id)}
          {node.children && node.children.length > 0 && (
             <>
                <div className="h-4 sm:h-6 w-px bg-slate-300"></div>
                {renderTree(node.children, highlightedId, 'row')}
             </>
          )}
        </div>
      ))}
    </div>
  );

  const renderListView = (nodes: HierarchyNode[], depth = 0): React.ReactNode => {
    return (
      <div className="space-y-3.5 w-full">
        {nodes.map(node => {
          const isHighlighted = highlightedId === node.id;
          const hasChildren = node.children && node.children.length > 0;
          return (
            <div key={node.id} className="w-full">
              {/* Card Container optimized for Mobile */}
              <div 
                className={`p-3.5 rounded-2xl border transition-all duration-300 ${
                  isHighlighted 
                    ? 'bg-amber-50/70 border-amber-400 shadow-[0_2px_12px_rgba(245,158,11,0.06)] ring-1.5 ring-amber-300' 
                    : 'bg-white border-slate-100 shadow-2xs hover:border-slate-200'
                }`}
              >
                <div className="flex items-start gap-2.5 sm:gap-3.5">
                  {/* Left Avatar with hierarchy role connection */}
                  <div className={`p-2 rounded-xl shrink-0 ${
                    isHighlighted ? 'bg-amber-100 text-amber-800' : 'bg-slate-50 text-slate-500'
                  }`}>
                    <User className="w-4 h-4 shrink-0" />
                  </div>

                  {/* Main Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <div>
                        <h4 className="text-xs sm:text-sm font-black text-slate-900 tracking-tight flex flex-wrap items-center gap-1.5 leading-tight">
                          {node.name}
                          {isHighlighted && (
                            <span className="text-[7.5px] bg-amber-500 text-slate-950 font-black px-1.5 py-0.5 rounded-md uppercase tracking-wider scale-95">
                              Active
                            </span>
                          )}
                        </h4>
                        <p className="text-[8px] sm:text-[9.5px] text-slate-500 font-extrabold font-mono uppercase tracking-wider mt-0.5">{node.role}</p>
                      </div>
                      <div className="shrink-0 flex items-center mt-1 sm:mt-0">
                        {renderTierBadge(node.tier)}
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="flex items-center gap-2.5 mt-2.5 text-[8.5px] sm:text-[10px] text-slate-400 font-mono font-bold">
                      <span className="flex items-center gap-1 text-slate-500">
                        <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
                        {node.rating} Rating
                      </span>
                      <span className="h-2.5 w-px bg-slate-200"></span>
                      <span className="text-indigo-600 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        {node.resolvedRate}
                      </span>
                    </div>

                    {/* Quick Contact buttons tailored for tap targets on mobile */}
                    <div className="flex flex-wrap gap-2 mt-3 pt-2.5 border-t border-slate-50">
                      <a 
                        href={`mailto:${node.email}`} 
                        className="flex items-center gap-1.5 text-[8.5px] sm:text-[10px] text-slate-600 hover:text-indigo-650 font-mono font-bold bg-slate-50 hover:bg-indigo-50/40 px-2.5 py-1 rounded-xl transition-all cursor-pointer border border-slate-100"
                      >
                        <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="truncate max-w-[130px] sm:max-w-none">{node.email}</span>
                      </a>
                      <a 
                        href={`tel:${node.phone}`} 
                        className="flex items-center gap-1.5 text-[8.5px] sm:text-[10px] text-slate-600 hover:text-indigo-650 font-mono font-bold bg-slate-50 hover:bg-indigo-50/40 px-2.5 py-1 rounded-xl transition-all cursor-pointer border border-slate-100"
                      >
                        <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                        <span>{node.phone}</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recursive nested branches */}
              {hasChildren && (
                <div className="mt-3 ml-3 sm:ml-5 pl-3 sm:pl-5 border-l-2 border-indigo-100/70 space-y-3">
                  {renderListView(node.children!, depth + 1)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-4 flex flex-col h-full" id="departmental-hierarchy-component">
       <div className="flex flex-col gap-4">
         {!initialDept ? (
           <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
           <div>
             <h3 className="text-base font-black text-slate-800 tracking-tight uppercase">Governance Directory</h3>
             <p className="text-[10px] text-slate-500 font-medium leading-none mt-1">Select a department to view accountability structure</p>
           </div>
           
           <div className="flex flex-wrap items-center gap-2">
             {/* Layout Mode Selector */}
             <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200/60 w-fit shrink-0" id="hierarchy-view-selector">
               <button
                 onClick={() => setLayoutMode('list')}
                 className={`flex items-center gap-1.5 text-[10px] sm:text-xs font-extrabold py-1.5 px-3 rounded-lg transition-all cursor-pointer ${
                   layoutMode === 'list'
                     ? 'bg-white text-indigo-650 shadow-2xs'
                     : 'text-slate-500 hover:text-slate-850'
                 }`}
               >
                 <span>📋</span> List View
               </button>
               <button
                 onClick={() => setLayoutMode('chart')}
                 className={`flex items-center gap-1.5 text-[10px] sm:text-xs font-extrabold py-1.5 px-3 rounded-lg transition-all cursor-pointer ${
                   layoutMode === 'chart'
                     ? 'bg-white text-indigo-650 shadow-2xs'
                     : 'text-slate-500 hover:text-slate-850'
                 }`}
               >
                 <span>🌳</span> Org Chart
               </button>
             </div>

             {/* Interactive Zoom Bar optimized for Mobile Viewports - ONLY VISIBLE IN CHART MODE */}
             {layoutMode === 'chart' && (
               <div className="flex items-center justify-between sm:justify-end gap-3 bg-slate-100 p-1.5 rounded-xl border border-slate-200">
                 <div className="flex items-center gap-1.5">
                   <button 
                     onClick={handleZoomOut} 
                     className="p-1.5 hover:bg-white rounded-lg text-slate-600 hover:text-indigo-650 transition-all cursor-pointer shadow-2xs active:scale-90" 
                     title="Zoom Out"
                   >
                     <ZoomOut className="w-3.5 h-3.5" />
                   </button>
                   
                   <input
                     type="range"
                     min="0.35"
                     max="1.5"
                     step="0.05"
                     value={zoomLevel}
                     onChange={(e) => setZoomLevel(parseFloat(e.target.value))}
                     className="w-20 sm:w-24 accent-indigo-600 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                     title="Drag to zoom"
                   />

                   <button 
                     onClick={handleZoomIn} 
                     className="p-1.5 hover:bg-white rounded-lg text-slate-600 hover:text-indigo-650 transition-all cursor-pointer shadow-2xs active:scale-90" 
                     title="Zoom In"
                   >
                     <ZoomIn className="w-3.5 h-3.5" />
                   </button>
                 </div>
                 
                 <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                   <span className="text-[10px] font-mono font-extrabold w-10 text-center text-slate-700">
                     {Math.round(zoomLevel * 100)}%
                   </span>
                   <button 
                     onClick={() => setZoomLevel(0.6)} 
                     className="px-2 py-1 text-[9px] font-extrabold font-mono text-indigo-600 bg-white hover:bg-slate-50 rounded-xl border border-indigo-200 shadow-3xs transition-all cursor-pointer active:scale-90"
                     title="Reset Zoom"
                   >
                     RESET
                   </button>
                 </div>
               </div>
             )}
           </div>
         </div>

         ) : (
           /* High-density, space-saving toolbar when embedded inside a department portal */
           <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-100/80 p-2 rounded-2xl border border-slate-200/50">
             <div className="flex items-center gap-1.5 pl-1">
               <span className="text-[10px] font-black text-slate-700 uppercase tracking-wider font-mono">View Layout Mode:</span>
             </div>

             <div className="flex flex-wrap items-center gap-2 justify-between w-full sm:w-auto">
               {/* Layout Mode Selector */}
               <div className="flex bg-slate-200/60 p-1 rounded-xl border border-slate-300/30 w-fit shrink-0">
                 <button
                   onClick={() => setLayoutMode('list')}
                   className={`flex items-center gap-1 text-[9.5px] sm:text-[10.5px] font-extrabold py-1 px-2.5 rounded-lg transition-all cursor-pointer ${
                     layoutMode === 'list'
                       ? 'bg-white text-indigo-700 shadow-3xs'
                       : 'text-slate-600 hover:text-slate-800'
                   }`}
                 >
                   <span>📋</span> List
                 </button>
                 <button
                   onClick={() => setLayoutMode('chart')}
                   className={`flex items-center gap-1 text-[9.5px] sm:text-[10.5px] font-extrabold py-1 px-2.5 rounded-lg transition-all cursor-pointer ${
                     layoutMode === 'chart'
                       ? 'bg-white text-indigo-700 shadow-3xs'
                       : 'text-slate-600 hover:text-slate-800'
                   }`}
                 >
                   <span>🌳</span> Chart
                 </button>
               </div>

               {/* Interactive Zoom Bar - ONLY VISIBLE IN CHART MODE */}
               {layoutMode === 'chart' && (
                 <div className="flex items-center gap-2 bg-white/90 p-1 rounded-xl border border-slate-200/60 shadow-3xs ml-auto sm:ml-0">
                   <button 
                     onClick={handleZoomOut} 
                     className="p-1 hover:bg-slate-100 rounded text-slate-500 transition-all cursor-pointer active:scale-90" 
                     title="Zoom Out"
                   >
                     <ZoomOut className="w-3 h-3" />
                   </button>
                   
                   <input
                     type="range"
                     min="0.35"
                     max="1.2"
                     step="0.05"
                     value={zoomLevel}
                     onChange={(e) => setZoomLevel(parseFloat(e.target.value))}
                     className="w-14 sm:w-20 accent-indigo-600 h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                     title="Drag to zoom"
                   />

                   <button 
                     onClick={handleZoomIn} 
                     className="p-1 hover:bg-slate-100 rounded text-slate-500 transition-all cursor-pointer active:scale-90" 
                     title="Zoom In"
                   >
                     <ZoomIn className="w-3 h-3" />
                   </button>
                 </div>
               )}
             </div>
           </div>
         )}

         {/* Department Rack */}
         {!initialDept && (
         <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {DEPARTMENTS.map(dept => {
              const Icon = dept.icon;
              const isActive = selectedDept === dept.id;
              return (
                <button
                  key={dept.id}
                  onClick={() => setSelectedDept(dept.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                    isActive 
                      ? 'bg-indigo-600 text-white border-indigo-700 shadow-md ring-2 ring-indigo-200 ring-offset-1' 
                      : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-indigo-500'}`} />
                  {dept.name}
                </button>
              );
            })}
         </div>
           )}
       </div>

       {/* Swipe assistance hint badge - ONLY VISIBLE IN CHART MODE */}
       {layoutMode === 'chart' && (
         <div className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50/50 border border-indigo-100 rounded-xl text-[10px] text-indigo-700 font-bold justify-center">
           <span>💡</span>
           <span>Swipe / drag inside the chart frame to explore different branches. Use the slider above to zoom.</span>
         </div>
       )}

       {layoutMode === 'chart' ? (
         <div className="overflow-auto border border-slate-200 rounded-2xl bg-slate-50/50 relative flex-1 min-h-[460px] flex justify-start items-start p-6 shadow-inner">
           <div 
             className="origin-top-left transition-transform duration-300 ease-out" 
             style={{ 
               transform: `scale(${zoomLevel})`,
               width: `${100 / zoomLevel}%`,
               height: `${100 / zoomLevel}%`,
               minWidth: 'max-content'
             }}
           >
             <div className="flex justify-center w-full">
               {renderTree(HIERARCHY_DATA[selectedDept] || [], highlightedId)}
             </div>
           </div>
           
           {/* Floating Zoom Controls */}
           <div className="absolute top-4 right-4 flex flex-col gap-2 bg-white/90 p-1.5 rounded-2xl border border-slate-200 shadow-lg">
             <button
               onClick={handleZoomIn}
               className="p-2 bg-slate-50 hover:bg-indigo-50 rounded-xl text-slate-700 hover:text-indigo-700 transition-all cursor-pointer shadow-xs active:scale-90"
               title="Zoom In"
             >
               <ZoomIn className="w-5 h-5" />
             </button>
             <button
               onClick={handleZoomOut}
               className="p-2 bg-slate-50 hover:bg-indigo-50 rounded-xl text-slate-700 hover:text-indigo-700 transition-all cursor-pointer shadow-xs active:scale-90"
               title="Zoom Out"
             >
               <ZoomOut className="w-5 h-5" />
             </button>
           </div>
         </div>
       ) : (
         <div className="border border-slate-100 rounded-2xl bg-slate-50/20 p-3.5 sm:p-5 shadow-xs max-h-[600px] overflow-y-auto">
           {renderListView(HIERARCHY_DATA[selectedDept] || [], 0)}
         </div>
       )}
    </div>
  );
};
