import React, { useEffect } from 'react';
import { Compass, X, MapPin, Check, Trash2, Languages, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CivicIncident, ActiveLayerType, CommunityDrive } from '../types';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useUserLocation } from '../hooks/useUserLocation';

// Helper component to center map on user location
function CenterMap({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 13);
  }, [center, map]);
  return null;
}

// Fix for default marker icons in Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

interface IncidentMapProps {
  activeLayer: ActiveLayerType;
  setActiveLayer: (layer: ActiveLayerType) => void;
  mapSearch: string;
  setMapSearch: (search: string) => void;
  mapScale: number;
  setMapScale: React.Dispatch<React.SetStateAction<number>>;
  showCoordinatesOnMap: { x: number; y: number };
  setShowCoordinatesOnMap: (coords: { x: number; y: number }) => void;
  highlightedWard: string | null;
  setHighlightedWard: (ward: string | null) => void;
  filteredIncidents: CivicIncident[];
  selectedIncident: CivicIncident | null;
  setSelectedIncident: (incident: CivicIncident | null) => void;
  handleMapClick: (e: React.MouseEvent<SVGSVGElement>) => void;
  resolveIncident: (id: string) => void;
  deleteIncident: (id: string) => void;
  waterTankLevel?: number;
  drives?: CommunityDrive[];
  setDrives?: React.Dispatch<React.SetStateAction<CommunityDrive[]>>;
  currentUserId?: string;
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

export const IncidentMap: React.FC<IncidentMapProps> = ({
  activeLayer,
  setActiveLayer,
  mapSearch,
  setMapSearch,
  mapScale,
  setMapScale,
  showCoordinatesOnMap,
  setShowCoordinatesOnMap,
  highlightedWard,
  setHighlightedWard,
  filteredIncidents,
  selectedIncident,
  setSelectedIncident,
  handleMapClick,
  resolveIncident,
  deleteIncident,
  waterTankLevel = 72,
  drives = [],
  setDrives,
  currentUserId = 'citizen-user-123',
  locationInfo,
}) => {
  const [statusFilter, setStatusFilter] = React.useState<'all' | 'verification' | 'govt_processing' | 'resolved'>('all');
  const [selectedDrive, setSelectedDrive] = React.useState<CommunityDrive | null>(null);
  const [showLeafletMap, setShowLeafletMap] = React.useState(false);
  const { location, loading } = useUserLocation();

  const isHindi = localStorage.getItem('appLanguage') === 'hi';
  const lh = (en: string, hi: string) => isHindi ? hi : en;

  const [translatedReports, setTranslatedReports] = React.useState<Record<string, { title: string; description: string; lang: 'hi' | 'en' }>>({});
  const [translatingId, setTranslatingId] = React.useState<string | null>(null);

  const handleTranslate = async (reportId: string, titleText: string, descText: string, targetLang: 'hi' | 'en') => {
    setTranslatingId(reportId);
    try {
      const titleRes = await fetch('/api/gemini/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: titleText, targetLanguage: targetLang })
      });
      const titleData = await titleRes.json();

      const descRes = await fetch('/api/gemini/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: descText, targetLanguage: targetLang })
      });
      const descData = await descRes.json();

      setTranslatedReports(prev => ({
        ...prev,
        [reportId]: {
          title: titleData.translatedText || titleText,
          description: descData.translatedText || descText,
          lang: targetLang
        }
      }));
    } catch (error) {
      console.error("Translation failed:", error);
    } finally {
      setTranslatingId(null);
    }
  };

  // Sync selectedDrive details from the parent drives list if updated (e.g. user joins the drive)
  React.useEffect(() => {
    if (selectedDrive) {
      const match = drives.find(d => d.id === selectedDrive.id);
      if (match) {
        setSelectedDrive(match);
      }
    }
  }, [drives, selectedDrive?.id]);

  const displayedIncidents = filteredIncidents.filter(incident => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'verification') return incident.status === 'Awaiting Verification';
    if (statusFilter === 'govt_processing') return incident.status === 'Pending' || incident.status === 'Dispatched';
    if (statusFilter === 'resolved') return incident.status === 'Resolved' || incident.status === 'Closed';
    return true;
  });
  return (
    <div className="bg-white border border-slate-200 p-4 rounded-[28px] space-y-3 shadow-xs" id="map-component-wrapper">
      
      {/* Search Compact header */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 tracking-tight flex items-center gap-1.5 flex-wrap">
              <span>Interactive Ward Map</span>
              <button 
                onClick={() => setShowLeafletMap(!showLeafletMap)}
                className="text-[9px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full border border-indigo-200 font-extrabold cursor-pointer"
              >
                {showLeafletMap ? 'Switch to SVG Map' : 'Switch to Real Map'}
              </button>
              <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full border border-indigo-100 font-extrabold shrink-0" id="ward-population-badge">
                Total Ward Population: 450,000
              </span>
            </h3>
            <p className="text-[10px] text-slate-450 font-sans">Select category filters or click grid coordinates to report</p>
          </div>
          <span className="text-[9px] font-mono bg-slate-100 text-slate-650 px-2 py-1 rounded-md font-bold uppercase tracking-widest self-start sm:self-auto shrink-0 leading-none" id="active-layer-indicator">
            {activeLayer} active
          </span>
        </div>

        {/* Exposed, side-by-side GIS Filter Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 pb-1" id="map-category-filters-exposed-row">
          {(['All', 'Water', 'Roads', 'Safety', 'Waste', 'Broken Assets', 'Ecology', 'Infrastructure'] as const).map((layer) => {
            const emojiMap: Record<string, string> = {
              All: '🌍',
              Water: '💧',
              Roads: '🛣️',
              Safety: '🚨',
              Waste: '♻️',
              'Broken Assets': '🔧',
              Ecology: '🌳',
              Infrastructure: '🏗️',
            };
            return (
              <button
                key={layer}
                type="button"
                onClick={() => setActiveLayer(layer)}
                className={`text-[10px] px-2.5 py-1.5 rounded-xl font-bold cursor-pointer active:scale-95 transition-all text-center flex items-center gap-1 leading-none ${
                  activeLayer === layer 
                    ? 'bg-indigo-600 text-white shadow-xs border border-indigo-600' 
                    : 'bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-600'
                }`}
                id={`gis-filter-btn-${layer.replace(/\s+/g, '-').toLowerCase()}`}
              >
                <span>{emojiMap[layer] || '📍'}</span>
                <span>{layer}</span>
              </button>
            );
          })}
        </div>

        {/* Report Phase / Status Filters */}
        <div className="flex flex-wrap items-center gap-1.5 pb-2 pt-1 border-t border-slate-100/70" id="map-status-filters-row">
          <span className="text-[9px] font-mono font-black text-slate-400 uppercase tracking-wider mr-1">Report Phase:</span>
          {(['all', 'verification', 'govt_processing', 'resolved'] as const).map((status) => {
            const labelMap: Record<string, string> = {
              all: '🌍 All Stages',
              verification: '🔍 Verification Stage',
              govt_processing: '⚙️ Govt Processing',
              resolved: '✅ Resolved Issues',
            };
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`text-[9px] px-2.5 py-1 rounded-lg font-bold cursor-pointer active:scale-95 transition-all text-center leading-none ${
                  statusFilter === status 
                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' 
                    : 'bg-white border border-slate-200 hover:bg-slate-50 text-slate-500'
                }`}
                id={`status-filter-btn-${status}`}
              >
                {labelMap[status]}
              </button>
            );
          })}
        </div>

        {/* Search incident index */}
        <div className="relative">
          <input 
            type="text" 
            value={mapSearch}
            onChange={(e) => setMapSearch(e.target.value)}
            placeholder="Keyword search on assets..."
            className="w-full text-xs bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none focus:border-indigo-400 rounded-xl px-3 py-2 pl-8 transition-colors font-sans"
          />
          <span className="absolute left-2.5 top-2.5 text-slate-400">
            <Compass className="w-4 h-4" />
          </span>
          {mapSearch && (
            <button onClick={() => setMapSearch('')} className="absolute right-2.5 top-2.5 text-slate-450 hover:text-slate-700">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* MAP CANVAS */}
      <div 
        className="relative bg-slate-100 border border-slate-200 rounded-[22px] overflow-hidden h-[400px] flex items-center justify-center cursor-crosshair w-full"
        style={{ 
          backgroundColor: '#f1f5f9', 
          backgroundImage: showLeafletMap ? 'none' : 'radial-gradient(#cbd5e1 1px, transparent 1px)', 
          backgroundSize: '16px 16px',
          zIndex: 0
        }}
      >
        {showLeafletMap ? (
          <MapContainer center={[20.5937, 78.9629]} zoom={5} style={{ height: '400px', width: '100%', zIndex: 1 }}>
            {location && <CenterMap center={[location.lat, location.lng]} />}
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {location && (
              <Marker position={[location.lat, location.lng]}>
                <Popup>You are here</Popup>
              </Marker>
            )}
            {displayedIncidents.map(incident => (
              <Marker key={incident.id} position={[20.5937 + (incident.coordinates.x / 10000), 78.9629 + (incident.coordinates.y / 10000)]}>
                <Popup>
                  {incident.title}
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        ) : (
          <svg 
            viewBox="0 0 500 350" 
            className="w-full h-full object-cover relative z-10 select-none transition-transform"
            style={{ transform: `scale(${mapScale})` }}
            onClick={handleMapClick}
            id="mobile-interactive-svg-gis"
          >
            {/* Ward B: Green Meadows (Top-Left section) */}
            <path 
              d="M 10 10 L 250 10 L 250 150 L 150 150 L 150 170 L 10 170 Z" 
              className={`transition-colors duration-200 ${
                highlightedWard === 'Ward B' 
                  ? 'fill-emerald-500/10 stroke-emerald-500/55 stroke-[1.8]' 
                  : 'fill-slate-100/40 stroke-slate-300 stroke-[1.2]'
              }`}
              onMouseEnter={() => setHighlightedWard('Ward B')}
              onMouseLeave={() => setHighlightedWard(null)}
            />
            {/* Detailed Block - Green Meadows */}
            <rect x="30" y="30" width="60" height="40" className="fill-emerald-200/50 stroke-emerald-400 stroke-1" />
            <rect x="110" y="30" width="80" height="60" className="fill-emerald-200/50 stroke-emerald-400 stroke-1" />
            <text x="30" y="20" className="text-[8px] font-mono font-bold fill-slate-400 tracking-wider pointer-events-none">
              WARD B
            </text>

            {/* Ward A: Westside Bay (Bottom-Left coastal sector) */}
            <path 
              d="M 10 170 L 150 170 L 150 150 L 250 150 L 250 340 L 10 340 Z" 
              className={`transition-colors duration-200 ${
                highlightedWard === 'Ward A' 
                  ? 'fill-teal-500/10 stroke-teal-500/55 stroke-[1.8]' 
                  : 'fill-slate-100/30 stroke-slate-300 stroke-[1.2]'
              }`}
              onMouseEnter={() => setHighlightedWard('Ward A')}
              onMouseLeave={() => setHighlightedWard(null)}
            />
            {/* Detailed Block - Coastal Area */}
            <rect x="30" y="190" width="40" height="100" className="fill-teal-100/50 stroke-teal-300 stroke-1" />
            <rect x="90" y="250" width="50" height="40" className="fill-teal-100/50 stroke-teal-300 stroke-1" />
            <text x="30" y="330" className="text-[8px] font-mono font-bold fill-slate-400 tracking-wider pointer-events-none">
              WARD A
            </text>

            {/* Ward C: Downtown Core (Top-Right high density block) */}
            <path 
              d="M 250 10 L 490 10 L 490 180 L 250 180 Z" 
              className={`transition-colors duration-200 ${
                highlightedWard === 'Ward C' 
                  ? 'fill-red-500/10 stroke-red-500/55 stroke-[1.8]' 
                  : 'fill-slate-100/40 stroke-slate-300 stroke-[1.2]'
              }`}
              onMouseEnter={() => setHighlightedWard('Ward C')}
              onMouseLeave={() => setHighlightedWard(null)}
            />
            {/* Detailed Grid - Downtown */}
            <rect x="270" y="30" width="40" height="40" className="fill-slate-300/40 stroke-slate-400 stroke-1" />
            <rect x="330" y="30" width="40" height="40" className="fill-slate-300/40 stroke-slate-400 stroke-1" />
            <rect x="390" y="30" width="40" height="40" className="fill-slate-300/40 stroke-slate-400 stroke-1" />
            <rect x="270" y="100" width="160" height="40" className="fill-slate-300/40 stroke-slate-400 stroke-1" />
            <text x="275" y="20" className="text-[8px] font-mono font-bold fill-slate-500 tracking-wider pointer-events-none">
              WARD C
            </text>

            {/* Ward D: Eastern Industrial (Bottom-Right sector) */}
            <path 
              d="M 250 180 L 490 180 L 490 340 L 250 340 Z" 
              className={`transition-colors duration-200 ${
                highlightedWard === 'Ward D' 
                  ? 'fill-indigo-500/10 stroke-indigo-500/55 stroke-[1.8]' 
                  : 'fill-slate-100/40 stroke-slate-300 stroke-[1.2]'
              }`}
              onMouseEnter={() => setHighlightedWard('Ward D')}
              onMouseLeave={() => setHighlightedWard(null)}
            />
            {/* Detailed Layout - Industrial */}
            <rect x="270" y="200" width="80" height="50" className="fill-indigo-200/40 stroke-indigo-300 stroke-1" />
            <rect x="380" y="200" width="80" height="100" className="fill-indigo-200/40 stroke-indigo-300 stroke-1" />
            <text x="275" y="330" className="text-[8px] font-mono font-bold fill-slate-400 tracking-wider pointer-events-none">
              WARD D
            </text>

            {/* Crosshair when tapped */}
            {showCoordinatesOnMap.x > 0 && (
              <g className="animate-pulse pointer-events-none">
                <line x1={showCoordinatesOnMap.x} y1="0" x2={showCoordinatesOnMap.x} y2="350" className="stroke-indigo-400 stroke-[0.8]" strokeDasharray="2 2" />
                <line x1="0" y1={showCoordinatesOnMap.y} x2="500" y2={showCoordinatesOnMap.y} className="stroke-indigo-400 stroke-[0.8]" strokeDasharray="2 2" />
                <circle cx={showCoordinatesOnMap.x} cy={showCoordinatesOnMap.y} r="8" className="fill-none stroke-indigo-500 stroke-[1.5]" />
                <text x={showCoordinatesOnMap.x + 10} y={showCoordinatesOnMap.y - 6} className="text-[8px] fill-indigo-950 font-mono font-extrabold bg-white/90 rounded px-1">
                  ({showCoordinatesOnMap.x}, {showCoordinatesOnMap.y})
                </text>
              </g>
            )}

            {/* Dynamic Incident Marker Pins */}
            {displayedIncidents.map((incident) => {
              const isSelected = selectedIncident?.id === incident.id;
              let pinColor = 'fill-rose-500 stroke-rose-950';
              if (incident.category === 'Ecology') {
                pinColor = 'fill-emerald-500 stroke-emerald-950';
              } else if (incident.category === 'Infrastructure') {
                pinColor = 'fill-teal-500 stroke-teal-950';
              }
              if (incident.status === 'Resolved') {
                pinColor = 'fill-slate-400 stroke-slate-600 opacity-60';
              }

              return (
                <g 
                  key={incident.id} 
                  className="cursor-pointer group/pin"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedIncident(incident);
                    setSelectedDrive(null);
                    setShowCoordinatesOnMap({ x: 0, y: 0 });
                  }}
                >
                  <circle 
                    cx={incident.coordinates.x} 
                    cy={incident.coordinates.y} 
                    r={isSelected ? 14 : 7} 
                    className="fill-none stroke-slate-400 stroke-1 opacity-50"
                  />
                  {incident.severity === 'high' && incident.status !== 'Resolved' && (
                    <circle 
                      cx={incident.coordinates.x} 
                      cy={incident.coordinates.y} 
                      r="10" 
                      className="fill-none stroke-rose-500 stroke-1 animate-ping"
                    />
                  )}
                  <circle 
                    cx={incident.coordinates.x} 
                    cy={incident.coordinates.y} 
                    r={isSelected ? "7" : "4.5"} 
                    className={`transition-all duration-300 ${pinColor} stroke-[1.2]`}
                  />
                </g>
              );
            })}

            {/* Dynamic Community Drive Pins */}
            {drives && drives.map((drive) => {
              // Check if coordinates exist or fall back to preset coordinates for DRV-1/DRV-2
              const coords = drive.coordinates || {
                x: drive.id === 'DRV-1' ? 320 : drive.id === 'DRV-2' ? 110 : 300,
                y: drive.id === 'DRV-1' ? 80 : drive.id === 'DRV-2' ? 50 : 150
              };
              
              const isSelected = selectedDrive?.id === drive.id;
              let icon = '🤝';
              let bgClass = 'fill-amber-400 stroke-amber-800';
              let colorRing = 'stroke-amber-400';
              if (drive.category === 'Clean-up') {
                icon = '♻️';
                bgClass = 'fill-emerald-400 stroke-emerald-800';
                colorRing = 'stroke-emerald-400';
              } else if (drive.category === 'Tree Plantation') {
                icon = '🌱';
                bgClass = 'fill-green-400 stroke-green-800';
                colorRing = 'stroke-green-400';
              } else if (drive.category === 'Safety Drive') {
                icon = '🚨';
                bgClass = 'fill-rose-400 stroke-rose-800';
                colorRing = 'stroke-rose-400';
              }

              return (
                <g 
                  key={drive.id} 
                  className="cursor-pointer group/drive-pin"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedDrive(drive);
                    setSelectedIncident(null);
                    setShowCoordinatesOnMap({ x: 0, y: 0 });
                  }}
                >
                  {/* Glowing ring */}
                  <circle 
                    cx={coords.x} 
                    cy={coords.y} 
                    r={isSelected ? 18 : 11} 
                    className={`fill-none ${colorRing} stroke-1 opacity-50 animate-pulse`}
                  />
                  <circle 
                    cx={coords.x} 
                    cy={coords.y} 
                    r={isSelected ? 10 : 7.5} 
                    className={`${bgClass} transition-all duration-300 stroke-[1.2]`}
                  />
                  <text 
                    x={coords.x} 
                    y={coords.y + 2.5} 
                    textAnchor="middle" 
                    className="text-[7px] select-none pointer-events-none font-bold"
                  >
                    {icon}
                  </text>
                </g>
              );
            })}
            {/* Static Infrastructure Markers from AI Scout */}
            {activeLayer === 'Infrastructure' && locationInfo && (
              <>
                {locationInfo.schools?.split(',').map((name, i) => (
                  <g key={`sch-${i}`} className="cursor-help transition-opacity hover:opacity-100 opacity-80">
                    <circle cx={150 + i * 40} cy={150 + i * 30} r="10" className="fill-blue-500/20 stroke-blue-500 stroke-1" />
                    <text x={150 + i * 40} y={150 + i * 30 + 3} textAnchor="middle" className="text-[10px] select-none pointer-events-none">🏫</text>
                    <title>{name.trim()}</title>
                  </g>
                ))}
                {locationInfo.hospitals?.split(',').map((name, i) => (
                  <g key={`hos-${i}`} className="cursor-help transition-opacity hover:opacity-100 opacity-80">
                    <circle cx={200 + i * 50} cy={100 + i * 40} r="10" className="fill-rose-500/20 stroke-rose-500 stroke-1" />
                    <text x={200 + i * 50} y={100 + i * 40 + 3} textAnchor="middle" className="text-[10px] select-none pointer-events-none">🏥</text>
                    <title>{name.trim()}</title>
                  </g>
                ))}
                {locationInfo.colleges?.split(',').map((name, i) => (
                  <g key={`col-${i}`} className="cursor-help transition-opacity hover:opacity-100 opacity-80">
                    <circle cx={100 + i * 60} cy={200 + i * 20} r="10" className="fill-indigo-500/20 stroke-indigo-500 stroke-1" />
                    <text x={100 + i * 60} y={200 + i * 20 + 3} textAnchor="middle" className="text-[10px] select-none pointer-events-none">🏛️</text>
                    <title>{name.trim()}</title>
                  </g>
                ))}
              </>
            )}
          </svg>
        )}

        {/* Real-time coordinates HUD overlay */}
        <div className="absolute top-2.5 left-2.5 bg-white/90 backdrop-blur-xs border border-slate-200 rounded-lg px-2 py-1 shadow-sm text-[8px] font-mono text-slate-500 z-10 pointer-events-none">
          {location ? `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}` : 'LOCATING...'}
        </div>

        {/* Zoom Controls */}
        <div className="absolute bottom-2.5 right-2.5 bg-white/95 border border-slate-200 rounded-lg p-1 shadow-sm flex items-center gap-1.5 z-10">
          <button 
            onClick={(e) => { e.stopPropagation(); setMapScale(prev => Math.max(1, prev - 0.25)); }}
            className="w-5 h-5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold font-mono text-xs cursor-pointer flex items-center justify-center active:scale-75 transition-transform"
          >
            -
          </button>
          <span className="text-[9px] font-mono text-slate-550 select-none font-bold">
            {Math.round(mapScale * 100)}%
          </span>
          <button 
            onClick={(e) => { e.stopPropagation(); setMapScale(prev => Math.min(2.5, prev + 0.25)); }}
            className="w-5 h-5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold font-mono text-xs cursor-pointer flex items-center justify-center active:scale-75 transition-transform"
          >
            +
          </button>
        </div>
      </div>

      {/* Compact Legend layout */}
      <div className="flex items-center justify-around flex-wrap gap-2 text-[10px] font-mono font-bold text-slate-500 py-1.5 border-t border-slate-100">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-red-500 block" /> Broken
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-emerald-500 block" /> Ecology
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-teal-500 block" /> Infra
        </span>
        <span className="flex items-center gap-1">
          <span className="w-4.5 h-4.5 rounded-full bg-amber-400 border border-amber-800 text-[8px] flex items-center justify-center font-bold">🤝</span> Drive
        </span>
        <span className="flex items-center gap-1 font-normal text-slate-400">
          Nodes: {displayedIncidents.length + (drives ? drives.length : 0)}
        </span>
      </div>

      {/* Slide-up tray for selected map coordinates pin details */}
      <AnimatePresence>
        {(selectedIncident || selectedDrive) && (
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            className="bg-stone-50 border border-slate-200 p-4 rounded-[24px] shadow-lg flex flex-col gap-3 mt-3"
            id="iphone-asset-sheet"
          >
            {selectedIncident ? (
              <>
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-mono font-extrabold text-slate-400 uppercase">{selectedIncident.id}</span>
                      <span className={`text-[8px] font-mono py-0.5 px-1.5 rounded uppercase font-extrabold ${
                        selectedIncident.status === 'Resolved' ? 'bg-emerald-50 text-emerald-800' : 'bg-yellow-50 text-yellow-800 animate-pulse'
                      }`}>
                        {selectedIncident.status}
                      </span>
                    </div>
                    <h4 className="text-sm font-extrabold text-slate-900 mt-0.5">
                      {translatedReports[selectedIncident.id]?.title || selectedIncident.title}
                    </h4>
                    <p className="text-[10px] text-slate-450 mt-0.5 flex items-center gap-1 font-mono">
                      <MapPin className="w-3 h-3" />
                      {selectedIncident.ward}
                    </p>
                  </div>

                  <button 
                    onClick={() => setSelectedIncident(null)}
                    className="p-1.5 bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-700 rounded-full cursor-pointer active:scale-90 transition-transform"
                    id="unmount-asset"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="bg-white border border-slate-150 p-3 rounded-xl flex flex-col gap-1.5">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest block">Details Narrative</span>
                    
                    {translatingId === selectedIncident.id ? (
                      <span className="flex items-center gap-1 text-[8px] font-mono font-bold text-indigo-500 uppercase">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        {lh('Translating...', 'अनुवाद हो रहा है...')}
                      </span>
                    ) : translatedReports[selectedIncident.id] ? (
                      <button
                        onClick={() => {
                          const newTrans = { ...translatedReports };
                          delete newTrans[selectedIncident.id];
                          setTranslatedReports(newTrans);
                        }}
                        className="flex items-center gap-1 text-[8px] font-mono font-bold text-indigo-600 hover:text-indigo-800 uppercase cursor-pointer bg-indigo-50/50 px-1.5 py-0.5 rounded-md border-0"
                      >
                        <Languages className="w-3 h-3" />
                        {lh('Show Original', 'मूल दिखाएं')}
                      </button>
                    ) : (
                      <button
                        onClick={() => handleTranslate(
                          selectedIncident.id, 
                          selectedIncident.title, 
                          selectedIncident.description || '', 
                          isHindi ? 'hi' : 'en'
                        )}
                        className="flex items-center gap-1 text-[8px] font-mono font-bold text-indigo-500 hover:text-indigo-700 uppercase cursor-pointer bg-indigo-50/30 px-1.5 py-0.5 rounded-md border-0"
                      >
                        <Languages className="w-3 h-3" />
                        {isHindi ? 'हिंदी में अनुवाद (AI)' : 'Translate to English (AI)'}
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-slate-700 leading-normal font-sans">
                    {translatedReports[selectedIncident.id]?.description || selectedIncident.description}
                  </p>
                </div>

                {selectedIncident.aiAnalysis && (
                  <div className="bg-gradient-to-br from-indigo-50/60 to-purple-50/60 border border-indigo-100 p-3.5 rounded-xl flex flex-col gap-2 relative overflow-hidden">
                    <div className="absolute -top-10 -right-10 w-24 h-24 bg-indigo-500/10 rounded-full blur-xl pointer-events-none" />
                    
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Compass className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
                      <span className="text-[9px] font-black text-indigo-600 uppercase tracking-widest leading-none">Gemini AI Smart Triage</span>
                      <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded ml-auto ${
                        selectedIncident.aiAnalysis.decision === 'Government' 
                          ? 'bg-rose-500 text-white shadow-xs shadow-rose-200 animate-pulse' 
                          : 'bg-indigo-600 text-white'
                      }`}>
                        {selectedIncident.aiAnalysis.decision === 'Government' ? 'DIRECT submission' : 'COMMUNITY CROWD'}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-700 leading-relaxed font-medium">
                      {selectedIncident.aiAnalysis.reason}
                    </p>

                    {selectedIncident.aiAnalysis.targetOffices && selectedIncident.aiAnalysis.targetOffices.length > 0 && (
                      <div className="mt-1">
                        <span className="text-[8px] font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">Recommended Agency:</span>
                        <div className="flex flex-wrap gap-1">
                          {selectedIncident.aiAnalysis.targetOffices.map((office, oIdx) => (
                            <span key={oIdx} className="bg-white/90 border border-indigo-100 text-[9px] text-indigo-700 font-bold font-mono px-2 py-0.5 rounded-md shadow-2xs">
                              {office}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {selectedIncident.aiAnalysis.suggestions && selectedIncident.aiAnalysis.suggestions.length > 0 && (
                      <div className="mt-1 bg-white/50 border border-indigo-100/30 p-2 rounded-lg">
                        <span className="text-[8px] font-mono font-bold text-indigo-500 uppercase tracking-wider block mb-1">Actionable Safety Tips:</span>
                        <ul className="list-disc list-inside text-[10px] text-slate-600 font-medium space-y-0.5">
                          {selectedIncident.aiAnalysis.suggestions.map((suggestion, sIdx) => (
                            <li key={sIdx}>{suggestion}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {selectedIncident.category === 'Other' && selectedIncident.targetOffices && selectedIncident.targetOffices.length > 0 && (
                  <div className="bg-indigo-50 border border-indigo-150 p-3 rounded-xl flex flex-col gap-1.5">
                    <span className="text-[9px] font-mono font-bold text-indigo-500 uppercase tracking-widest block">Routed Dispatch (Other)</span>
                    <div className="flex flex-wrap gap-1">
                      {selectedIncident.targetOffices.map((office, idx) => (
                        <span key={idx} className="bg-indigo-600 text-white text-[9px] font-bold font-mono px-2 py-0.5 rounded-md">
                          {office}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {selectedIncident.photoUrl && (
                  <div className="rounded-xl overflow-hidden border border-slate-100 h-20 relative bg-slate-800 text-white flex items-center justify-center">
                    {selectedIncident.photoUrl.startsWith('preset:') ? (
                      <div className="text-center p-2 font-mono text-[10px]">
                        📷 ATTACHED SATELLITE SNAPS ID: <b>{selectedIncident.photoUrl.split(':')[1]}</b>
                      </div>
                    ) : (
                      <img src={selectedIncident.photoUrl} alt="Attached Snapshot Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    )}
                  </div>
                )}

                <div className="flex items-center gap-2 pt-1">
                  {selectedIncident.status !== 'Resolved' ? (
                    (!selectedIncident.reportedBy || selectedIncident.reportedBy === currentUserId) ? (
                      <button
                        onClick={() => resolveIncident(selectedIncident.id)}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-xl text-xs tracking-wider active:scale-95 transition-transform cursor-pointer flex items-center justify-center gap-1 leading-none uppercase"
                      >
                        <Check className="w-3.5 h-3.5" /> Approve Resolution
                      </button>
                    ) : (
                      <div className="flex-1 text-center py-2 px-3 bg-slate-100 border border-slate-200 text-[10px] font-bold font-mono text-slate-500 rounded-xl flex items-center justify-center gap-1 uppercase">
                        🔒 Resolution approval restricted to reporter
                      </div>
                    )
                  ) : (
                    <div className="flex-1 text-center py-2 text-xs font-bold font-mono text-emerald-600 uppercase flex items-center justify-center gap-1">
                      <Check className="w-4 h-4" /> COMPLIED RESOLUTION SAVED
                    </div>
                  )}
                  
                  <button
                    onClick={() => deleteIncident(selectedIncident.id)}
                    className="py-3 px-3.5 bg-slate-105 hover:bg-rose-50 text-slate-500 hover:text-rose-600 rounded-xl border border-slate-200 cursor-pointer active:scale-90 transition-transform flex items-center justify-center"
                    title="Delete record logs"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </>
            ) : (
              selectedDrive && (
                <>
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-mono font-extrabold text-slate-450 uppercase">{selectedDrive.id}</span>
                        <span className="text-[9px] font-mono font-extrabold uppercase tracking-widest text-indigo-750 bg-indigo-50 px-2 py-0.5 rounded">
                          {selectedDrive.category}
                        </span>
                        <span className="text-[8px] font-mono py-0.5 px-1.5 rounded uppercase font-black bg-emerald-50 text-emerald-800">
                          {selectedDrive.status}
                        </span>
                      </div>
                      <h4 className="text-sm font-extrabold text-slate-900 mt-1">{selectedDrive.title}</h4>
                      <p className="text-[10px] text-slate-450 mt-1 flex items-center gap-1 font-sans">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="truncate">{selectedDrive.location}</span>
                      </p>
                    </div>

                    <button 
                      onClick={() => setSelectedDrive(null)}
                      className="p-1.5 bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-700 rounded-full cursor-pointer active:scale-90 transition-transform"
                      id="unmount-drive"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="bg-white border border-slate-150 p-3 rounded-xl flex flex-col gap-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-450 font-mono text-[9px] uppercase tracking-widest">Organizer</span>
                      <span className="font-extrabold text-slate-800">{selectedDrive.organizer}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs border-t border-slate-100 pt-2">
                      <span className="text-slate-450 font-mono text-[9px] uppercase tracking-widest font-bold">Schedule Details</span>
                      <span className="font-bold text-indigo-650 font-mono text-[10px]">🗓️ {selectedDrive.date} at {selectedDrive.time}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs border-t border-slate-100 pt-2">
                      <span className="text-slate-450 font-mono text-[9px] uppercase tracking-widest">Members Registered</span>
                      <span className="font-black text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded font-mono text-[10px]">{selectedDrive.volunteers} members</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    {selectedDrive.hasJoined ? (
                      <div className="flex-1 text-center py-3 bg-emerald-50 text-emerald-700 border border-emerald-150 rounded-xl text-xs font-bold font-sans flex items-center justify-center gap-1 uppercase leading-none">
                        <Check className="w-4 h-4" /> You have joined this drive
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          if (setDrives) {
                            setDrives(prev => prev.map(d => {
                              if (d.id === selectedDrive.id) {
                                return { ...d, volunteers: d.volunteers + 1, hasJoined: true };
                              }
                              return d;
                              }));
                            }
                        }}
                        className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl text-xs tracking-wider active:scale-95 transition-transform cursor-pointer flex items-center justify-center gap-1 leading-none uppercase"
                      >
                        Join Drive Initiative
                      </button>
                    )}
                  </div>
                </>
              )
            )}
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
