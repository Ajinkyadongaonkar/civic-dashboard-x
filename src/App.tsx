import React, { useState, useEffect, useRef } from 'react';
import { 
  Camera, 
  AlertTriangle, 
  MapPin, 
  Droplet, 
  Shield, 
  Activity, 
  X, 
  Check, 
  Wifi, 
  Clock, 
  Compass, 
  Plus, 
  Trash2, 
  RefreshCw,
  Settings,
  Users,
  CalendarPlus,
  ChevronRight,
  ArrowLeft,
  Trophy,
  ClipboardList,
  Trees,
  Lightbulb,
  Leaf,
  ShieldAlert,
  Home,
  Menu,
  PawPrint,
  Smartphone,
  Cpu,
  Building2,
  ChevronLeft,
  ChevronDown,
  Star,
  AlertCircle,
  Zap,
  Tractor,
  Languages,
  LogOut
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CivicIncident, CommunityDrive, ActiveLayerType, GovernmentEmployee, WaterSchedule } from './types';
import { INITIAL_INCIDENTS, DEMO_PHOTOS } from './data';
import { IncidentMap } from './components/IncidentMap';
import { WelfareDrives } from './components/WelfareDrives';
import { DeviceSettings } from './components/DeviceSettings';
import { ReportSuccessView } from './components/ReportSuccessView';
import { IncidentFormModal } from './components/IncidentFormModal';
import { WelfareSchedulerModal } from './components/WelfareSchedulerModal';
import { AccountabilityHierarchy } from './components/AccountabilityHierarchy';
import { WaterSanitationPortal } from './components/WaterSanitationPortal';
import { ParksPlaygroundsHub } from './components/ParksPlaygroundsHub';
import { RoadsPotholesHub } from './components/RoadsPotholesHub';
import { WasteManagementHub } from './components/WasteManagementHub';
import { GreeneryEcologyHub } from './components/GreeneryEcologyHub';
import { WomensSafetyHub } from './components/WomensSafetyHub';
import { PublicSafetyHub } from './components/PublicSafetyHub';
import { RewardsView } from './components/RewardsView';
import { AnimalSafetyHub } from './components/AnimalSafetyHub';
import { StreetlightsGridHub } from './components/StreetlightsGridHub';
import { WardIndexHub } from './components/WardIndexHub';
import { VerificationHub } from './components/VerificationHub';
import { PlantationDrivePortal } from './components/PlantationDrivePortal';
import { CommunityHeroView } from './components/CommunityHeroView';
import { Login } from './components/Login';
import { VotingTab } from './components/VotingTab';
import { ChangePasswordModal } from './components/ChangePasswordModal';
import { MyReportsHub } from './components/MyReportsHub';
import { PublicInfrastructureHub } from './components/PublicInfrastructureHub';
import { AgricultureRuralHub } from './components/AgricultureRuralHub';

import { GovernmentPortal } from './components/GovernmentPortal';
import { useCredits } from './contexts/CreditsContext';
import { useTranslation } from './contexts/TranslationContext';
import { useUI } from './contexts/UIContext';
import { db, auth, handleFirestoreError, OperationType } from './lib/firebase';
import { collection, onSnapshot, doc, setDoc, updateDoc, arrayUnion, increment, getDoc, deleteDoc, getDocs } from 'firebase/firestore';

const CIVIC_CATEGORIES = [
  { name: 'Water, Drainage & Health', icon: Droplet, emoji: '💧', color: 'text-sky-650 bg-sky-50 border-sky-100', desc: 'Leaks, broken pipes, or drainage' },
  { name: 'Parks & Playgrounds', icon: Trees, emoji: '🛝', color: 'text-emerald-650 bg-emerald-50 border-emerald-100', desc: 'Amenities, sports gear, trash' },
  { name: 'Roads & Potholes', icon: MapPin, emoji: '🛣️', color: 'text-amber-650 bg-amber-50 border-amber-100', desc: 'Fissures, pits, barrier damage' },
  { name: 'Streetlights & Grid', icon: Lightbulb, emoji: '💡', color: 'text-yellow-650 bg-yellow-50 border-yellow-105', desc: 'Poles down, outages, dim lamps' },
  { name: 'Waste Management', icon: Trash2, emoji: '♻️', color: 'text-teal-650 bg-teal-50 border-teal-100', desc: 'Overflowing bins, rubbish piles' },
  { name: 'Greenery & Ecology', icon: Leaf, emoji: '🌳', color: 'text-green-650 bg-green-50 border-green-100', desc: 'Damaged tree, pruning needed' },
  { name: 'Public Safety', icon: ShieldAlert, emoji: '🚨', color: 'text-rose-650 bg-rose-50 border-rose-100', desc: 'Hazards blockading roadways' },
  { name: 'Women\'s Safety', icon: Users, emoji: '🛡️', color: 'text-pink-650 bg-pink-50 border-pink-100', desc: 'Secure transit, lighting, monitoring' },
  { name: 'Animal Safety', icon: PawPrint, emoji: '🐾', color: 'text-purple-650 bg-purple-50 border-purple-100', desc: 'Stray reports, injured animals, rescue' },
  { name: 'Public Infrastructure', icon: Building2, emoji: '🏢', color: 'text-blue-650 bg-blue-50 border-blue-100', desc: 'Schools, hospitals, colleges' },
  { name: 'Agriculture & Rural', icon: Tractor, emoji: '🚜', color: 'text-orange-650 bg-orange-50 border-orange-100', desc: 'Load shedding, rural health' },
];

export default function App() {
  return (
    <AppContent />
  );
}

function AppContent() {
  const { 
    userCredits, 
    setUserCredits, 
    pendingDriveCredits, 
    setPendingDriveCredits,
    currentUser,
    logoutUser
  } = useCredits();

  const currentUserId = currentUser?.username || 'citizen-user-123';
  const [portalMode, setPortalMode] = useState<'citizen' | 'government'>('citizen');
  
  const { t, toggleLanguage, language } = useTranslation();
  const { 
    activeTab, 
    setActiveTab, 
    viewportMode, 
    setViewportMode, 
    showAndroidSimulator, 
    setShowAndroidSimulator, 
    simulatedTab, 
    setSimulatedTab 
  } = useUI();

  // Auth State
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem('loggedInCitizen') !== null;
  });
  const [currentPassword, setCurrentPassword] = useState('1234');
  const [showChangePassModal, setShowChangePassModal] = useState(false);

  // Sync simulated tab when simulator opens
  useEffect(() => {
    if (showAndroidSimulator) {
      setSimulatedTab(activeTab);
    }
  }, [showAndroidSimulator, activeTab]);

  // Scroll Position Refs
  const scrollPositionsRef = useRef<{ [key: string]: number }>({});
  const simScrollPositionsRef = useRef<{ [key: string]: number }>({});

  // Restore scroll to top when activeTab or simulatedTab changes, except home where we restore previous position
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    const mobileScroll = document.getElementById('mobile-scrollable-zone');
    const desktopScroll = document.getElementById('desktop-main-scrollable');
    
    if (activeTab === 'home') {
      const savedMobile = scrollPositionsRef.current['home_mobile'] || 0;
      const savedDesktop = scrollPositionsRef.current['home_desktop'] || 0;
      if (mobileScroll) mobileScroll.scrollTo({ top: savedMobile, behavior: 'instant' });
      if (desktopScroll) desktopScroll.scrollTo({ top: savedDesktop, behavior: 'instant' });
    } else {
      if (mobileScroll) mobileScroll.scrollTo({ top: 0, behavior: 'instant' });
      if (desktopScroll) desktopScroll.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [activeTab]);

  useEffect(() => {
    const simScroll = document.getElementById('simulated-scrollable-zone');
    if (simulatedTab === 'home') {
      const savedSim = simScrollPositionsRef.current['home'] || 0;
      if (simScroll) simScroll.scrollTo({ top: savedSim, behavior: 'instant' });
    } else {
      if (simScroll) simScroll.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [simulatedTab]);

  // Core States
  const [incidents, setIncidents] = useState<CivicIncident[]>([]);
  const [allEmployees, setAllEmployees] = useState<GovernmentEmployee[]>([]);
  const [selectedIncident, setSelectedIncident] = useState<CivicIncident | null>(null);
  const [newVerificationAlert, setNewVerificationAlert] = useState<CivicIncident | null>(null);

  // Water Schedules State
  const [waterSchedules, setWaterSchedules] = useState<WaterSchedule[]>([]);

  // Load water schedules from Firestore in real-time
  useEffect(() => {
    const schedulesRef = collection(db, 'water_schedules');
    const unsubscribe = onSnapshot(schedulesRef, async (snapshot) => {
      const list = snapshot.docs.map(doc => doc.data() as WaterSchedule);
      
      // Seed default 4 wards if they don't exist in the database
      const wards: ('Ward A' | 'Ward B' | 'Ward C' | 'Ward D')[] = ['Ward A', 'Ward B', 'Ward C', 'Ward D'];
      const missingWards = wards.filter(w => !list.some(s => s.wardId === w));
      
      if (missingWards.length > 0) {
        for (const ward of missingWards) {
          try {
            await setDoc(doc(db, 'water_schedules', ward), {
              wardId: ward,
              timing: 'Not scheduled yet',
              tankLevel: 0,
              assignedOfficerId: '',
              assignedOfficerName: '',
              updatedAt: new Date().toISOString()
            });
          } catch (err) {
            handleFirestoreError(err, OperationType.CREATE, 'water_schedules/' + ward);
          }
        }
      } else {
        setWaterSchedules(list);
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'water_schedules');
    });
    return () => unsubscribe();
  }, []);

  // Load incidents from Firestore
  useEffect(() => {
    const incidentsRef = collection(db, 'reports');
    const unsubscribe = onSnapshot(incidentsRef, async (snapshot) => {
      const list = snapshot.docs.map(doc => ({ ...doc.data() } as CivicIncident));
      setIncidents(list);
      
      // Check for very recent reports needing verification (within last 5 minutes for demo)
      const latestNeedVerification = list
        .filter(i => i.status === 'Awaiting Verification' && i.verificationCount < 10)
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];

      if (latestNeedVerification) {
        setNewVerificationAlert(latestNeedVerification);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'reports');
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const employeesRef = collection(db, 'employees');
    const unsubscribe = onSnapshot(employeesRef, (snapshot) => {
      setAllEmployees(snapshot.docs.map(doc => doc.data() as GovernmentEmployee));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'employees');
    });
    return () => unsubscribe();
  }, []);  
  // Interactive Map Options
  const [activeLayer, setActiveLayer] = useState<ActiveLayerType>('All');
  const [highlightedWard, setHighlightedWard] = useState<string | null>(null);
  const [mapScale, setMapScale] = useState<number>(1);
  const [showCoordinatesOnMap, setShowCoordinatesOnMap] = useState({ x: 0, y: 0 });
  const [mapSearch, setMapSearch] = useState('');

  // Primary Telemetry State
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [waterTankLevel, setWaterTankLevel] = useState<number>(0);
  const [safetyIndex, setSafetyIndex] = useState<number>(0);
  const [avgResponseTime, setAvgResponseTime] = useState<number>(0);
  const [criticalEmergency, setCriticalEmergency] = useState<boolean>(false);
  const [locationInfo, setLocationInfo] = useState<{ 
    police: string; 
    parks: string; 
    roads: string; 
    schools: string;
    colleges: string;
    hospitals: string;
    advice: string 
  } | null>(null);

  useEffect(() => {
    if (isLoggedIn && currentUser) {
      const fetchLocationInfo = async (lat?: number, lng?: number) => {
        try {
          const res = await fetch('/api/gemini/location-info', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              lat,
              lng,
              location: currentUser.ward || 'Central Ward',
              currentWard: currentUser.ward || 'Central Ward'
            })
          });
          const data = await res.json();
          setLocationInfo(data);
        } catch (err) {
          console.error("Failed to fetch location info:", err);
        }
      };

      if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            fetchLocationInfo(position.coords.latitude, position.coords.longitude);
          },
          (error) => {
            console.warn("Geolocation failed, using ward info only:", error);
            fetchLocationInfo();
          },
          { timeout: 10000 }
        );
      } else {
        fetchLocationInfo();
      }
    }
  }, [isLoggedIn, currentUser]);
  const [waterReleaseDate, setWaterReleaseDate] = useState<string>('');
  const [waterDelayReason, setWaterDelayReason] = useState<string>('');


  const [isWaterDelayed, setIsWaterDelayed] = useState<boolean>(false);
  const [activeToast, setActiveToast] = useState<{ message: string; type: 'info' | 'success' | 'warning' } | null>(null);

  useEffect(() => {
    if (activeToast) {
      const timer = setTimeout(() => {
        setActiveToast(null);
      }, 7000);
      return () => clearTimeout(timer);
    }
  }, [activeToast]);

  // Incident Modal Reporting
  const [modalOpen, setModalOpen] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [photoPresetIndex, setPhotoPresetIndex] = useState<number>(-1);
  
  const [reportTitle, setReportTitle] = useState('');
  const [reportCategory, setReportCategory] = useState<'Roads & Infrastructure' | 'Waste Management' | 'Streetlights & Utilities' | 'Greenery & Environment' | 'Public Safety & Welfare' | 'Animal Welfare & Safety' | 'Other'>('Roads & Infrastructure');
  const [reportTargetOffices, setReportTargetOffices] = useState<string[]>([]);
  const [reportWard, setReportWard] = useState('');
  const [reportDesc, setReportDesc] = useState('');
  const [reportSeverity, setReportSeverity] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [myReportedIds, setMyReportedIds] = useState<string[]>([]);
  const [lastSubmittedIncident, setLastSubmittedIncident] = useState<CivicIncident | null>(null);
  const [isReportSuccessInline, setIsReportSuccessInline] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);

  // Load user's reported incident IDs from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('myReportedIncidentIds');
    let parsedIds: string[] = [];
    if (stored) {
      try {
        parsedIds = JSON.parse(stored);
      } catch (e) {
        console.error('Failed to parse myReportedIncidentIds', e);
      }
    }
    
    // Clean up old dummy IDs that might be stuck in local storage
    const cleanedIds = parsedIds.filter(id => 
      id !== 'INC-2026-E-DUMMY-001' && 
      id !== 'INC-2026-FINAL-VERIFY-001' && 
      id !== 'INC-2026-COMMUNITY-TRUST-001' &&
      id !== 'INC-2026-I1'
    );
    
    localStorage.setItem('myReportedIncidentIds', JSON.stringify(cleanedIds));
    setMyReportedIds(cleanedIds);
  }, []);
  
  // Welfare drives Database
  const [driveModalOpen, setDriveModalOpen] = useState(false);
  const [drives, setDrives] = useState<CommunityDrive[]>([]);

  const [driveTitle, setDriveTitle] = useState('');
  const [driveCategory, setDriveCategory] = useState<'Clean-up' | 'Tree Plantation' | 'Welfare' | 'Safety Drive'>('Clean-up');
  const [driveDate, setDriveDate] = useState('2026-06-25');
  const [driveTime, setDriveTime] = useState('11:00');
  const [driveLocation, setDriveLocation] = useState('Junction 4 Green Belt');
  const [driveOrganizer, setDriveOrganizer] = useState('Central Civic association');

  // Camera video reference
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Time-of-day Dynamic HUD Clock
  const [currentTime, setCurrentTime] = useState<string>('');
  const [currentDate, setCurrentDate] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }));
      setCurrentDate(now.toLocaleDateString('en-US', { day: 'numeric', month: 'short' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Soft fluctuate telemetry loop
  useEffect(() => {
    const iotInterval = setInterval(() => {
      setWaterTankLevel(prev => {
        const delta = Math.random() > 0.6 ? (Math.random() > 0.5 ? 1 : -1) : 0;
        const next = prev + delta;
        return next >= 100 ? 100 : (next <= 0 ? 0 : next);
      });
    }, 10000);
    return () => clearInterval(iotInterval);
  }, []);

  // Recalculate metrics based on unresolved logs
  useEffect(() => {
    const unresolvedAssets = incidents.filter(i => i.category === 'Broken Assets' && i.status !== 'Resolved').length;
    const unresolvedEco = incidents.filter(i => i.category === 'Ecology' && i.status !== 'Resolved').length;
    const unresolvedInfra = incidents.filter(i => i.category === 'Infrastructure' && i.status !== 'Resolved').length;
    
    const calculatedSafety = 0;
    setSafetyIndex(calculatedSafety);

    const baseResponse = 7;
    const pendingCount = incidents.filter(i => i.status === 'Pending').length;
    setAvgResponseTime(baseResponse + (pendingCount * 2));
  }, [incidents]);

  // Safely auto-bind cameraStream to media element if it mounts asynchronously
  useEffect(() => {
    if (cameraStream && videoRef.current) {
      videoRef.current.srcObject = cameraStream;
    }
  }, [cameraStream, cameraActive]);

  const handlePullToRefresh = () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      setWaterTankLevel(Math.floor(62 + Math.random() * 22));
    }, 1000);
  };

  // Webcam stream handlers
  const startCamera = async () => {
    setCapturedImage(null);
    setPhotoPresetIndex(-1);
    setCameraActive(true);
    try {
      if (typeof navigator !== 'undefined' && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'environment', width: 400, height: 300 } 
        });
        setCameraStream(stream);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }
    } catch (err) {
      console.warn('Real webcam stream unavailable, falling back to satellite imagery simulation mode.', err);
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setCameraActive(false);
  };

  const capturePhoto = () => {
    if (cameraStream && videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 400;
      canvas.height = videoRef.current.videoHeight || 300;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        setCapturedImage(canvas.toDataURL('image/jpeg'));
      }
      stopCamera();
    } else {
      const selectedIndex = photoPresetIndex >= 0 ? photoPresetIndex : 0;
      setPhotoPresetIndex(selectedIndex);
      setCapturedImage(`preset:${DEMO_PHOTOS[selectedIndex].id}`);
      setCameraActive(false);
    }
  };

  const selectMockPreset = (idx: number) => {
    setPhotoPresetIndex(idx);
    setCapturedImage(`preset:${DEMO_PHOTOS[idx].id}`);
  };

  // Create Incident
  const handleCreateReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTitle.trim()) return;

    let xCoord = 210;
    let yCoord = 160;
    if (reportWard.includes('Westside')) {
      xCoord = 80 + Math.floor(Math.random() * 80);
      yCoord = 150 + Math.floor(Math.random() * 90);
    } else if (reportWard.includes('Green Meadows')) {
      xCoord = 90 + Math.floor(Math.random() * 90);
      yCoord = 50 + Math.floor(Math.random() * 50);
    } else if (reportWard.includes('Downtown')) {
      xCoord = 280 + Math.floor(Math.random() * 110);
      yCoord = 60 + Math.floor(Math.random() * 70);
    } else if (reportWard.includes('Eastern')) {
      xCoord = 290 + Math.floor(Math.random() * 90);
      yCoord = 190 + Math.floor(Math.random() * 80);
    }

    const analyzeAndCreate = async () => {
      setIsAnalyzing(true);
      
      let aiDecision: 'Community' | 'Government' = 'Community';
      let aiReason = 'Standard triage requested. Queued for community neighborhood voting.';
      let aiFeedback = 'Thank you for reporting. Your report is being processed.';
      let aiDepartments: string[] = [];
      let aiSeverity: 'low' | 'medium' | 'high' | 'critical' = 'medium';
      let aiOffices = reportCategory === 'Other' ? (reportTargetOffices || []) : [];
      let aiPoints = 10;
      let aiAssignedToId = '';
      let aiPrecautions: string[] = [
        "Maintain a safe distance from the reported site.",
        "Inform immediate neighbors of any potential safety issues."
      ];

      try {
        // Filter active department heads to provide to Gemini
        const activeDepartmentHeads = allEmployees
          .filter(e => !e.isVacant && (e.designation.toLowerCase().includes('head') || e.designation.toLowerCase().includes('senior') || e.designation.toLowerCase().includes('supervisor')))
          .map(e => ({ id: e.id, name: e.name, department: e.department }));

        const res = await fetch('/api/gemini/analyze-report', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: reportTitle,
            description: reportDesc,
            photoData: capturedImage,
            category: reportCategory,
            activeDepartmentHeads
          })
        });

        if (res.ok) {
          const data = await res.json();
          if (data && data.decision) {
            aiDecision = data.decision;
            aiReason = data.reason;
            aiFeedback = data.feedbackToReporter || aiFeedback;
            aiSeverity = data.severity || 'medium';
            aiOffices = data.targetOffices || aiOffices;
            aiPrecautions = data.precautions || aiPrecautions;
            aiPoints = data.pointsAwarded || 10;
            aiAssignedToId = data.assignedToId || '';
          }
        } else {
          console.error('API responded with an error, using fallback');
        }
      } catch (err) {
        console.error('Error analyzing report with Gemini:', err);
      }

      const newReport: CivicIncident = {
        id: `INC-2026-R${Math.floor(1000 + Math.random() * 9000)}`,
        title: reportTitle,
        category: reportCategory,
        ward: reportWard,
        coordinates: { x: xCoord, y: yCoord },
        status: aiDecision === 'Government' ? 'Pending' : 'Awaiting Verification',
        timestamp: new Date().toISOString(),
        description: reportDesc || `Automated mobile citizen logged ${reportCategory.toLowerCase()} report. Location: ${reportWard}. Ready for inspect.`,
        reportedBy: currentUserId,
        photoUrl: capturedImage || null,
        severity: aiSeverity,
        pointsAwarded: aiPoints,
        assignedToId: aiAssignedToId,
        targetOffices: aiOffices.length > 0 ? aiOffices : (reportCategory === 'Other' ? (reportTargetOffices || []) : []),
        verificationCount: aiDecision === 'Government' ? 10 : 0,
        verifiedBy: aiDecision === 'Government' ? ['AI-Assisted Dispatcher'] : [],
        aiAnalysis: {
          decision: aiDecision,
          reason: aiReason,
          feedbackToReporter: aiFeedback,
          assignedDepartments: [], // Deprecated in favor of direct assignment
          analyzedSeverity: aiSeverity,
          targetOffices: aiOffices || [],
          precautions: aiPrecautions,
          pointsAwarded: aiPoints,
          assignedToId: aiAssignedToId
        }
      };

      try {
        const cleanedReport = JSON.parse(JSON.stringify(newReport, (key, value) => {
          return value === undefined ? null : value;
        }));
        await setDoc(doc(db, 'reports', newReport.id), cleanedReport);
        setUserCredits(prev => prev + 10); // Reward for reporting
        
        // Save to my reported issues local list for Track My Reports tab
        const stored = localStorage.getItem('myReportedIncidentIds');
        let ids: string[] = [];
        if (stored) {
          try {
            ids = JSON.parse(stored);
          } catch (e) {
            console.error(e);
          }
        }
        if (!ids.includes(newReport.id)) {
          ids.push(newReport.id);
        }
        localStorage.setItem('myReportedIncidentIds', JSON.stringify(ids));
        setMyReportedIds(ids); // Reactively update state!

        setSelectedIncident(newReport);
        setLastSubmittedIncident(newReport); // Store for the AI success modal
        setIsReportSuccessInline(true); // Show success inline
        setModalOpen(false);
      } catch (err) {
        console.error('Error saving report:', err);
        handleFirestoreError(err, OperationType.CREATE, 'reports/' + newReport.id);
      } finally {
        setIsAnalyzing(false);
        // Reset Form
        setReportTitle('');
        setReportDesc('');
        setReportCategory('Roads & Infrastructure');
        setReportTargetOffices([]);
        setCapturedImage(null);
        setPhotoPresetIndex(-1);
        stopCamera();
      }
    };

    analyzeAndCreate();
  };

  const verifyIncident = async (incidentId: string, isAgree: boolean = true, voterId?: string) => {
    const userId = voterId || currentUserId;
    const incident = incidents.find(i => i.id === incidentId);
    if (!incident || incident.reportedBy === userId || incident.verifiedBy?.includes(userId)) return;

    const currentCount = incident.verificationCount || 0;
    const newCount = isAgree ? currentCount + 1 : currentCount - 1;
    
    // Thresholds: 10 for success, -10 for "No Issue / False Report"
    let newStatus = incident.status;
    if (newCount >= 10) {
      newStatus = 'Pending';
    } else if (newCount <= -10) {
      newStatus = 'Retracted';
    }

    try {
      const updateData: any = {
        verificationCount: newCount,
        verifiedBy: arrayUnion(userId),
        status: newStatus,
        [`votes.${userId}`]: isAgree
      };

      if (newStatus === 'Retracted') {
        updateData.retracted = true;
        updateData.retractionNote = 'Community consensus: No issue found (False Report).';
        
        // Penalty logic: take back rewards
        // 1. Reporter penalty
        if (incident.reportedBy === currentUserId) {
          setUserCredits(prev => prev - 10); // Take back reporting reward
        }
        
        // 2. Supporters penalty (users who voted Agree)
        // Check if current user previously voted Agree on this incident
        if (incident.votes && incident.votes[currentUserId] === true) {
          setUserCredits(prev => prev - 10); // Take back verification reward
        }
      }

      await updateDoc(doc(db, 'reports', incidentId), updateData);
      
      if (!voterId) {
        setUserCredits(prev => prev + 10); // Reward for the verifier (+10 for voting)
      }
      
      setIncidents(prev => prev.map(i => i.id === incidentId ? { 
        ...i, 
        ...updateData, 
        verifiedBy: [...(i.verifiedBy || []), userId],
        votes: { ...(i.votes || {}), [userId]: isAgree }
      } : i));
    } catch (err) {
      console.error('Error verifying incident:', err);
      handleFirestoreError(err, OperationType.UPDATE, 'reports/' + incidentId);
    }
  };

  const handleUpdateIncident = async (incidentId: string, updates: Partial<CivicIncident>) => {
    try {
      await updateDoc(doc(db, 'reports', incidentId), updates);
    } catch (err) {
      console.error('Error updating incident in Firestore, local update only:', err);
    }
    setIncidents(prev => prev.map(i => i.id === incidentId ? { ...i, ...updates } : i));
  };

  const handleAnimalReportDistress = () => {
    setReportCategory('Animal Welfare & Safety');
    setReportTitle('Animal Distress Report');
    setReportDesc('Reporting an animal in distress. [Please specify location and details]');
    setReportSeverity('high');
    setActiveTab('report');
    setSimulatedTab('report');
  };

  const handleRaiseInfrastructureIncident = async (
    title: string,
    category: CivicIncident['category'],
    ward: string,
    desc: string,
    severity: 'low' | 'medium' | 'high' | 'critical'
  ) => {
    setReportCategory(category);
    setReportSeverity(severity);
    setReportWard(ward === 'all' || ward === 'Global Wards' ? 'Westside' : ward);
    setActiveTab('report');
    setSimulatedTab('report');
  };

  const prevTabRef = useRef(activeTab);
  const prevSimulatedTabRef = useRef(simulatedTab);

  useEffect(() => {
    // If user leaves plantation without initiating (going to drives), refund credits
    let shouldRefund = false;
    if (prevTabRef.current === 'plantation' && activeTab !== 'plantation' && activeTab !== 'drives' && pendingDriveCredits > 0) {
      shouldRefund = true;
    }
    if (prevSimulatedTabRef.current === 'plantation' && simulatedTab !== 'plantation' && simulatedTab !== 'drives' && pendingDriveCredits > 0) {
      shouldRefund = true;
    }

    if (shouldRefund) {
      setUserCredits(prev => prev + pendingDriveCredits);
      setPendingDriveCredits(0);
    }
    prevTabRef.current = activeTab;
    prevSimulatedTabRef.current = simulatedTab;
  }, [activeTab, simulatedTab, pendingDriveCredits]);

  const handleCreateDrive = (e: React.FormEvent, creditsToDeduct?: number) => {
    e.preventDefault();
    if (!driveTitle.trim()) return;

    const actualCreditsSpent = typeof creditsToDeduct === 'number'
      ? creditsToDeduct
      : (driveCategory === 'Tree Plantation' ? pendingDriveCredits : 0);

    const newDrive: CommunityDrive = {
      id: `DRV-${Math.floor(100 + Math.random() * 900)}`,
      title: driveTitle,
      category: driveCategory,
      date: driveDate,
      time: driveTime,
      location: driveLocation,
      organizer: driveOrganizer || 'Mobilizer App User',
      volunteers: 1,
      status: 'Scheduled',
      hasJoined: true,
      creditsSpent: actualCreditsSpent
    };

    if (typeof creditsToDeduct === 'number' && creditsToDeduct > 0 && pendingDriveCredits === 0) {
      setUserCredits(prev => prev - creditsToDeduct);
    }

    setDrives(prev => [newDrive, ...prev]);
    setPendingDriveCredits(0); // Confirm spend
    setDriveModalOpen(false);

    if (driveCategory === 'Clean-up') {
      setActiveToast({
        message: `SMS alert sent to all registered community members in the area! Drive "${driveTitle}" is scheduled successfully.`,
        type: 'success'
      });
    } else {
      setActiveToast({
        message: `Drive "${driveTitle}" has been scheduled successfully!`,
        type: 'success'
      });
    }

    setDriveTitle('');
    setDriveCategory('Clean-up');
    setDriveLocation('Junction 4 Green Belt');
  };

  const handleDeleteDrive = (id: string) => {
    const driveToDelete = drives.find(d => d.id === id);
    if (!driveToDelete) return;

    // Refund credits if spent
    if (driveToDelete.creditsSpent && driveToDelete.creditsSpent > 0) {
      setUserCredits(prev => prev + driveToDelete.creditsSpent!);
    }

    // Filter out the deleted drive
    setDrives(prev => prev.filter(d => d.id !== id));

    // Notify registered members (active volunteers)
    const volunteerCount = driveToDelete.volunteers || 1;
    const isWasteOrPlantation = driveToDelete.category === 'Clean-up' || driveToDelete.category === 'Tree Plantation';
    
    let message = `SMS and App Broadcasts dispatched to all ${volunteerCount} registered members. Drive "${driveToDelete.title}" was cancelled.`;
    if (isWasteOrPlantation) {
      const typeLabel = driveToDelete.category === 'Clean-up' ? 'waste management' : 'tree plantation';
      message = `SMS alert sent to all ${volunteerCount} joined members in this ${typeLabel} drive! Drive "${driveToDelete.title}" has been cancelled.`;
    }

    setActiveToast({
      message,
      type: 'warning'
    });
  };

  const handlePlantTree = async (
    type: 'purchase' | 'government',
    count: number,
    ward: string,
    treeType: string,
    customLocationDesc?: string
  ) => {
    const newId = `INC-2026-TREE-${Math.floor(1000 + Math.random() * 9000)}`;
    const displayLocation = customLocationDesc || `Near park area in ${ward}`;
    const newTreePlant: CivicIncident = {
      id: newId,
      title: `${type === 'purchase' ? 'Community-Bought' : 'Govt.-Allocated'} Tree: ${treeType}`,
      category: 'Ecology',
      ward,
      coordinates: { x: 100 + Math.floor(Math.random() * 300), y: 100 + Math.floor(Math.random() * 300) },
      status: 'Awaiting Verification',
      timestamp: 'Just Now',
      description: `A young ${treeType} sapling has been planted at: ${displayLocation}. This was acquired via ${type === 'purchase' ? 'Community Credits' : 'Government Forestry Grant'}. Please community-check and verify that the seedling is successfully planted and adequately cared for at this spot.`,
      reportedBy: currentUserId,
      verificationCount: 0,
      verifiedBy: [],
      severity: 'low',
      isTreePlantation: true,
      plantationType: type,
      beforeImages: [
        type === 'purchase'
          ? 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=400'
          : 'https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&q=80&w=400'
      ],
      resolutionImages: []
    };

    try {
      const cleanedTreePlant = JSON.parse(JSON.stringify(newTreePlant, (key, value) => {
        return value === undefined ? null : value;
      }));
      await setDoc(doc(db, 'reports', newId), cleanedTreePlant);
      
      const updatedReportedIds = [...myReportedIds, newId];
      setMyReportedIds(updatedReportedIds);
      localStorage.setItem('myReportedIncidentIds', JSON.stringify(updatedReportedIds));
      
      setActiveToast({
        message: `🌳 ${treeType} registered successfully in ${ward}! Placed in Verification Hub for community check.`,
        type: 'success'
      });
    } catch (error) {
      console.error('Error creating tree verification:', error);
      handleFirestoreError(error, OperationType.CREATE, `reports/${newId}`);
    }
  };


  const triggerSyswideEmergency = () => {
    setCriticalEmergency(prev => !prev);
  };

  const resolveIncident = async (id: string) => {
    try {
      const docRef = doc(db, 'reports', id);
      const updateData = { 
        status: 'Resolved' as const,
        verifiedBy: [], // Clear for neighborhood audit phase
        neighborVerificationCount: 0,
        resolvedAt: new Date().toISOString()
      };
      
      await updateDoc(docRef, updateData);
      
      setIncidents(prev => prev.map(incident => {
        if (incident.id === id) {
          return { ...incident, ...updateData };
        }
        return incident;
      }));
      if (selectedIncident?.id === id) {
        setSelectedIncident(prev => prev ? { ...prev, ...updateData } : null);
      }
    } catch (err) {
      console.error('Error resolving incident:', err);
    }
  };

  const handleRetract = async (id: string) => {
    try {
      // Deduct the reporting reward first to ensure it happens even for mock data
      setUserCredits(prev => prev - 10); 
      
      const docRef = doc(db, 'reports', id);
      await updateDoc(docRef, {
        status: 'Retracted',
        retracted: true,
        retractionNote: 'User retracted the issue.'
      }).catch(err => console.warn('Firestore update failed (expected for mock data):', err));

      setIncidents(prev => prev.map(incident => 
        incident.id === id ? { ...incident, status: 'Retracted', retracted: true } : incident
      ));
    } catch (err) {
      console.error('Error retracting incident:', err);
    }
  };

  const deleteIncident = handleRetract;

  const handleVerifyResolution = async (id: string, isAgree: boolean, rejectionReason?: string, rejectionMedia?: string[], voterId?: string) => {
    const userId = voterId || currentUserId;
    const incident = incidents.find(i => i.id === id);
    if (!incident) return;

    // Prevent multiple votes for neighbors (Reporter is handled separately as they set terminal status)
    if (incident.reportedBy !== userId && incident.verifiedBy?.includes(userId)) {
      if (!voterId) alert("You have already provided feedback for this resolution.");
      return;
    }

    const isReporter = incident.reportedBy === userId;
    const updateData: any = {};

    // AI Check for sound reasoning if rejecting
    if (!isAgree && rejectionReason) {
      try {
        const response = await fetch('/api/gemini/analyze-rejection', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: incident.title,
            originalImages: incident.resolutionImages,
            rejectionReason,
            rejectionMedia
          })
        });
        const result = await response.json();
        
        if (!result.isSound) {
          alert(`AI Audit Check: Your disagreement reasoning was analyzed but did not meet the criteria for a valid re-evaluation. Reasoning: ${result.reason}`);
          return;
        } else {
          console.log(`AI Audit: Rejection sound! ${result.reason}`);
          // Set target status based on severity as requested
          if (incident.severity === 'high' || incident.severity === 'critical') {
            updateData.status = 'Pending'; // Directly to govt
          } else {
            updateData.status = 'Awaiting Verification'; // To community
          }
        }
      } catch (e) {
        console.error("AI Rejection Analysis failed", e);
      }
    }

    try {
      const docRef = doc(db, 'reports', id);

      if (isReporter) {
        updateData.reporterVerificationStatus = isAgree ? 'Verified' : 'Disagreed';
        if (isAgree) {
          updateData.status = 'Closed';
          // Award points when closed
          const officerId = incident.assignedEmployeeId || incident.assignedToId;
          if (officerId && incident.status !== 'Closed') {
            const officerRef = doc(db, 'employees', officerId);
            const officerSnap = await getDoc(officerRef);
            if (officerSnap.exists()) {
              const currentPoints = officerSnap.data().reputationPoints || 0;
              const pointsToAward = incident.pointsAwarded || 10;
              await updateDoc(officerRef, { reputationPoints: currentPoints + pointsToAward });
            }
          }
        } else {
          // Status might have been set by AI check above, but if not:
          if (!updateData.status) {
            updateData.status = (incident.severity === 'high' || incident.severity === 'critical') ? 'Pending' : 'Awaiting Verification';
          }
          updateData.reEvaluated = true;
          // Log the rejection reason for govt audit
          updateData.rejectionAuditTrail = [
            ...(incident.rejectionAuditTrail || []),
            { reason: rejectionReason, timestamp: new Date().toISOString(), mediaCount: rejectionMedia?.length || 0 }
          ];
        }
      } else {
        const currentCount = incident.neighborVerificationCount || 0;
        const newCount = isAgree ? currentCount + 1 : currentCount - 1;
        updateData.neighborVerificationCount = newCount;
        updateData.verifiedBy = arrayUnion(userId);
        updateData[`resolutionVotes.${userId}`] = isAgree;

        if (newCount >= 10) {
          updateData.status = 'Closed';
          // Award points when closed via consensus
          const officerId = incident.assignedEmployeeId || incident.assignedToId;
          if (officerId && incident.status !== 'Closed') {
            const officerRef = doc(db, 'employees', officerId);
            const officerSnap = await getDoc(officerRef);
            if (officerSnap.exists()) {
              const currentPoints = officerSnap.data().reputationPoints || 0;
              const pointsToAward = incident.pointsAwarded || 10;
              await updateDoc(officerRef, { reputationPoints: currentPoints + pointsToAward });
            }
          }
        } else if (newCount <= -10) {
          // Resolution consensus failed: It's a false fix report?
          // Or just not fixed. If community disagrees strongly with "Resolved" status:
          if (!updateData.status) {
            updateData.status = (incident.severity === 'high' || incident.severity === 'critical') ? 'Pending' : 'Awaiting Verification';
          }
          updateData.reEvaluated = true;
          updateData.neighborVerificationCount = 0; // Reset for next time if re-resolved
          updateData.verifiedBy = []; // Allow re-verification
          updateData.resolutionVotes = {}; // Clear votes for new round
          
          if (rejectionReason) {
             updateData.rejectionAuditTrail = [
              ...(incident.rejectionAuditTrail || []),
              { reason: rejectionReason, timestamp: new Date().toISOString(), mediaCount: rejectionMedia?.length || 0, type: 'community' }
            ];
          }

          // Penalty for the person who marked it Resolved incorrectly
          // (Wait, we don't know who that is easily here without more schema, 
          // but if it's the current user, they'd lose points. 
          // Usually it's the government employee or community hero who resolves.)
          
          // Penalty for supporters of the failed resolution
          if (incident.resolutionVotes && incident.resolutionVotes[currentUserId] === true) {
            setUserCredits(prev => prev - 10);
          }
        }
      }

      await updateDoc(docRef, updateData);
      if (!voterId) {
        setUserCredits(prev => prev + 10); // Reward for voting on resolutions (+10)
      }
      setIncidents(prev => prev.map(i => {
        if (i.id === id) {
          // Manually update verifiedBy for local state if it's not the reporter
          const updatedVerifiedBy = (i.reportedBy !== userId && !i.verifiedBy?.includes(userId)) 
            ? [...(i.verifiedBy || []), userId] 
            : i.verifiedBy;
          
          return { 
            ...i, 
            ...updateData, 
            verifiedBy: updatedVerifiedBy,
            resolutionVotes: { ...(i.resolutionVotes || {}), [userId]: isAgree }
          };
        }
        return i;
      }));
    } catch (err) {
      console.error('Error verifying resolution:', err);
    }
  };

  const handleSimulateBatch = async (id: string, type: 'agree' | 'disagree', count: number) => {
    const incident = incidents.find(i => i.id === id);
    if (!incident) return;

    for (let i = 0; i < count; i++) {
      // Use unique IDs for simulation to satisfy "once per user" constraint
      const simId = `sim-user-${Math.floor(Math.random() * 1000000)}-${i}`;
      if (incident.status === 'Resolved') {
        await handleVerifyResolution(id, type === 'agree', undefined, undefined, simId);
      } else {
        await verifyIncident(id, type === 'agree', simId);
      }
    }
  };

  const handleMapClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 500);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 350);
    setShowCoordinatesOnMap({ x, y });

    let targetWard = 'Ward A: Westside Bay';
    if (x > 250 && y < 180) {
      targetWard = 'Ward C: Downtown Core';
    } else if (x > 250 && y >= 180) {
      targetWard = 'Ward D: Eastern Industrial';
    } else if (x <= 250 && y < 140) {
      targetWard = 'Ward B: Green Meadows';
    }
    
    setReportWard(targetWard);
    setModalOpen(true);
  };

  const baseIncidents = incidents.filter(incident => {
    if (incident.retracted) return false;
    const isDummyId = (id: string) => {
      const dummyPatterns = ['INC-2026-E-DUMMY', 'INC-2026-FINAL-VERIFY', 'INC-2026-COMMUNITY-TRUST', 'INC-2026-I', 'INC-H2O', 'INC-2026-R', 'INC-2026-TREE'];
      return dummyPatterns.some(p => id.startsWith(p));
    };
    return !isDummyId(incident.id);
  });

  const filteredIncidents = baseIncidents.filter(incident => {
    if (activeLayer !== 'All') {
      const q = activeLayer.toLowerCase();
      if (q === 'water') {
        const isWater = 
          incident.category === 'Infrastructure' ||
          incident.title.toLowerCase().includes('water') ||
          incident.title.toLowerCase().includes('leak') ||
          incident.title.toLowerCase().includes('pump') ||
          incident.description.toLowerCase().includes('water') ||
          incident.description.toLowerCase().includes('leak');
        if (!isWater) return false;
      } else if (q === 'roads') {
        const isRoads = 
          incident.title.toLowerCase().includes('road') ||
          incident.title.toLowerCase().includes('pothole') ||
          incident.title.toLowerCase().includes('signal') ||
          incident.title.toLowerCase().includes('traffic') ||
          incident.title.toLowerCase().includes('barrier') ||
          incident.description.toLowerCase().includes('road') ||
          incident.description.toLowerCase().includes('pothole');
        if (!isRoads) return false;
      } else if (q === 'safety') {
        const isSafety = 
          incident.title.toLowerCase().includes('safety') ||
          incident.title.toLowerCase().includes('animal') ||
          incident.title.toLowerCase().includes('swan') ||
          incident.title.toLowerCase().includes('rescue') ||
          incident.title.toLowerCase().includes('hazard') ||
          incident.description.toLowerCase().includes('safety') ||
          incident.description.toLowerCase().includes('animal') ||
          incident.description.toLowerCase().includes('stray');
        if (!isSafety) return false;
      } else if (q === 'waste') {
        const isWaste = 
          incident.title.toLowerCase().includes('waste') ||
          incident.title.toLowerCase().includes('bin') ||
          incident.title.toLowerCase().includes('trash') ||
          incident.title.toLowerCase().includes('rubbish') ||
          incident.description.toLowerCase().includes('waste') ||
          incident.description.toLowerCase().includes('rubbish');
        if (!isWaste) return false;
      } else {
        if (incident.category !== activeLayer) return false;
      }
    }
    
    if (mapSearch.trim() !== '') {
      const q = mapSearch.toLowerCase();
      return (
        incident.title.toLowerCase().includes(q) ||
        incident.description.toLowerCase().includes(q) ||
        incident.ward.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const portalSwitcher = (
    <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-2 pointer-events-none">
      <div className="pointer-events-auto flex gap-2 bg-white/80 backdrop-blur-md p-2 rounded-2xl shadow-2xl border border-white/20">
        <button 
          onClick={() => setPortalMode('citizen')}
          className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${portalMode === 'citizen' ? 'bg-indigo-600 text-white shadow-indigo-200 shadow-lg scale-105' : 'text-slate-400 hover:bg-slate-100'}`}
        >
          Citizen
        </button>
        <button 
          onClick={() => setPortalMode('government')}
          className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${portalMode === 'government' ? 'bg-indigo-600 text-white shadow-indigo-200 shadow-lg scale-105' : 'text-slate-400 hover:bg-slate-100'}`}
        >
          Government
        </button>
      </div>
    </div>
  );

  if (portalMode === 'government') {
    return (
      <div className="min-h-screen bg-slate-50 font-sans">
        {portalSwitcher}
        <GovernmentPortal onOpenSimulator={() => {
          setPortalMode('citizen');
          setShowAndroidSimulator(true);
        }} />
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <>
        {portalSwitcher}
        <Login onLogin={() => setIsLoggedIn(true)} initialPassword={currentPassword} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-105 selection:bg-indigo-100 antialiased text-[#0f172a]" id="viewport-root">
      {portalSwitcher}
      <ChangePasswordModal 
        isOpen={showChangePassModal} 
        onClose={() => setShowChangePassModal(false)} 
        onSave={(newPass) => setCurrentPassword(newPass)} 
        currentPassword={currentPassword}
      />
      
      {/* Plus Jakarta Sans Styling Override Injection */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap');
        
        .custom-font-sans {
          font-family: 'Plus Jakarta Sans', sans-serif !important;
        }
        .custom-font-mono {
          font-family: 'JetBrains Mono', monospace !important;
        }
        .scrollbar-none::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-none {
          -ms-overflow-style: none; /* IE and Edge */
          scrollbar-width: none; /* Firefox */
        }
      `}</style>



      {/* ------------------------------------------------------------- */}
      {/* 1. DESKTOP VIEWPORT LAYOUT FRAMEWORK (DISABLED) */}
      {/* ------------------------------------------------------------- */}
      {false && (
        <div className="hidden md:flex min-h-screen font-sans bg-slate-50 relative custom-font-sans overflow-hidden" id="desktop-viewport-wrapper">
        
        {/* Sleek Sidebar navigation left panel */}
        <aside className="w-64 bg-slate-900 border-r border-slate-800 text-white flex flex-col justify-between shrink-0 select-none" id="desktop-sidebar">
          
          <div className="p-6 space-y-8">
            {/* Branding */}
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-indigo-600 rounded-xl relative">
                <Shield className="w-5 h-5 text-white" />
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-450 bg-emerald-500 border-2 border-slate-900 animate-pulse" />
              </div>
              <div>
                <h1 className="text-sm font-extrabold tracking-tight">CivicPulse</h1>
                <p className="text-[9px] text-slate-400 font-mono tracking-wider">WARD DISTRICT HQ</p>
              </div>
            </div>

            {/* Navigation Lists */}
            <nav className="space-y-1">
              
              <button
                onClick={() => setActiveTab('home')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'home' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Home className="w-4 h-4" />
                <span>{t("HOME")}</span>
              </button>

              <button
                onClick={() => setActiveTab('map')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'map' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Compass className="w-4 h-4" />
                <span>{t("Live Neighborhood Map")}</span>
              </button>

              <button
                onClick={() => setActiveTab('drives')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'drives' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>{t("Welfare Campaigns")}</span>
              </button>

              <button
                onClick={() => setActiveTab('hierarchy')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'hierarchy' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
                id="sidebar-hierarchy-tab-btn"
              >
                <Shield className="w-4 h-4" />
                <span>{t("Governance Directory")}</span>
              </button>

              <button
                onClick={() => setActiveTab('my_reports')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'my_reports' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <ClipboardList className="w-4 h-4" />
                <span>{t("Track My Reports")}</span>
              </button>

              <button
                onClick={() => setActiveTab('settings')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'settings' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Settings className="w-4 h-4" />
                <span>{t("System Callibrators")}</span>
              </button>
            </nav>
          </div>

          {/* Sidebar Footer telemetry stats summary */}
          <div className="p-6 border-t border-slate-800 space-y-4">
            <div className="space-y-2">
              <span className="block text-[9px] font-mono font-bold text-slate-550 uppercase tracking-widest pl-1">{t("Node Telemetry")}</span>
              
              <div className="flex justify-between items-center text-[10px] text-slate-400">
                <span>{t("SYSTEM STATUS:")}</span>
                <span className="text-emerald-400 font-bold font-mono">ONLINE</span>
              </div>
              <div className="flex justify-between items-center text-[10px] text-slate-400">
                <span>{t("WATER LEVEL:")}</span>
                <span className="font-bold font-mono text-blue-400">{waterTankLevel}%</span>
              </div>
            </div>

            <div className="pt-2 text-[9px] font-mono text-slate-500 border-t border-slate-800/50">
              {t("Authorized personnel only")}
            </div>
          </div>

        </aside>

        {/* Desktop Main Workspace Panels */}
        <main className="flex-grow flex flex-col min-h-screen overflow-y-auto bg-slate-50">
          
          {/* Top header navigation breadcrumb */}
          <header className="bg-white border-b border-slate-150 px-8 py-4.5 flex items-center justify-between shrink-0 select-none" id="desktop-topheader">
            <div className="flex items-center gap-4">
              {activeTab !== 'home' && (
                <button
                  onClick={() => setActiveTab('home')}
                  className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-full transition-all active:scale-95"
                >
                  <ChevronRight className="w-4 h-4 rotate-180" />
                </button>
              )}
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-bold">{t("Secure Command Feed")}</span>
                <h1 className="text-lg font-extrabold tracking-tight text-slate-900 capitalize">
                  {activeTab === 'home' 
                    ? t('Neighborhood Service Hub') 
                    : activeTab === 'map' 
                    ? t('Interactive Community Grid') 
                    : activeTab === 'drives' 
                    ? t('Grassroots Welfare Initiatives') 
                    : activeTab === 'water' 
                    ? t('Water & Sanitation Portals Hub') 
                    : activeTab === 'parks'
                    ? t('Parks & Playgrounds Hub')
                    : activeTab === 'roads'
                    ? t('Roads & Potholes Hub')
                    : activeTab === 'waste'
                    ? t('Waste Management Hub')
                    : activeTab === 'ecology'
                    ? t('Greenery & Ecology Hub')
                    : activeTab === 'safety'
                    ? t('Public Safety Hub')
                    : activeTab === 'animals'
                    ? t('Animal Safety Hub')
                    : activeTab === 'hierarchy' 
                    ? t('Governance & accountability Directory') 
                    : t('Action Command Center')}
                </h1>
              </div>
            </div>

            {/* Right details clock & report instant prompt */}
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setActiveTab('rewards')}
                className="bg-amber-50 border border-amber-200 py-1.5 px-4 rounded-xl flex items-center gap-2 font-mono text-xs text-amber-700 font-black cursor-pointer hover:bg-amber-100 transition-all active:scale-95 shadow-sm group"
              >
                <Zap className="w-3.5 h-3.5 fill-amber-500 group-hover:scale-110 transition-transform" />
                <span>{userCredits} <span className="text-[10px] opacity-70">{t("CREDITS")}</span></span>
              </button>

              <div className="bg-slate-50 border border-slate-200 py-1.5 px-3 rounded-xl flex items-center gap-2 font-mono text-xs text-slate-500 font-bold">
                <Clock className="w-3.5 h-3.5 text-indigo-600" />
                <span>{currentDate} • {currentTime}</span>
              </div>



              <button
                onClick={() => setShowAndroidSimulator(true)}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-2.5 px-4 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer active:scale-95 shadow-sm uppercase shrink-0"
              >
                <Smartphone className="w-4 h-4 text-emerald-400 animate-pulse" /> {t("Simulate Android")}
              </button>

              <button
                onClick={() => { setActiveTab('report'); }}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2.5 px-4 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer active:scale-95 shadow-sm shadow-indigo-100 uppercase"
              >
                <Plus className="w-4 h-4" /> {t("REPORT AN ISSUE")}
              </button>
            </div>
          </header>

          {/* Desktop Content Panels conditional rendering */}
          <div className="flex-grow p-8 overflow-y-auto scrollbar-none" id="desktop-main-scrollable" onScroll={(e) => { if (activeTab === 'home') scrollPositionsRef.current['home_desktop'] = e.currentTarget.scrollTop; }}>
            
            {/* SOS Emergency Banner Strip */}
            {criticalEmergency && (
              <div className="mb-6 bg-red-600 text-white font-bold p-4 rounded-2xl flex items-center justify-between shadow-md" id="desktop-emergency-strip">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping shrink-0" />
                  <AlertTriangle className="w-5 h-5" />
                  <div>
                    <h3 className="text-xs uppercase font-extrabold">Active System Outage Broadcast Alert</h3>
                    <p className="text-[10px] font-medium text-red-100">Disaster management units deployed successfully. Coordinates aligned via LIDAR signals.</p>
                  </div>
                </div>
                <button 
                  onClick={() => setCriticalEmergency(false)}
                  className="bg-white/20 hover:bg-white/30 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg uppercase cursor-pointer"
                >
                  Silence Alert
                </button>
              </div>
            )}

            {/* TAB 1: Dashboard Home Panel */}
            {activeTab === 'home' && (
              <div className="space-y-6" id="desktop-home-pane">
                
                {/* 2-Column Split Workspace (Map Left 66%, Actions Right 33%) */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Left Column (66% Width): Big Map */}
                  <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white border border-slate-205 p-3.5 rounded-[32px] shadow-xs">
                      <IncidentMap
                        activeLayer={activeLayer}
                        setActiveLayer={setActiveLayer}
                        mapSearch={mapSearch}
                        setMapSearch={setMapSearch}
                        mapScale={mapScale}
                        setMapScale={setMapScale}
                        showCoordinatesOnMap={showCoordinatesOnMap}
                        setShowCoordinatesOnMap={setShowCoordinatesOnMap}
                        highlightedWard={highlightedWard}
                        setHighlightedWard={setHighlightedWard}
                        filteredIncidents={filteredIncidents}
                        selectedIncident={selectedIncident}
                        setSelectedIncident={setSelectedIncident}
                        handleMapClick={() => {}}
                        resolveIncident={resolveIncident}
                        deleteIncident={deleteIncident}
                        waterTankLevel={waterTankLevel}
                        drives={drives}
                        setDrives={setDrives}
                        currentUserId={currentUserId}
                        locationInfo={locationInfo}
                      />
                    </div>
                  </div>

                  {/* Right Column (33% Width): Actions, Categories, Feed */}
                  <div className="space-y-6">
                    
                    {/* Action Card: Metrics */}
                    <div className="grid grid-cols-2 gap-4">
                      {/* Safety Card */}
                      <button 
                        onClick={() => {
                          setActiveTab('safety_details');
                          if (showAndroidSimulator) {
                            setSimulatedTab('safety_details');
                          }
                        }}
                        className="bg-white border border-slate-200 p-5 rounded-2xl flex flex-col justify-between hover:border-indigo-200 transition-all cursor-pointer w-full text-left"
                      >
                        <div>
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">Safety Index</span>
                          <div className="text-3xl font-extrabold text-slate-900 mt-1 leading-none">{safetyIndex}<span className="text-sm font-normal text-slate-400">/100</span></div>
                        </div>
                        <div className="mt-4">
                          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-500" style={{ width: `${safetyIndex}%` }} />
                          </div>
                        </div>
                      </button>

                      {/* Response Card */}
                      <div className="bg-white border border-slate-200 p-5 rounded-2xl flex flex-col justify-between">
                        <div>
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">Response Time</span>
                          <div className="text-3xl font-extrabold text-slate-900 mt-1 leading-none">{avgResponseTime}<span className="text-xs font-normal text-slate-450"> min</span></div>
                        </div>
                        <p className="text-[9px] text-[#64748b] mt-4 font-mono">Auto-Calculated Dispatch</p>
                      </div>
                    </div>

                    {/* REQUIREMENT: Category Selection directly below Response and Safety Cards */}
                    <div className="bg-white border border-slate-200 p-4 rounded-2xl space-y-3" id="desktop-categories-dock">
                      <span className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest pl-1">{t("Explore Civic Services")}</span>
                      <p className="text-[10px] text-slate-450 leading-none pl-1">Explore services and report neighborhood issues by category</p>
                      
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        {CIVIC_CATEGORIES.map((cat) => (
                          <button
                            key={cat.name}
                            onClick={() => {
                              switch (cat.name) {
                                case 'Water, Drainage & Health': setActiveTab('water'); break;
                                case 'Parks & Playgrounds': setActiveTab('parks'); break;
                                case 'Roads & Potholes': setActiveTab('roads'); break;
                                case 'Streetlights & Grid': setActiveTab('lights'); break;
                                case 'Waste Management': setActiveTab('waste'); break;
                                case 'Greenery & Ecology': setActiveTab('ecology'); break;
                                case 'Public Safety': setActiveTab('safety'); break;
                                case 'Women\'s Safety': setActiveTab('womens_safety'); break;
                                case 'Animal Safety': setActiveTab('animals'); break;
                                case 'Public Infrastructure': setActiveTab('infrastructure'); break;
                                case 'Agriculture & Rural': setActiveTab('agriculture'); break;
                              }
                            }}
                            className="flex items-center gap-2 p-2 rounded-xl border border-slate-100 bg-slate-50 hover:bg-white text-left cursor-pointer active:scale-95 transition-all text-xs"
                          >
                            <span className="text-base shrink-0">{cat.emoji}</span>
                            <span className="font-bold text-slate-700 leading-tight whitespace-normal break-words flex-1">{t(cat.name)}</span>
                          </button>
                        ))}
                      </div>
                    </div>



{/* Feed intentionally cleared per user request to remove all existing logs */}
                    {/* Live Dispatch Feed */}
                    {false && (
                    <div className="bg-white border border-slate-200 p-5 rounded-[24px] space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider font-mono">Recent Citizen Reports</h4>
                        <span className="text-[9px] font-mono bg-indigo-50 text-indigo-700 font-bold px-1.5 py-0.5 rounded">
                          {filteredIncidents.length} Records
                        </span>
                      </div>

                      <div className="space-y-3 max-h-[300px] overflow-y-auto scrollbar-none">
                        {filteredIncidents.length > 0 ? filteredIncidents.slice(0, 4).map((inc) => (
                          <div 
                            key={inc.id}
                            className="p-3 bg-slate-50 hover:bg-slate-100/80 border border-slate-200/60 rounded-xl flex items-start justify-between gap-2.5 transition-colors cursor-pointer"
                            onClick={() => {
                              setSelectedIncident(inc);
                            }}
                          >
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-[9px] font-mono font-extrabold text-slate-400">{inc.id}</span>
                                <span className={`text-[8px] font-mono px-1 rounded uppercase font-bold ${
                                  inc.severity === 'high' || inc.severity === 'critical' ? 'bg-rose-50 text-rose-700' : 'bg-slate-100 text-slate-750'
                                }`}>
                                  {inc.severity}
                                </span>
                              </div>
                              <h5 className="text-xs font-bold text-slate-900 mt-1">{inc.title}</h5>
                              <p className="text-[10px] text-slate-550 line-clamp-1 mt-0.5">{inc.description}</p>
                            </div>
                            <span className="text-[9px] font-mono text-slate-400 shrink-0">{inc.timestamp}</span>
                          </div>
                        )) : (
                          <div className="py-8 text-center">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest italic">No active reports in queue</p>
                          </div>
                        )}
                      </div>
                    </div>
                    )}

                  </div>

                </div>

              </div>
            )}

            {/* TAB 2: Maps Panel standalone */}
            {activeTab === 'map' && (
              <div className="max-w-4xl mx-auto" id="desktop-map-standalone">
                <IncidentMap
                  activeLayer={activeLayer}
                  setActiveLayer={setActiveLayer}
                  mapSearch={mapSearch}
                  setMapSearch={setMapSearch}
                  mapScale={mapScale}
                  setMapScale={setMapScale}
                  showCoordinatesOnMap={showCoordinatesOnMap}
                  setShowCoordinatesOnMap={setShowCoordinatesOnMap}
                  highlightedWard={highlightedWard}
                  setHighlightedWard={setHighlightedWard}
                  filteredIncidents={filteredIncidents}
                  selectedIncident={selectedIncident}
                  setSelectedIncident={setSelectedIncident}
                  handleMapClick={() => {}}
                  resolveIncident={resolveIncident}
                  deleteIncident={deleteIncident}
                  waterTankLevel={waterTankLevel}
                  drives={drives}
                  setDrives={setDrives}
                  currentUserId={currentUserId}
                  locationInfo={locationInfo}
                />
              </div>
            )}

            {/* TAB 3: Welfare initiatives catalog */}
            {activeTab === 'drives' && (
              <div className="max-w-3xl mx-auto" id="desktop-welfare-standalone">
                <WelfareDrives
                  drives={drives}
                  setDrives={setDrives}
                  setDriveModalOpen={setDriveModalOpen}
                  onDeleteDrive={handleDeleteDrive}
                  currentUserOrganizer={driveOrganizer}
                />
              </div>
            )}

            {/* TAB 4: Callibrators settings standalone */}
            {activeTab === 'settings' && (
              <div className="max-w-2xl mx-auto" id="desktop-settings-standalone">
                <DeviceSettings
                  setIncidents={setIncidents}
                  setSelectedIncident={setSelectedIncident}
                  setWaterTankLevel={setWaterTankLevel}
                  waterTankLevel={waterTankLevel}
                  setCriticalEmergency={setCriticalEmergency}
                  setActiveLayer={setActiveLayer}
                  setMapSearch={setMapSearch}
                  avgResponseTime={avgResponseTime}
                  setAvgResponseTime={setAvgResponseTime}
                  onLogout={() => setIsLoggedIn(false)}
                  onChangePassword={() => setShowChangePassModal(true)}
                />
              </div>
            )}

            {/* TAB 5: Departmental Accountability Hierarchy standalone */}
            {activeTab === 'hierarchy' && (
              <div className="max-w-3xl mx-auto animate-fadeIn" id="desktop-hierarchy-standalone">
                <AccountabilityHierarchy highlightedId="marcus-vance" />
              </div>
            )}

            {/* TAB 8: Parks & Playgrounds Hub */}
            {activeTab === 'parks' && (
              <div className="max-w-5xl mx-auto animate-fadeIn" id="desktop-parks-standalone">
                <ParksPlaygroundsHub t={t} incidents={baseIncidents} locationInfo={locationInfo} />
              </div>
            )}
            
            {/* New Tabs */}
            {activeTab === 'roads' && <div className="max-w-5xl mx-auto"><RoadsPotholesHub t={t} incidents={baseIncidents} locationInfo={locationInfo} /></div>}
            {activeTab === 'lights' && <div className="max-w-5xl mx-auto"><StreetlightsGridHub t={t} currentUser={currentUser} /></div>}
            {activeTab === 'waste' && <div className="max-w-5xl mx-auto"><WasteManagementHub onOrganizeDrive={() => setActiveTab('cleanup')} incidents={incidents} onUpdateIncident={handleUpdateIncident} t={t} /></div>}
            {activeTab === 'ecology' && <div className="max-w-5xl mx-auto"><GreeneryEcologyHub onOrganizeDrive={() => { setActiveTab('plantation'); setDriveCategory('Tree Plantation'); }} t={t} /></div>}
            {activeTab === 'safety' && <div className="max-w-5xl mx-auto"><PublicSafetyHub t={t} locationInfo={locationInfo} /></div>}
            {activeTab === 'womens_safety' && <div className="max-w-5xl mx-auto"><WomensSafetyHub t={t} /></div>}
            {activeTab === 'animals' && <div className="max-w-5xl mx-auto"><AnimalSafetyHub onReportDistress={handleAnimalReportDistress} t={t} /></div>}
            {activeTab === 'infrastructure' && <div className="max-w-5xl mx-auto"><PublicInfrastructureHub onRaiseIncident={handleRaiseInfrastructureIncident} t={t} locationInfo={locationInfo} /></div>}
            {activeTab === 'agriculture' && <div className="max-w-5xl mx-auto"><AgricultureRuralHub t={t} currentUser={currentUser} /></div>}

            {activeTab === 'community_verification' && (
              <div className="max-w-2xl mx-auto">
                <VerificationHub
                  initialTab="community"
                  onTabSwitch={(tab) => {
                    if (tab === 'my_reports') setActiveTab('my_reports');
                  }}
                  incidents={incidents}
                  currentUserId={currentUserId}
                  verifyIncident={verifyIncident}
                  handleVerifyResolution={handleVerifyResolution}
                  setSelectedImage={setSelectedImage}
                  onViewOnMap={(incident) => {
                    setSelectedIncident(incident);
                    setActiveTab('map');
                  }}
                  onDeleteIncident={deleteIncident}
                  onRetract={handleRetract}
                  onSimulateBatch={handleSimulateBatch}
                  userCredits={userCredits}
                  setUserCredits={setUserCredits}
                  myReportedIds={myReportedIds}
                  setMyReportedIds={setMyReportedIds}
                  t={t}
                />
              </div>
            )}

            {activeTab === 'my_reports' && (
              <div className="max-w-2xl mx-auto animate-fadeIn" id="desktop-my-reports-standalone">
                <MyReportsHub
                  incidents={incidents}
                  onViewOnMap={(incident) => {
                    setSelectedIncident(incident);
                    setActiveTab('map');
                  }}
                  onDeleteIncident={deleteIncident}
                  onRetract={handleRetract}
                  onVerifyResolution={handleVerifyResolution}
                  onSimulateBatch={handleSimulateBatch}
                  userCredits={userCredits}
                  setUserCredits={setUserCredits}
                  myReportedIds={myReportedIds}
                  setMyReportedIds={setMyReportedIds}
                  setSelectedImage={setSelectedImage}
                  currentUserId={currentUserId}
                  t={t}
                />
              </div>
            )}

            {/* TAB 6: Water & Sanitation Portal standalone */}
            {activeTab === 'water' && (
              <div className="max-w-5xl mx-auto animate-fadeIn" id="desktop-water-standalone">
                <WaterSanitationPortal
                  incidents={incidents}
                  setIncidents={setIncidents}
                  waterTankLevel={waterTankLevel}
                  setWaterTankLevel={setWaterTankLevel}
                  waterReleaseDate={waterReleaseDate}
                  setWaterReleaseDate={setWaterReleaseDate}
                  waterDelayReason={waterDelayReason}
                  setWaterDelayReason={setWaterDelayReason}
                  isWaterDelayed={isWaterDelayed}
                  setIsWaterDelayed={setIsWaterDelayed}
                  drives={drives}
                  setDrives={setDrives}
                  waterSchedules={waterSchedules}
                  t={t}
                />
              </div>
            )}

          </div>

        </main>

      </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 2. IMMERSIVE NATIVE MOBILE APPS VIEWPORT */}
      {/* ------------------------------------------------------------- */}
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-0 md:p-4" id="mobile-viewport-root-backdrop">
        
        <div className="w-full max-w-md min-h-screen md:min-h-[820px] md:max-h-[880px] md:rounded-[40px] md:shadow-2xl bg-slate-50 flex flex-col relative text-[#0f172a] custom-font-sans overflow-x-hidden md:border-[10px] md:border-slate-900 pb-[max(5.5rem,env(safe-area-inset-bottom))]" id="mobile-viewport-wrapper">

        {/* Image Lightbox Overlay (Confined to Mobile Viewport) */}
        <AnimatePresence>
          {selectedImage && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedImage(null)}
              className="absolute inset-0 z-[100] bg-slate-900/95 backdrop-blur-md flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="relative w-full h-full flex items-center justify-center p-4"
                onClick={(e) => e.stopPropagation()}
              >
                <img 
                  src={selectedImage} 
                  alt="Enlarged" 
                  className="max-w-full max-h-full object-contain rounded-xl shadow-2xl" 
                />
                <button 
                  onClick={() => setSelectedImage(null)}
                  className="absolute top-4 right-4 bg-white/20 backdrop-blur-md text-white border border-white/30 rounded-full p-2 shadow-xl hover:bg-white/30 transition-all active:scale-95 z-[101]"
                >
                  <X className="w-5 h-5" />
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        
        {/* Top minimalist header panel - Fixed/Locked in place */}
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between select-none z-30 shrink-0 sticky top-0" id="mobile-topheader-bar">
          <div className="flex items-center gap-3">
            {!['home', 'map', 'hierarchy', 'drives', 'settings', 'plantation'].includes(activeTab) && (
              <button
                onClick={() => {
                  if (activeTab === 'cleanup') {
                    setActiveTab('waste');
                  } else if (activeTab === 'safety_details') {
                    setActiveTab('safety');
                  } else {
                    setActiveTab('home');
                  }
                }}
                className="p-1.5 rounded-full bg-slate-50 border border-slate-150 text-slate-700 hover:text-indigo-600 hover:bg-slate-100 transition-all cursor-pointer active:scale-90 flex items-center justify-center shrink-0"
                id="mobile-header-back-btn"
                title="Back"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div className="flex flex-col">
              <h1 className="text-base font-extrabold tracking-tight text-slate-900 leading-tight">
                {activeTab === 'home' ? 'CivicPulse' :
                 activeTab === 'map' ? t('Interactive Map') :
                 activeTab === 'hierarchy' ? t('Official Directory') :
                 activeTab === 'drives' ? t('Welfare Drives') :
                 activeTab === 'settings' ? t('System Settings') :
                 activeTab === 'water' ? t('Water, Drainage & Health') :
                 activeTab === 'parks' ? t('Parks & Playgrounds') :
                 activeTab === 'roads' ? t('Roads & Potholes') :
                 activeTab === 'lights' ? t('Streetlights & Grid') :
                 activeTab === 'waste' ? t('Waste Management') :
                 activeTab === 'ecology' ? t('Greenery & Ecology') :
                 activeTab === 'safety' ? t('Public Safety') :
                 activeTab === 'cleanup' ? t('Clean-up Drive') :
                 activeTab === 'community_hero' ? t('Community Hero') :
                 activeTab === 'community_verification' ? t('Verification Hub') :
                 activeTab === 'rewards' ? t('Community Rewards') :
                 activeTab === 'my_reports' ? t('Track My Reports') :
                 activeTab === 'womens_safety' ? t("Women's Safety") :
                 activeTab === 'animals' ? t('Animal Safety') :
                 activeTab === 'agriculture' ? t('Agriculture & Rural') :
                 activeTab === 'infrastructure' ? t('Public Infrastructure') : 'CivicPulse'}
              </h1>
              <p className="text-[9px] text-slate-400 font-mono tracking-wider uppercase font-bold">
                {activeTab === 'home' ? t('MUNICIPAL HUB') :
                 activeTab === 'map' ? t('WARD GEOSPATIAL') :
                 activeTab === 'hierarchy' ? t('OFFICIAL ACCOUNTABILITY') :
                 activeTab === 'drives' ? t('COMMUNITY PROGRAMS') :
                 activeTab === 'settings' ? t('CONFIGURATION') :
                 activeTab === 'community_hero' ? t('ELITE CONTRIBUTORS') :
                 activeTab === 'community_verification' ? t('COMMUNITY TRUST') :
                 activeTab === 'rewards' ? t('LEGACY & REWARDS') :
                 activeTab === 'my_reports' ? t('WARD CITIZEN TIMELINE') :
                 t('UTILITY & SERVICES')}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">


            {currentUser && (
              <div className="flex items-center gap-1.5 bg-indigo-50 border border-indigo-100 pl-2.5 pr-2 py-1 rounded-full shadow-2xs">
                <span className="text-[9px] font-black text-indigo-700 tracking-tight">{currentUser.name}</span>
                <button
                  onClick={() => {
                    logoutUser();
                    setIsLoggedIn(false);
                  }}
                  className="p-1 rounded-full text-indigo-400 hover:text-indigo-600 hover:bg-indigo-100/50 transition-colors cursor-pointer flex items-center justify-center"
                  title="Logout"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <div className="flex items-center gap-2 bg-slate-50 border border-slate-150 px-3 py-1.5 rounded-full shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse shrink-0" />
              <span className="text-[10px] font-mono font-bold tracking-wide text-slate-600 uppercase">Ward 45</span>
            </div>
          </div>
        </header>

        {/* SOS Crisis alert block */}
        <AnimatePresence>
          {criticalEmergency && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-red-650 bg-red-600 text-white font-bold p-3 text-[11px] flex items-center justify-between shadow-inner tracking-wide z-35 animate-pulse border-b border-red-700"
            >
              <div className="flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-white shrink-0 animate-bounce" />
                <span>CRITICAL SYSTEM ALERT DEPLOYED IN SECURE REGION</span>
              </div>
              <button 
                onClick={() => setCriticalEmergency(false)}
                className="text-white hover:text-red-100 uppercase underline text-[9px] font-bold p-1 cursor-pointer"
              >
                Clear
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dynamic single column scrollable content stream */}
        <div className="flex-grow overflow-y-auto pb-6 scrollbar-none px-0" id="mobile-scrollable-zone" onScroll={(e) => { if (activeTab === 'home') scrollPositionsRef.current['home_mobile'] = e.currentTarget.scrollTop; }}>
          
          {/* TAB: Safety Details view */}
          {activeTab === 'safety_details' && (
            <div className="px-6 py-4 space-y-6 animate-fadeIn">
              <WardIndexHub setActiveTab={setActiveTab} />
            </div>
          )}

          {/* TAB: Rewards view */}
          {activeTab === 'rewards' && (
            <RewardsView userCredits={userCredits} />
          )}

          {/* TAB: Community Hero view */}
          {activeTab === 'community_hero' && (
            <CommunityHeroView onNavigateToReport={() => setActiveTab('report')} />
          )}

          {/* TAB: Community Verification Hub */}
          {activeTab === 'community_verification' && (
            <VerificationHub
              initialTab="community"
              onTabSwitch={(tab) => {
                if (tab === 'my_reports') setActiveTab('my_reports');
              }}
              incidents={incidents}
              currentUserId={currentUserId}
              verifyIncident={verifyIncident}
              handleVerifyResolution={handleVerifyResolution}
              setSelectedImage={setSelectedImage}
              onViewOnMap={(incident) => {
                setSelectedIncident(incident);
                setActiveTab('map');
              }}
              onDeleteIncident={deleteIncident}
              onRetract={handleRetract}
              onSimulateBatch={handleSimulateBatch}
              userCredits={userCredits}
              setUserCredits={setUserCredits}
              myReportedIds={myReportedIds}
              setMyReportedIds={setMyReportedIds}
              t={t}
            />
          )}

          {/* TAB: My Reports Tracker */}
          {activeTab === 'my_reports' && (
            <div className="px-6 py-4 space-y-6 animate-fadeIn">
              <MyReportsHub
                incidents={incidents}
                onViewOnMap={(incident) => {
                  setSelectedIncident(incident);
                  setActiveTab('map');
                }}
                onDeleteIncident={deleteIncident}
                onRetract={handleRetract}
                onVerifyResolution={handleVerifyResolution}
                onSimulateBatch={handleSimulateBatch}
                userCredits={userCredits}
                setUserCredits={setUserCredits}
                myReportedIds={myReportedIds}
                setMyReportedIds={setMyReportedIds}
                setSelectedImage={setSelectedImage}
                currentUserId={currentUserId}
                t={t}
              />
            </div>
          )}

          {/* TAB 1: Mobile Dash Home view */}
          {activeTab === 'home' && (
            <div className="px-6 py-4 space-y-6 animate-fadeIn" id="mobile-home-tab">
              
              {/* Mobile Header Credit Strip */}
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 shadow-sm">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-slate-900 leading-tight tracking-tight uppercase">{t("Ward 42 Hub")}</h3>
                    <p className="text-[9px] font-bold text-slate-400 font-mono tracking-widest">{t("CENTRAL DISTRICT")}</p>
                  </div>
                </div>
                
                {currentUser && (currentUser as any).designation ? (
                  <div className="bg-indigo-50 border border-indigo-200/60 px-4 py-2.5 rounded-2xl flex items-center gap-2 shadow-sm">
                    <Trophy className="w-4 h-4 text-indigo-600" />
                    <div className="text-right">
                      <p className="text-[7px] font-black text-indigo-400 uppercase tracking-tighter leading-none mb-0.5">Reputation</p>
                      <span className="text-sm font-black text-slate-900 leading-none">{(currentUser as any).reputationPoints || 0}</span>
                    </div>
                  </div>
                ) : (
                  <button 
                    onClick={() => setActiveTab('rewards')}
                    className="bg-amber-50 border border-amber-200/60 px-4 py-2.5 rounded-2xl flex items-center gap-2 shadow-sm active:scale-95 transition-all group"
                  >
                    <Zap className="w-4 h-4 text-amber-600 fill-amber-600 group-active:scale-110 transition-transform" />
                    <span className="text-sm font-black text-slate-900">{userCredits}</span>
                  </button>
                )}
              </div>

              {/* Manual refresh touch bar */}
              <div 
                onClick={handlePullToRefresh}
                className="flex items-center justify-center gap-1.5 py-1 text-slate-400 hover:text-indigo-650 transition-colors cursor-pointer select-none"
                id="mobile-ptr-indicator"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-slate-400 ${isRefreshing ? 'animate-spin text-indigo-600' : ''}`} />
                <span className="font-mono text-[9px] tracking-widest font-semibold text-slate-450 uppercase">
                  {isRefreshing ? t('SYNCHRONIZING TELEMETRY...') : t('PULL TO REFRESH TELEMETRY')}
                </span>
              </div>

              {/* Neighborhood Alert Banner */}
              {newVerificationAlert && (
                <motion.div 
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-amber-50 border border-amber-100 p-4 rounded-[28px] flex items-center gap-4 relative overflow-hidden group shadow-sm shadow-amber-100 mx-1"
                >
                  <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                    <ShieldAlert className="w-16 h-16 text-amber-600 -rotate-12" />
                  </div>
                  <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-amber-500 shadow-sm shrink-0 border border-amber-100">
                    <AlertCircle className="w-6 h-6 animate-pulse" />
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-0.5">{t("Verification Required")}</p>
                    <h4 className="text-xs font-black text-slate-900 line-clamp-1">{newVerificationAlert.title}</h4>
                    <button 
                      onClick={() => {
                        setActiveTab('community_verification');
                        setNewVerificationAlert(null);
                      }}
                      className="mt-2 text-[10px] font-black text-indigo-600 uppercase tracking-widest flex items-center gap-1 hover:gap-2 transition-all"
                    >
                      {t("Verify Proof")} <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                  <button 
                    onClick={() => setNewVerificationAlert(null)}
                    className="p-1 text-slate-300 hover:text-slate-500 transition-colors self-start relative z-10"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </motion.div>
              )}

              {/* Secure Command Card */}
              <div className="bg-gradient-to-br from-indigo-900 to-indigo-950 text-white p-5 rounded-[28px] overflow-hidden relative shadow-sm" id="mobile-welcome-card">
                <div className="absolute right-0 bottom-0 translate-x-4 translate-y-4 opacity-10 pointer-events-none">
                  <Shield className="w-36 h-36" />
                </div>
                <div className="relative z-10">
                  <span className="text-[10px] font-bold font-mono tracking-widest text-indigo-300 uppercase">{t("TELEMETRY SECURE BLOCK")}</span>
                  <h2 className="text-xl font-extrabold tracking-tight mt-1 leading-snug">{t("Central District HQ")}</h2>
                  <p className="text-xs text-indigo-100/90 mt-1 lines-clamp-3 leading-normal font-sans font-medium">
                    {t("Monitor municipal ecology, report broken assets, and mobilize community welfare drives live.")}
                  </p>
                </div>
              </div>

              {/* Rewards Banner */}
              <div className="relative mb-3" id="community-hero-spotlight">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  animate={{ 
                    boxShadow: ["0px 0px 0px rgba(79, 70, 229, 0)", "0px 0px 20px rgba(79, 70, 229, 0.4)", "0px 0px 0px rgba(79, 70, 229, 0)"]
                  }}
                  transition={{ 
                    duration: 2, 
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  onClick={() => {
                    setActiveTab('community_hero');
                    if (showAndroidSimulator) {
                      setSimulatedTab('community_hero');
                    }
                  }}
                  className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 bg-[length:200%_auto] hover:bg-right transition-all duration-500 p-5 rounded-[24px] shadow-lg shadow-indigo-500/20 cursor-pointer w-full flex items-center justify-between text-white relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.2),transparent)] pointer-events-none" />
                  <div className="flex items-center space-x-4 relative z-10">
                    <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 shadow-inner">
                      <Star className="w-6 h-6 text-yellow-300 fill-yellow-300 animate-pulse" />
                    </div>
                    <div className="text-left">
                      <h3 className="text-sm font-black uppercase tracking-wider">{t("Community Hero")}</h3>
                      <p className="text-[10px] text-indigo-100 font-bold opacity-90 uppercase tracking-widest">{t("Unlocking Civic Greatness")}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end relative z-10">
                    <div className="bg-white/20 px-2 py-1 rounded-lg border border-white/30 mb-1">
                      <span className="text-[9px] font-black tracking-tighter">LVL 24</span>
                    </div>
                    <ChevronRight className="w-5 h-5 text-white/50" />
                  </div>
                </motion.button>
              </div>

              {/* Verification Hub Spotlight */}
              <div className="px-1" id="verification-spotlight">
                <button
                  onClick={() => setActiveTab('community_verification')}
                  className="w-full bg-white border border-slate-200 p-5 rounded-[28px] flex items-center justify-between shadow-xs hover:border-indigo-200 transition-all active:scale-[0.98] cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 border border-indigo-100">
                      <ShieldAlert className="w-6 h-6" />
                    </div>
                    <div className="text-left">
                      <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">{t("Verification Center")}</h4>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="flex h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                          {incidents.filter(i => i.status === 'Awaiting Verification').length} {t("Reports Pending")}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover:text-indigo-600 transition-colors">
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </button>
              </div>

              <button
                onClick={() => {
                  setActiveTab('rewards');
                  if (showAndroidSimulator) {
                    setSimulatedTab('rewards');
                  }
                }}
                className="bg-white border border-indigo-100 p-5 rounded-[24px] shadow-sm hover:border-indigo-300 transition-all cursor-pointer w-full flex items-center justify-between mb-3"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center">
                    <Trophy className="w-6 h-6 text-indigo-600" />
                  </div>
                  <div className="text-left">
                    <h3 className="text-sm font-bold text-slate-900">{t("Community Rewards")}</h3>
                    <p className="text-xs text-slate-500">{t("View your achievements & status")}</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-300" />
              </button>

              <button
                onClick={() => {
                  setActiveTab('my_reports');
                  if (showAndroidSimulator) {
                    setSimulatedTab('my_reports');
                  }
                }}
                className="bg-white border border-slate-200 p-5 rounded-[24px] shadow-sm hover:border-indigo-200 transition-all cursor-pointer w-full flex items-center justify-between mb-3"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center">
                    <ClipboardList className="w-6 h-6 text-indigo-600" />
                  </div>
                  <div className="text-left">
                    <h3 className="text-sm font-bold text-slate-900">{t("Track My Reports")}</h3>
                    <p className="text-xs text-slate-500">{t("Live timeline & resolution status")}</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-300" />
              </button>

              {/* Mobile compact metrics cards */}
              <div className="grid grid-cols-2 gap-3" id="mobile-metrics-rack">
                
                {/* Metric 1: Safety level index */}
                <button 
                  onClick={() => {
                    setActiveTab('safety_details');
                    if (showAndroidSimulator) {
                      setSimulatedTab('safety_details');
                    }
                  }}
                  className="bg-white border border-slate-200 p-4 rounded-[24px] flex flex-col justify-between shadow-xs hover:border-indigo-200 transition-all cursor-pointer w-full text-left"
                >
                  <div>
                    <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">{t("SAFETY INDEX")}</span>
                    <div className="text-2xl font-extrabold text-slate-900 mt-2 leading-none">
                      {safetyIndex}<span className="text-xs text-slate-400 font-medium">/100</span>
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 transition-all duration-300" style={{ width: `${safetyIndex}%` }} />
                    </div>
                  </div>
                </button>

                {/* Metric 2: Average Dispatch Time */}
                <div className="bg-white border border-slate-200 p-4 rounded-[24px] flex flex-col justify-between shadow-xs">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">{t("DISPATCH RESPONSE")}</span>
                    <div className="text-2xl font-extrabold text-slate-900 mt-2 leading-none">
                      {avgResponseTime}<span className="text-[11px] text-slate-400 font-bold"> min</span>
                    </div>
                  </div>
                  <div className="mt-4 flex items-end gap-0.5 h-3 w-full">
                    {[0.4, 0.7, 0.5, 0.9, 0.6, 0.8, 0.5, 0.7, 0.4, 0.8].map((h, idx) => (
                      <div key={idx} className="flex-1 bg-slate-205 h-full rounded-t-xs" style={{ height: `${h * 100}%` }} />
                    ))}
                  </div>
                </div>

              </div>

              {/* REQUIREMENT: Category list directly below police response and safety index */}
              <div className="bg-white border border-slate-200 p-4 rounded-[24px]" id="mobile-category-rack">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-mono font-bold text-slate-450 uppercase tracking-widest">{t("Explore Civic Services")}</span>
                  <span className="text-[9px] font-mono bg-indigo-50 text-indigo-700 font-bold px-1.5 py-0.5 rounded">
                    {incidents.length} {t("Active Nodes")}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {CIVIC_CATEGORIES.map((cat) => (
                    <button
                      key={cat.name}
                      onClick={() => {
                        switch (cat.name) {
                          case 'Water, Drainage & Health': setActiveTab('water'); break;
                          case 'Parks & Playgrounds': setActiveTab('parks'); break;
                          case 'Roads & Potholes': setActiveTab('roads'); break;
                          case 'Streetlights & Grid': setActiveTab('lights'); break;
                          case 'Waste Management': setActiveTab('waste'); break;
                          case 'Greenery & Ecology': setActiveTab('ecology'); break;
                          case 'Public Safety': setActiveTab('safety'); break;
                          case "Women's Safety": setActiveTab('womens_safety'); break;
                          case 'Animal Safety': setActiveTab('animals'); break;
                          case 'Public Infrastructure': setActiveTab('infrastructure'); break;
                          case 'Agriculture & Rural': setActiveTab('agriculture'); break;
                          case 'Voting': setActiveTab('voting'); break;
                          default: setActiveTab('map'); break;
                        }
                      }}
                      className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-100 bg-slate-50 hover:bg-white text-left cursor-pointer active:scale-95 transition-all text-[11px]"
                    >
                      <span className="text-base shrink-0">{cat.emoji}</span>
                      <span className="font-bold text-slate-700 leading-tight whitespace-normal break-words flex-1">{t(cat.name)}</span>
                    </button>
                  ))}
                </div>
              </div>



              {/* Mobile Ledger Live list */}
              <div className="space-y-3" id="mobile-unresolved-ledger">
                <div className="flex items-center justify-between">
                  <h3 className="text-[10px] font-mono font-bold text-slate-450 uppercase tracking-widest">{t("Live Dispatch Feed")}</h3>
                  {/* Reset Logs button removed per user request */}
                </div>

                <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1 scrollbar-none" id="mobile-feed-cards">
                  {/* Reset Logs functionality removed per user request */}
                  {/* Feed intentionally cleared per user request to remove all existing logs */}
                  {filteredIncidents.length > 0 && false ? filteredIncidents.map((inc) => (
                    <div
                      key={inc.id}
                      onClick={() => {
                        setSelectedIncident(inc);
                        setActiveTab('map');
                      }}
                      className="bg-white border border-slate-200.5 p-4 rounded-2xl flex flex-col justify-between hover:border-slate-350 transition-all active:scale-98 shadow-2xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[9px] font-mono font-bold text-slate-400">{inc.id}</span>
                            <span className={`text-[8px] font-mono px-1 py-0.5 rounded font-extrabold ${
                              inc.severity === 'high' || inc.severity === 'critical' ? 'bg-rose-50 text-rose-700' : 'bg-slate-100 text-slate-600'
                            }`}>
                              {inc.severity}
                            </span>
                          </div>
                          <h4 className="text-xs font-extrabold text-slate-900 mt-1 font-sans">{inc.title}</h4>
                          <p className="text-[11px] text-slate-550 mt-0.5 line-clamp-1 leading-normal">{inc.description}</p>
                        </div>
                        <span className="text-[9px] font-mono text-slate-450 shrink-0 font-bold">{inc.timestamp}</span>
                      </div>

                      <div className="mt-3.5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-[10px] font-mono">
                        <span className="text-slate-400 flex items-center gap-1 select-none font-bold">
                          <MapPin className="w-3.5 h-3.5 text-slate-350 shrink-0" />
                          <span>{inc.ward.split(':')[0]}</span>
                        </span>
                        
                        <div className="flex items-center gap-2">
                          {inc.status !== 'Resolved' && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                resolveIncident(inc.id);
                              }}
                              className="text-[10px] font-bold text-emerald-600 hover:underline active:scale-95 cursor-pointer font-sans"
                            >
                              Resolve
                            </button>
                          )}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteIncident(inc.id);
                            }}
                            className="text-[10px] font-mono text-slate-400 hover:text-rose-600 cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  )) : (
                    <div className="py-12 text-center bg-white border border-dashed border-slate-200 rounded-3xl">
                      <p className="text-xs font-black text-slate-400 uppercase tracking-widest italic">{t("No active dispatch reports")}</p>
                    </div>
                  )}
                </div>

              </div>

            </div>
          )}

          {/* TAB 2: Mobile Map Panel view */}
          {activeTab === 'map' && (
            <div className="px-6 py-4 space-y-6" id="mobile-map-tab">
              <IncidentMap
                activeLayer={activeLayer}
                setActiveLayer={setActiveLayer}
                mapSearch={mapSearch}
                setMapSearch={setMapSearch}
                mapScale={mapScale}
                setMapScale={setMapScale}
                showCoordinatesOnMap={showCoordinatesOnMap}
                setShowCoordinatesOnMap={setShowCoordinatesOnMap}
                highlightedWard={highlightedWard}
                setHighlightedWard={setHighlightedWard}
                filteredIncidents={filteredIncidents}
                selectedIncident={selectedIncident}
                setSelectedIncident={setSelectedIncident}
                handleMapClick={() => {}}
                resolveIncident={resolveIncident}
                deleteIncident={deleteIncident}
                waterTankLevel={waterTankLevel}
                drives={drives}
                setDrives={setDrives}
                currentUserId={currentUserId}
                locationInfo={locationInfo}
              />
            </div>
          )}

          {/* TAB 3: Welfare initiatives campaigns view */}
          {activeTab === 'drives' && (
            <WelfareDrives
              drives={drives}
              setDrives={setDrives}
              setDriveModalOpen={setDriveModalOpen}
              onDeleteDrive={handleDeleteDrive}
              currentUserOrganizer={driveOrganizer}
              t={t}
            />
          )}

          {/* TAB 4: Operator Settings calibrator view */}
          {activeTab === 'settings' && (
            <DeviceSettings
              setIncidents={setIncidents}
              setSelectedIncident={setSelectedIncident}
              setWaterTankLevel={setWaterTankLevel}
              waterTankLevel={waterTankLevel}
              setCriticalEmergency={setCriticalEmergency}
              setActiveLayer={setActiveLayer}
              setMapSearch={setMapSearch}
              avgResponseTime={avgResponseTime}
              setAvgResponseTime={setAvgResponseTime}
              onLogout={() => setIsLoggedIn(false)}
              onChangePassword={() => setShowChangePassModal(true)}
            />
          )}

          {/* TAB 5: Governance Directory component rendering on Mobile */}
          {activeTab === 'hierarchy' && (
            <div className="px-6 py-4 space-y-6" id="mobile-hierarchy-tab">
              <AccountabilityHierarchy highlightedId="marcus-vance" />
            </div>
          )}

          {/* TAB 6: Water & Sanitation Portal rendering on Mobile */}
          {activeTab === 'water' && (
            <div className="px-6 py-4 space-y-6" id="mobile-water-portal-tab">
              <WaterSanitationPortal
                incidents={incidents}
                setIncidents={setIncidents}
                waterTankLevel={waterTankLevel}
                setWaterTankLevel={setWaterTankLevel}
                waterReleaseDate={waterReleaseDate}
                setWaterReleaseDate={setWaterReleaseDate}
                waterDelayReason={waterDelayReason}
                setWaterDelayReason={setWaterDelayReason}
                isWaterDelayed={isWaterDelayed}
                setIsWaterDelayed={setIsWaterDelayed}
                drives={drives}
                setDrives={setDrives}
                waterSchedules={waterSchedules}
                t={t}
              />
            </div>
          )}

          {/* TAB 7: Parks & Playgrounds Hub rendering on Mobile */}
          {activeTab === 'parks' && (
            <div className="px-6 py-4 space-y-6" id="mobile-parks-hub-tab">
              <ParksPlaygroundsHub t={t} incidents={baseIncidents} locationInfo={locationInfo} />
            </div>
          )}

          {/* TAB 8: Roads & Potholes Hub rendering on Mobile */}
          {activeTab === 'roads' && (
            <div className="px-6 py-4 space-y-6" id="mobile-roads-hub-tab">
              <RoadsPotholesHub t={t} incidents={baseIncidents} locationInfo={locationInfo} />
            </div>
          )}

          {/* TAB 9: Streetlights & Grid Hub rendering on Mobile */}
          {activeTab === 'lights' && (
            <div className="px-6 py-4 space-y-6" id="mobile-lights-hub-tab">
              <StreetlightsGridHub t={t} currentUser={currentUser} />
            </div>
          )}

          {/* TAB 10: Waste Management Hub rendering on Mobile */}
          {activeTab === 'waste' && (
            <div className="px-6 py-4 space-y-6" id="mobile-waste-hub-tab">
              <WasteManagementHub onOrganizeDrive={() => setActiveTab('cleanup')} incidents={incidents} onUpdateIncident={handleUpdateIncident} t={t} />
            </div>
          )}

          {/* TAB 11: Greenery & Ecology Hub rendering on Mobile */}
          {activeTab === 'ecology' && (
            <div className="px-6 py-4 space-y-6" id="mobile-ecology-hub-tab">
              <GreeneryEcologyHub onOrganizeDrive={() => { setActiveTab('plantation'); setDriveCategory('Tree Plantation'); }} t={t} />
            </div>
          )}

          {/* TAB 12: Public Safety Hub rendering on Mobile */}
          {activeTab === 'safety' && (
            <div className="px-6 py-4 space-y-6" id="mobile-safety-hub-tab">
              <PublicSafetyHub t={t} locationInfo={locationInfo} />
            </div>
          )}

          {/* TAB 13: Women's Safety Hub rendering on Mobile */}
          {activeTab === 'womens_safety' && (
            <div className="px-6 py-4 space-y-6" id="mobile-womens-safety-hub-tab">
              <WomensSafetyHub t={t} />
            </div>
          )}

          {/* TAB 14: Animal Safety Hub rendering on Mobile */}
          {activeTab === 'animals' && (
            <div className="px-6 py-4 space-y-6" id="mobile-animals-hub-tab">
              <AnimalSafetyHub onReportDistress={handleAnimalReportDistress} t={t} />
            </div>
          )}

          {/* TAB 15: Voting Tab rendering on Mobile */}
          {activeTab === 'voting' && (
            <div className="px-6 py-4 space-y-6" id="mobile-voting-hub-tab">
              <VotingTab userCredits={userCredits} setUserCredits={setUserCredits} t={t} employees={allEmployees} />
            </div>
          )}

          {/* TAB 16: Public Infrastructure Hub rendering on Mobile */}
          {activeTab === 'infrastructure' && (
            <div className="px-6 py-4 space-y-6" id="mobile-infrastructure-hub-tab">
              <PublicInfrastructureHub onRaiseIncident={handleRaiseInfrastructureIncident} t={t} locationInfo={locationInfo} />
            </div>
          )}

          {activeTab === 'agriculture' && (
            <div className="px-6 py-4 space-y-6" id="mobile-agriculture-hub-tab">
              <AgricultureRuralHub t={t} currentUser={currentUser} />
            </div>
          )}

          {/* TAB 15: Report a Issue View */}
          {activeTab === 'report' && (
            <div className="animate-fadeIn box-border w-full min-h-screen pb-32" id="mobile-report-issue-tab">
              {/* Stylish Header */}
              <div className="relative h-48 bg-indigo-600 overflow-hidden shrink-0">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.2),transparent)]" />
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-indigo-400/20 rounded-full blur-2xl translate-y-1/3 -translate-x-1/4" />
                
                <div className="relative h-full flex flex-col justify-end px-6 pb-8">
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30">
                        <Camera className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-[10px] font-bold text-indigo-100 uppercase tracking-[0.2em]">City Guard System</span>
                    </div>
                    <h1 className="text-3xl font-black text-white tracking-tight leading-none mb-1">Report Issue</h1>
                    <p className="text-indigo-100/80 text-xs font-medium max-w-[200px] leading-relaxed">
                      Help us improve our community by reporting civic concerns.
                    </p>
                  </motion.div>
                </div>
              </div>

              <div className="-mt-4 bg-white rounded-t-[32px] relative z-10 shadow-[0_-8px_30px_rgba(0,0,0,0.04)]">
                {isReportSuccessInline ? (
                  <ReportSuccessView
                    incident={lastSubmittedIncident}
                    onTrackReports={() => {
                      setIsReportSuccessInline(false);
                      setActiveTab('my_reports');
                      setSimulatedTab('my_reports');
                    }}
                    onReset={() => {
                      setIsReportSuccessInline(false);
                      setActiveTab('home');
                    }}
                  />
                ) : (
                  <IncidentFormModal 
                    isModal={false}
                    modalOpen={true}
                    setModalOpen={() => setActiveTab('home')}
                    cameraActive={cameraActive}
                    capturedImage={capturedImage}
                    setCapturedImage={setCapturedImage}
                    photoPresetIndex={photoPresetIndex}
                    reportTitle={reportTitle}
                    setReportTitle={setReportTitle}
                    reportCategory={reportCategory}
                    setReportCategory={setReportCategory}
                    reportWard={reportWard}
                    setReportWard={setReportWard}
                    reportDesc={reportDesc}
                    setReportDesc={setReportDesc}
                    reportSeverity={reportSeverity}
                    setReportSeverity={setReportSeverity}
                    handleCreateReport={(e) => {
                      handleCreateReport(e);
                    }}
                    startCamera={startCamera}
                    stopCamera={stopCamera}
                    capturePhoto={capturePhoto}
                    selectMockPreset={selectMockPreset}
                    videoRef={videoRef}
                    reportTargetOffices={reportTargetOffices}
                    setReportTargetOffices={setReportTargetOffices}
                    isAnalyzing={isAnalyzing}
                  />
                )}
              </div>
            </div>
          )}

          {/* TAB 16: Clean up Drive View */}
          {activeTab === 'cleanup' && (
            <div className="animate-fadeIn box-border w-full min-h-screen pb-32" id="mobile-cleanup-drive-tab">
              {/* Stylish Header */}
              <div className="relative h-48 bg-teal-600 overflow-hidden shrink-0">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.2),transparent)]" />
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-teal-400/20 rounded-full blur-2xl translate-y-1/3 -translate-x-1/4" />
                
                <div className="relative h-full flex flex-col justify-end px-6 pb-8">
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30">
                        <Trash2 className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-[10px] font-bold text-teal-100 uppercase tracking-[0.2em]">City Guard System</span>
                    </div>
                    <h1 className="text-3xl font-black text-white tracking-tight leading-none mb-1">Clean-up Drive</h1>
                    <p className="text-teal-100/80 text-xs font-medium max-w-[200px] leading-relaxed">
                      Initialize a community cleanup drive to improve neighborhood hygiene.
                    </p>
                  </motion.div>
                </div>
              </div>

              <div className="bg-white relative z-10 shadow-sm min-h-screen">
                <WelfareSchedulerModal
                  isModal={false}
                  driveModalOpen={true}
                  setDriveModalOpen={() => setActiveTab('waste')}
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
                    handleCreateDrive(e);
                    setActiveTab('drives');
                  }}
                />
              </div>
            </div>
          )}

          {/* TAB 17: Plantation Drive View */}
          {activeTab === 'plantation' && (
            <PlantationDrivePortal
              userCredits={userCredits}
              setUserCredits={setUserCredits}
              pendingDriveCredits={pendingDriveCredits}
              setPendingDriveCredits={setPendingDriveCredits}
              onBack={() => setActiveTab('ecology')}
              onDriveCreated={() => setActiveTab('drives')}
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
              handleCreateDrive={handleCreateDrive}
              govRequestCount={incidents.filter(i => i.reportedBy === currentUserId && i.isTreePlantation && i.plantationType === 'government').length}
              onPlantTree={handlePlantTree}
            />
          )}

        </div>

        {/* Persistent Bottom Tab Navigation Bar at the base of the viewport */}
        <div 
          className="absolute bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-slate-150 pt-2 pb-[max(1.5rem,env(safe-area-inset-bottom))] px-3 flex items-center justify-between z-45 shadow-[0_-5px_20px_-10px_rgba(0,0,0,0.1)] select-none shrink-0" 
          id="iphone-persistent-bottom-dock"
        >
          {/* Left half tabs (Home, Map) */}
          <div className="flex-1 flex justify-around items-center" id="mobile-dock-left-tabs">
            {/* Tab 1: Home page button */}
            <button
              onClick={() => {
                setActiveTab('home');
                setSelectedIncident(null);
              }}
              className={`flex flex-col items-center justify-center cursor-pointer transition-all active:scale-90 ${
                activeTab === 'home' || !['home', 'map', 'hierarchy', 'drives', 'settings'].includes(activeTab) ? 'text-indigo-600 scale-102 font-bold font-extrabold' : 'text-slate-400 hover:text-slate-650'
              }`}
              style={{ width: '50px' }}
              id="mobile-tab-home-btn"
            >
              <Home className="w-5 h-5 stroke-[2.2]" />
              <span className="text-[9px] mt-1 font-medium tracking-tight">{t("Home")}</span>
            </button>

            {/* Tab 2: Map page button */}
            <button
              onClick={() => {
                setActiveTab('map');
              }}
              className={`flex flex-col items-center justify-center cursor-pointer transition-all active:scale-90 ${
                activeTab === 'map' ? 'text-indigo-600 scale-102 font-bold font-extrabold' : 'text-slate-400 hover:text-slate-650'
              }`}
              style={{ width: '50px' }}
              id="mobile-tab-map-btn"
            >
              <Compass className="w-5 h-5 stroke-[2.2]" />
              <span className="text-[9px] mt-1 font-medium tracking-tight">{t("Map")}</span>
            </button>
          </div>

          {/* PRIMARY STANDOUT centerpiece centerpiece-cta button on Mobile Navigation */}
          <div className="relative -top-3.5 shrink-0 flex flex-col items-center justify-center" style={{ width: '64px', height: '64px' }} id="centerpiece-cta-wrapper">
            <button
              onClick={() => {
                setActiveTab('report');
              }}
              className="absolute left-1/2 top-3 -translate-x-1/2 -translate-y-1/2 w-13 h-13 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full flex items-center justify-center shadow-lg shadow-indigo-200 border-[3px] border-slate-50 active:scale-90 active:shadow-inner hover:scale-105 transition-all text-xs cursor-pointer z-50 animate-pulse"
              title="REPORT AN ISSUE"
              id="mobile-tab-center-report-btn"
            >
              <Camera className="w-5.5 h-5.5 stroke-[2.2]" id="mobile-tab-center-report-camera-svg" />
            </button>
            <span className="absolute -bottom-1 text-[10px] font-extrabold text-indigo-700 tracking-wide uppercase">{t("Report")}</span>
          </div>

          {/* Right half tabs (Directory, Drives, Settings) */}
          <div className="flex-[1.2] flex justify-around items-center" id="mobile-dock-right-tabs">
            {/* Tab 3: Governance Directory button */}
            <button
              onClick={() => {
                setActiveTab('hierarchy');
                setSelectedIncident(null);
              }}
              className={`flex flex-col items-center justify-center cursor-pointer transition-all active:scale-95 ${
                activeTab === 'hierarchy' ? 'text-indigo-600 scale-102 font-bold font-extrabold' : 'text-slate-400 hover:text-slate-650'
              }`}
              style={{ width: '50px' }}
              id="mobile-tab-hierarchy-btn"
            >
              <Shield className="w-5 h-5 stroke-[2.2]" />
              <span className="text-[9px] mt-1 font-medium tracking-tight">{t("Directory")}</span>
            </button>

            {/* Tab 4: Welfare Drives button */}
            <button
              onClick={() => {
                setActiveTab('drives');
                setSelectedIncident(null);
              }}
              className={`flex flex-col items-center justify-center cursor-pointer transition-all active:scale-95 ${
                activeTab === 'drives' ? 'text-indigo-600 scale-102 font-bold font-extrabold' : 'text-slate-400 hover:text-slate-650'
              }`}
              style={{ width: '50px' }}
              id="mobile-tab-welfare-btn"
            >
              <Users className="w-5 h-5 stroke-[2.2]" />
              <span className="text-[9px] mt-1 font-medium tracking-tight">{t("Drives")}</span>
            </button>

            {/* Tab 5: System settings button */}
            <button
              onClick={() => {
                setActiveTab('settings');
                setSelectedIncident(null);
              }}
              className={`flex flex-col items-center justify-center cursor-pointer transition-all active:scale-95 ${
                activeTab === 'settings' ? 'text-indigo-600 scale-102 font-bold' : 'text-slate-400 hover:text-slate-650'
              }`}
              style={{ width: '50px' }}
              id="mobile-tab-settings-btn"
            >
              <Settings className="w-5 h-5 stroke-[2.2]" />
              <span className="text-[9px] mt-1 font-medium tracking-tight">{t("Settings")}</span>
            </button>
          </div>

          {/* AI Triage & Submission Success Modal for main viewport */}


        </div>

      </div>

    </div>

      {/* ------------------------------------------------------------- */}
      {/* 3. MULTI-PLATFORM SHARED MODALS (Form Modal & Welfare Scheduler) */}
      {/* ------------------------------------------------------------- */}
      
      {/* Incident reporting Form Drawer Modal */}
      <IncidentFormModal
        modalOpen={modalOpen}
        setModalOpen={setModalOpen}
        cameraActive={cameraActive}
        capturedImage={capturedImage}
        setCapturedImage={setCapturedImage}
        photoPresetIndex={photoPresetIndex}
        reportTitle={reportTitle}
        setReportTitle={setReportTitle}
        reportCategory={reportCategory}
        setReportCategory={setReportCategory}
        reportWard={reportWard}
        setReportWard={setReportWard}
        reportDesc={reportDesc}
        setReportDesc={setReportDesc}
        reportSeverity={reportSeverity}
        setReportSeverity={setReportSeverity}
        handleCreateReport={handleCreateReport}
        startCamera={startCamera}
        stopCamera={stopCamera}
        capturePhoto={capturePhoto}
        selectMockPreset={selectMockPreset}
        videoRef={videoRef}
        reportTargetOffices={reportTargetOffices}
        setReportTargetOffices={setReportTargetOffices}
        isAnalyzing={isAnalyzing}
      />

      {/* Campaign Welfare Scheduler Modal */}
      <WelfareSchedulerModal
        driveModalOpen={driveModalOpen}
        setDriveModalOpen={setDriveModalOpen}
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
        handleCreateDrive={handleCreateDrive}
      />

      {/* Campaign Welfare Scheduler Modal */}
      <WelfareSchedulerModal
        driveModalOpen={driveModalOpen}
        setDriveModalOpen={setDriveModalOpen}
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
        handleCreateDrive={handleCreateDrive}
      />

      {/* ------------------------------------------------------------- */}
      {/* 4. HIGH-FIDELITY LIVE INTERACTIVE ANDROID DEVICE SIMULATOR OVERLAY */}
      {/* ------------------------------------------------------------- */}
      {showAndroidSimulator && (
        <div 
          className="fixed inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto select-none"
          onClick={() => setShowAndroidSimulator(false)}
        >
          {/* Modal content wrapping phone + instruction pane */}
          <div 
            className="flex flex-col lg:flex-row items-center justify-center gap-8 bg-slate-900 border border-slate-800 p-6 md:p-8 rounded-[40px] shadow-2xl relative max-w-5xl w-full"
            onClick={(e) => e.stopPropagation()}
            id="android-simulation-stage"
          >
            {/* Close button at top corner */}
            <button
              onClick={() => setShowAndroidSimulator(false)}
              className="absolute top-4 right-4 p-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-full transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Left/Center Column: High Fidelity Android Phone Frame */}
            <div className="flex flex-col items-center">
              {/* Phone Container */}
              <div className="relative mx-auto border-[12px] border-slate-950 rounded-[56px] shadow-2xl overflow-hidden bg-slate-50 w-[360px] h-[720px] ring-4 ring-slate-800 shrink-0 flex flex-col">
                
                {/* Physical Top Speaker & Punch Hole */}
                <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-12 h-1 bg-slate-800 rounded-full z-50 pointer-events-none" />
                <div className="absolute top-3.5 left-1/2 -translate-x-1/2 w-4 h-4 bg-slate-950 rounded-full z-50 shadow-inner border border-slate-800 pointer-events-none" />

                {/* Simulated Android Status Bar */}
                <div className="absolute top-0 inset-x-0 h-10 bg-white border-b border-slate-100 flex items-center justify-between px-5 text-[10px] font-bold text-slate-700 z-40 pointer-events-none">
                  <span>{currentTime || '09:41'}</span>
                  <div className="flex items-center gap-1.5">
                    <Wifi className="w-3 h-3 text-emerald-600" />
                    <span className="text-[8px] font-mono tracking-wide">5G</span>
                    <div className="w-5 h-2.5 border border-slate-400 rounded-xs p-0.5 flex items-center">
                      <div className="bg-slate-700 h-full w-[85%] rounded-2xs" />
                    </div>
                  </div>
                </div>

                {/* Simulated Viewport Body rendering active simulated mobile page content */}
                <div className="flex-1 overflow-y-auto scrollbar-none bg-slate-50 pt-10 pb-16 text-[#0f172a]" id="simulated-scrollable-zone" onScroll={(e) => { if (simulatedTab === 'home') simScrollPositionsRef.current['home'] = e.currentTarget.scrollTop; }}>
                  
                  {/* TAB 1: Mobile Dash Home view */}
                  {simulatedTab === 'home' && (
                    <div className="px-5 py-4 space-y-5 animate-fadeIn">
                      
                      {/* Brand Title block */}
                      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                        <div>
                          <h2 className="text-base font-extrabold tracking-tight text-slate-900 uppercase">CivicPulse</h2>
                          <p className="text-[9px] text-slate-400 font-mono font-bold tracking-wider uppercase">Android Mobile Node</p>
                        </div>
                        <div className="flex items-center gap-1 bg-indigo-50 border border-indigo-100 px-2 py-1 rounded-full">
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-pulse" />
                          <span className="text-[8px] font-mono font-black text-indigo-700">ONLINE</span>
                        </div>
                      </div>

                      {/* Manual refresh touch bar */}
                      <div 
                        onClick={handlePullToRefresh}
                        className="bg-white border border-slate-200 py-3 px-4 rounded-2xl flex items-center justify-between text-slate-650 hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5">
                          <RefreshCw className={`w-3.5 h-3.5 text-indigo-600 ${isRefreshing ? 'animate-spin' : ''}`} />
                          <span className="text-[10px] font-bold tracking-tight">Pull down to calibrate sensors</span>
                        </div>
                        <span className="text-[9px] font-mono text-slate-450 font-bold uppercase">{waterTankLevel}% Live</span>
                      </div>

                      {/* Primary KPI Card: Water Reserve Level */}
                      <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white p-4.5 rounded-[24px] space-y-3.5 shadow-md relative overflow-hidden">
                        <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 w-28 h-28 bg-white/5 rounded-full blur-xl" />
                        <div className="flex justify-between items-center relative z-10">
                          <span className="text-[8.5px] font-mono font-bold text-indigo-300 uppercase tracking-widest">WARD CRITICAL METRIC</span>
                          <span className="text-[8px] font-mono font-black bg-indigo-500/20 text-indigo-200 border border-indigo-500/30 px-2 py-0.5 rounded-full uppercase">SECURE CHANNEL</span>
                        </div>
                        <div className="flex items-baseline gap-2 relative z-10">
                          <span className="text-2xl font-black tracking-tighter">{waterTankLevel}%</span>
                          <span className="text-[10px] text-indigo-200 font-medium">IoT Sensor Level</span>
                        </div>
                        <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden relative z-10">
                          <div className="bg-indigo-400 h-full transition-all duration-500" style={{ width: `${waterTankLevel}%` }} />
                        </div>
                        <p className="text-[10px] text-indigo-200 leading-normal relative z-10">
                          Sensors reporting steady flows across all public telemetry zones.
                        </p>
                      </div>

                      {/* Auxiliary Telemetry Metrics */}
                      <div className="grid grid-cols-2 gap-3.5">
                        <div className="bg-white border border-slate-200 p-3.5 rounded-2xl space-y-1">
                          <span className="text-[8.5px] font-mono font-bold text-slate-400 uppercase tracking-wider block">Safety Rating</span>
                          <h4 className="text-sm font-extrabold text-slate-800">{safetyIndex}% / 100</h4>
                          <p className="text-[9px] text-slate-500 font-medium">Active civic alerts</p>
                        </div>
                        <div className="bg-white border border-slate-200 p-3.5 rounded-2xl space-y-1">
                          <span className="text-[8.5px] font-mono font-bold text-slate-400 uppercase tracking-wider block">Avg Resolution</span>
                          <h4 className="text-sm font-extrabold text-slate-800">{avgResponseTime} Hours</h4>
                          <p className="text-[9px] text-slate-500 font-medium">Outage response rate</p>
                        </div>
                      </div>

                      {/* Selected Category grid hub buttons */}
                      <div className="space-y-2.5">
                        <div className="flex justify-between items-center pl-1">
                          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">{t('Active Departments')}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          <button onClick={() => setSimulatedTab('water')} className="p-3 bg-white border border-slate-200 rounded-2xl flex flex-col items-center gap-1 hover:bg-slate-50 transition-colors text-center cursor-pointer">
                            <span className="text-base">💧</span>
                            <span className="text-[8px] font-bold text-slate-800 tracking-tight leading-none">{t('Water')}</span>
                          </button>
                          <button onClick={() => setSimulatedTab('parks')} className="p-3 bg-white border border-slate-200 rounded-2xl flex flex-col items-center gap-1 hover:bg-slate-50 transition-colors text-center cursor-pointer">
                            <span className="text-base">🛝</span>
                            <span className="text-[8px] font-bold text-slate-800 tracking-tight leading-none">{t('Parks')}</span>
                          </button>
                          <button onClick={() => setSimulatedTab('roads')} className="p-3 bg-white border border-slate-200 rounded-2xl flex flex-col items-center gap-1 hover:bg-slate-50 transition-colors text-center cursor-pointer">
                            <span className="text-base">🛣️</span>
                            <span className="text-[8px] font-bold text-slate-800 tracking-tight leading-none">{t('Roads')}</span>
                          </button>
                          <button onClick={() => setSimulatedTab('lights')} className="p-3 bg-white border border-slate-200 rounded-2xl flex flex-col items-center gap-1 hover:bg-slate-50 transition-colors text-center cursor-pointer">
                            <span className="text-base">💡</span>
                            <span className="text-[8px] font-bold text-slate-800 tracking-tight leading-none">{t('Grid')}</span>
                          </button>
                          <button onClick={() => setSimulatedTab('waste')} className="p-3 bg-white border border-slate-200 rounded-2xl flex flex-col items-center gap-1 hover:bg-slate-50 transition-colors text-center cursor-pointer">
                            <span className="text-base">♻️</span>
                            <span className="text-[8px] font-bold text-slate-800 tracking-tight leading-none">{t('Waste')}</span>
                          </button>
                          <button onClick={() => setSimulatedTab('ecology')} className="p-3 bg-white border border-slate-200 rounded-2xl flex flex-col items-center gap-1 hover:bg-slate-50 transition-colors text-center cursor-pointer">
                            <span className="text-base">🌳</span>
                            <span className="text-[8px] font-bold text-slate-800 tracking-tight leading-none">{t('Ecology')}</span>
                          </button>
                        </div>
                      </div>

                    </div>
                  )}

                  {/* TAB 2: Mobile Map Panel view */}
                  {simulatedTab === 'map' && (
                    <div className="px-5 py-4 space-y-5 animate-fadeIn">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                        <div>
                          <h2 className="text-sm font-extrabold text-slate-900 uppercase">Local Activity Map</h2>
                          <p className="text-[9px] text-slate-400 font-mono">Live Neighborhood Infrastructure View</p>
                        </div>
                      </div>
                      <IncidentMap
                        activeLayer={activeLayer}
                        setActiveLayer={setActiveLayer}
                        mapSearch={mapSearch}
                        setMapSearch={setMapSearch}
                        mapScale={mapScale}
                        setMapScale={setMapScale}
                        showCoordinatesOnMap={showCoordinatesOnMap}
                        setShowCoordinatesOnMap={setShowCoordinatesOnMap}
                        highlightedWard={highlightedWard}
                        setHighlightedWard={setHighlightedWard}
                        filteredIncidents={filteredIncidents}
                        selectedIncident={selectedIncident}
                        setSelectedIncident={setSelectedIncident}
                        handleMapClick={() => {}}
                        resolveIncident={resolveIncident}
                        deleteIncident={deleteIncident}
                        waterTankLevel={waterTankLevel}
                        drives={drives}
                        setDrives={setDrives}
                        currentUserId={currentUserId}
                      />
                    </div>
                  )}

                  {/* TAB 3: Directory view inside phone */}
                  {simulatedTab === 'hierarchy' && (
                    <div className="px-5 py-4 space-y-5 animate-fadeIn">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                        <div>
                          <h2 className="text-sm font-extrabold text-slate-900 uppercase">Gov Directory</h2>
                          <p className="text-[9px] text-slate-400 font-mono">Accountability hierarchy tree</p>
                        </div>
                      </div>
                      <AccountabilityHierarchy highlightedId="marcus-vance" />
                    </div>
                  )}

                  {/* TAB 4: Welfare Drives inside phone */}
                  {simulatedTab === 'drives' && (
                    <div className="animate-fadeIn">
                      <div className="px-5 pt-4">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                          <div>
                            <h2 className="text-sm font-extrabold text-slate-900 uppercase">Welfare Drives</h2>
                            <p className="text-[9px] text-slate-400 font-mono">Ward level drives</p>
                          </div>
                        </div>
                      </div>
                      <WelfareDrives
                        drives={drives}
                        setDrives={setDrives}
                        driveModalOpen={driveModalOpen}
                        setDriveModalOpen={setDriveModalOpen}
                        onDeleteDrive={handleDeleteDrive}
                        currentUserOrganizer={driveOrganizer}
                        t={t}
                      />
                    </div>
                  )}

                  {/* TAB 5: Device settings inside phone */}
                  {simulatedTab === 'settings' && (
                    <div className="animate-fadeIn">
                      <div className="px-5 pt-4">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                          <div>
                            <h2 className="text-sm font-extrabold text-slate-900 uppercase">System Calibration</h2>
                            <p className="text-[9px] text-slate-400 font-mono">Device parameters and telemetry</p>
                          </div>
                        </div>
                      </div>
                      <DeviceSettings
                        setIncidents={setIncidents}
                        setSelectedIncident={setSelectedIncident}
                        setWaterTankLevel={setWaterTankLevel}
                        waterTankLevel={waterTankLevel}
                        setCriticalEmergency={setCriticalEmergency}
                        setActiveLayer={setActiveLayer}
                        setMapSearch={setMapSearch}
                        avgResponseTime={avgResponseTime}
                        setAvgResponseTime={setAvgResponseTime}
                        onLogout={() => setIsLoggedIn(false)}
                        onChangePassword={() => setShowChangePassModal(true)}
                      />
                    </div>
                  )}

                  {/* TAB 6: Water & Sanitation Portal inside phone */}
                  {simulatedTab === 'water' && (
                    <div className="px-5 py-4 space-y-5 animate-fadeIn">
                      <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                        <span className="text-xs font-mono font-black text-indigo-600">WATER PORTAL</span>
                        <button onClick={() => setSimulatedTab('home')} className="text-[9px] font-mono text-slate-500 hover:text-slate-900 bg-slate-100 px-2 py-1 rounded-md uppercase font-bold">Back</button>
                      </div>
                      <WaterSanitationPortal
                        incidents={incidents}
                        setIncidents={setIncidents}
                        waterTankLevel={waterTankLevel}
                        setWaterTankLevel={setWaterTankLevel}
                        waterReleaseDate={waterReleaseDate}
                        setWaterReleaseDate={setWaterReleaseDate}
                        waterDelayReason={waterDelayReason}
                        setWaterDelayReason={setWaterDelayReason}
                        isWaterDelayed={isWaterDelayed}
                        setIsWaterDelayed={setIsWaterDelayed}
                        waterSchedules={waterSchedules}
                      />
                    </div>
                  )}

                  {/* Other hubs inside phone (Parks, Roads, Waste, Ecology, Safety, Animals, Lights) */}
                  {simulatedTab === 'parks' && (
                    <div className="px-5 py-4 space-y-5 animate-fadeIn">
                      <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                        <span className="text-xs font-mono font-black text-emerald-600">PARKS PORTAL</span>
                        <button onClick={() => setSimulatedTab('home')} className="text-[9px] font-mono text-slate-500 hover:text-slate-900 bg-slate-100 px-2 py-1 rounded-md uppercase font-bold">Back</button>
                      </div>
                      <ParksPlaygroundsHub incidents={baseIncidents} />
                    </div>
                  )}

                  {simulatedTab === 'infrastructure' && (
                    <div className="px-5 py-4 space-y-5 animate-fadeIn">
                      <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                        <span className="text-xs font-mono font-black text-blue-600">INFRASTRUCTURE PORTAL</span>
                        <button onClick={() => setSimulatedTab('home')} className="text-[9px] font-mono text-slate-500 hover:text-slate-900 bg-slate-100 px-2 py-1 rounded-md uppercase font-bold">Back</button>
                      </div>
                      <PublicInfrastructureHub userCredits={userCredits} setUserCredits={setUserCredits} onRaiseIncident={handleRaiseInfrastructureIncident} />
                    </div>
                  )}

                  {simulatedTab === 'roads' && (
                    <div className="px-5 py-4 space-y-5 animate-fadeIn">
                      <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                        <span className="text-xs font-mono font-black text-amber-600">ROADS PORTAL</span>
                        <button onClick={() => setSimulatedTab('home')} className="text-[9px] font-mono text-slate-500 hover:text-slate-900 bg-slate-100 px-2 py-1 rounded-md uppercase font-bold">Back</button>
                      </div>
                      <RoadsPotholesHub incidents={baseIncidents} />
                    </div>
                  )}

                  {simulatedTab === 'lights' && (
                    <div className="px-5 py-4 space-y-5 animate-fadeIn">
                      <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                        <span className="text-xs font-mono font-black text-yellow-600">STREETLIGHTS PORTAL</span>
                        <button onClick={() => setSimulatedTab('home')} className="text-[9px] font-mono text-slate-500 hover:text-slate-900 bg-slate-100 px-2 py-1 rounded-md uppercase font-bold">Back</button>
                      </div>
                      <StreetlightsGridHub />
                    </div>
                  )}

                  {simulatedTab === 'waste' && (
                    <div className="px-5 py-4 space-y-5 animate-fadeIn">
                      <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                        <span className="text-xs font-mono font-black text-teal-600">WASTE PORTAL</span>
                        <button onClick={() => setSimulatedTab('home')} className="text-[9px] font-mono text-slate-500 hover:text-slate-900 bg-slate-100 px-2 py-1 rounded-md uppercase font-bold">Back</button>
                      </div>
                      <WasteManagementHub onOrganizeDrive={() => setSimulatedTab('cleanup')} incidents={incidents} onUpdateIncident={handleUpdateIncident} />
                    </div>
                  )}

                  {simulatedTab === 'ecology' && (
                    <div className="px-5 py-4 space-y-5 animate-fadeIn">
                      <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                        <span className="text-xs font-mono font-black text-green-600">ECOLOGY PORTAL</span>
                        <button onClick={() => setSimulatedTab('home')} className="text-[9px] font-mono text-slate-500 hover:text-slate-900 bg-slate-100 px-2 py-1 rounded-md uppercase font-bold">Back</button>
                      </div>
                      <GreeneryEcologyHub onOrganizeDrive={() => { setSimulatedTab('plantation'); setDriveCategory('Tree Plantation'); }} />
                    </div>
                  )}

                  {simulatedTab === 'cleanup' && (
                    <div className="w-full h-full bg-slate-50 animate-fadeIn overflow-y-auto">
                      {/* Premium Header */}
                      <div className="relative h-44 bg-teal-600 overflow-hidden shrink-0">
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.2),transparent)]" />
                        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10" />
                        <div className="relative h-full flex flex-col justify-end px-8 pb-8">
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                          >
                            <h1 className="text-2xl font-black text-white tracking-tight leading-none mb-2 uppercase">Clean-up Drive</h1>
                            <p className="text-teal-100/70 text-[10px] font-mono font-bold leading-relaxed uppercase tracking-[0.2em]">Neighborhood Hygiene Initiative</p>
                          </motion.div>
                        </div>
                        <button 
                          onClick={() => setSimulatedTab('waste')}
                          className="absolute top-6 left-6 p-2 bg-white/10 backdrop-blur-xl rounded-full text-white border border-white/20 hover:bg-white/20 transition-all active:scale-90"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                      </div>

                      {/* Content Container - No negative margin for congestion-free look */}
                      <div className="bg-white relative z-10 shadow-sm min-h-screen">
                        <WelfareSchedulerModal
                          isModal={false}
                          driveModalOpen={true}
                          setDriveModalOpen={() => setSimulatedTab('waste')}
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
                            handleCreateDrive(e);
                            setSimulatedTab('drives');
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {simulatedTab === 'plantation' && (
                    <PlantationDrivePortal
                      userCredits={userCredits}
                      setUserCredits={setUserCredits}
                      pendingDriveCredits={pendingDriveCredits}
                      setPendingDriveCredits={setPendingDriveCredits}
                      onBack={() => setSimulatedTab('ecology')}
                      onDriveCreated={() => setSimulatedTab('drives')}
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
                      handleCreateDrive={handleCreateDrive}
                      govRequestCount={incidents.filter(i => i.reportedBy === currentUserId && i.isTreePlantation && i.plantationType === 'government').length}
                      onPlantTree={handlePlantTree}
                    />
                  )}

                </div>

                {/* Simulated persistent bottom Android/iOS Navigation Dock inside phone */}
                <div className="absolute bottom-0 inset-x-0 bg-white border-t border-slate-150 py-2.5 px-3 flex items-center justify-around z-45">
                  <button onClick={() => setSimulatedTab('home')} className={`flex flex-col items-center justify-center ${simulatedTab === 'home' ? 'text-indigo-600 font-extrabold' : 'text-slate-400'}`}>
                    <Home className="w-4.5 h-4.5" />
                    <span className="text-[8px] mt-0.5">{t('Home')}</span>
                  </button>
                  <button onClick={() => setSimulatedTab('map')} className={`flex flex-col items-center justify-center ${simulatedTab === 'map' ? 'text-indigo-600 font-extrabold' : 'text-slate-400'}`}>
                    <Compass className="w-4.5 h-4.5" />
                    <span className="text-[8px] mt-0.5">{t('Map')}</span>
                  </button>
                  <button 
                    onClick={() => {
                      setSimulatedTab('report');
                    }}
                    className="w-9 h-9 bg-indigo-600 text-white rounded-full flex items-center justify-center shadow-md border-2 border-white -translate-y-2 cursor-pointer active:scale-95"
                  >
                    <Plus className="w-4.5 h-4.5 stroke-[2.5]" />
                  </button>
                  <button onClick={() => setSimulatedTab('hierarchy')} className={`flex flex-col items-center justify-center ${simulatedTab === 'hierarchy' ? 'text-indigo-600 font-extrabold' : 'text-slate-400'}`}>
                    <Shield className="w-4.5 h-4.5" />
                    <span className="text-[8px] mt-0.5">{t('Directory')}</span>
                  </button>
                  <button onClick={() => setSimulatedTab('settings')} className={`flex flex-col items-center justify-center ${simulatedTab === 'settings' ? 'text-indigo-600 font-extrabold' : 'text-slate-400'}`}>
                    <Settings className="w-4.5 h-4.5" />
                    <span className="text-[8px] mt-0.5">{t('Settings')}</span>
                  </button>
                </div>

                {/* Simulated Android Gestural bottom navigation pill */}
                <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-28 h-1 bg-slate-950 rounded-full z-50 pointer-events-none" />

                {/* AI Triage & Submission Success Modal for Android Simulator */}


              </div>
            </div>

            {/* Right Column: Educational Controls & Info Pane */}
            <div className="flex-1 space-y-6 text-left">
              <div>
                <span className="text-[10px] font-mono font-bold text-indigo-400 bg-indigo-950 border border-indigo-900 px-3 py-1 rounded-full uppercase tracking-widest">
                  Live Mobile Simulator
                </span>
                <h3 className="text-xl font-black text-white mt-3 tracking-tight">Android 14 Native Frame</h3>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  Experience the fully-interactive mobile layout built with strict safe-area constraints. Click any button or tab in the simulator to navigate pages and test responsiveness in real-time!
                </p>
              </div>

              {/* Spacing highlights */}
              <div className="space-y-3.5 bg-slate-950/40 border border-slate-800 p-5 rounded-2xl">
                <h4 className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Cpu className="w-4 h-4 text-emerald-500" /> Safe-Zone Implementation Specs
                </h4>
                
                <div className="space-y-2.5 text-xs text-slate-300">
                  <div>
                    <span className="font-mono text-slate-200 font-bold block">1. Notch &amp; Punch-Hole Safe Margin</span>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-normal">
                      The top padding dynamically respects <code className="text-indigo-400 font-mono">max(2rem, env(safe-area-inset-top))</code>. This pushes header controls safely below the physical hardware camera punch hole.
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-850">
                    <span className="font-mono text-slate-200 font-bold block">2. Navigation Pill Clearance Zone</span>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-normal">
                      The persistent bottom navigation bar uses <code className="text-indigo-400 font-mono">pb-[max(1.5rem, env(safe-area-inset-bottom))]</code>. This protects tab touch targets from overlapping with the Android system gestural pill.
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-850">
                    <span className="font-mono text-slate-200 font-bold block">3. Responsive Padding &amp; Density</span>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-normal">
                      Consistent vertical and horizontal margins (<code className="text-indigo-400 font-mono">px-6 space-y-6</code>) keep the screen completely uncongested and beautifully proportioned across both phone dimensions and tablet widths.
                    </p>
                  </div>
                </div>
              </div>

              {/* Simulator Action Shortcuts */}
              <div className="space-y-2.5">
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block pl-1">Jump to Simulator Tab</span>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => setSimulatedTab('home')} className={`px-3 py-1.5 rounded-xl font-bold text-xs cursor-pointer transition-colors ${simulatedTab === 'home' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>Home</button>
                  <button onClick={() => setSimulatedTab('map')} className={`px-3 py-1.5 rounded-xl font-bold text-xs cursor-pointer transition-colors ${simulatedTab === 'map' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>GIS Map</button>
                  <button onClick={() => setSimulatedTab('hierarchy')} className={`px-3 py-1.5 rounded-xl font-bold text-xs cursor-pointer transition-colors ${simulatedTab === 'hierarchy' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>Directory</button>
                  <button onClick={() => setSimulatedTab('water')} className={`px-3 py-1.5 rounded-xl font-bold text-xs cursor-pointer transition-colors ${simulatedTab === 'water' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>Water Portal</button>
                  <button onClick={() => setSimulatedTab('parks')} className={`px-3 py-1.5 rounded-xl font-bold text-xs cursor-pointer transition-colors ${simulatedTab === 'parks' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>Parks Hub</button>
                </div>
              </div>

              {/* Footer dismiss buttons */}
              <div className="flex items-center gap-3.5 pt-4 border-t border-slate-800">
                <button
                  onClick={() => setShowAndroidSimulator(false)}
                  className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-2xl cursor-pointer active:scale-95 transition-all uppercase"
                >
                  Close Simulator
                </button>
                <span className="text-[11px] text-slate-500 font-mono">Simulating Android v14 (API Level 34)</span>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Desktop-only Image Lightbox Overlay (Full Screen) */}
      {viewportMode === 'desktop' && (
        <AnimatePresence>
          {selectedImage && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedImage(null)}
              className="fixed inset-0 z-[100] bg-slate-900/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-12"
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="relative w-full max-w-5xl h-full flex items-center justify-center p-4 sm:p-12"
                onClick={(e) => e.stopPropagation()}
              >
                <img 
                  src={selectedImage} 
                  alt="Enlarged" 
                  className="max-w-full max-h-full object-contain rounded-[32px] shadow-2xl border-2 border-white/20" 
                />
                <button 
                  onClick={() => setSelectedImage(null)}
                  className="absolute top-4 right-4 sm:-top-4 sm:-right-4 bg-white text-slate-900 rounded-full p-2.5 shadow-xl hover:scale-110 transition-transform active:scale-95 z-[101]"
                >
                  <X className="w-6 h-6" />
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {/* Floating System-Wide Alerts Toast */}
      <AnimatePresence>
        {activeToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[150] w-11/12 max-w-md bg-slate-900/95 backdrop-blur-md text-white rounded-2xl shadow-2xl p-4 border border-slate-800 flex items-start gap-3.5"
          >
            <div className="p-2 bg-amber-500/25 text-amber-400 rounded-xl shrink-0 mt-0.5">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div className="flex-1 space-y-1">
              <h4 className="text-[9px] font-black uppercase tracking-widest text-amber-400">Drive Cancelled & Refunded</h4>
              <p className="text-xs font-bold leading-normal text-slate-100">{activeToast.message}</p>
              <div className="flex items-center gap-1.5 pt-1.5">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
                <span className="text-[8px] font-mono text-emerald-400 font-bold uppercase">All members notified via SMS/Push</span>
              </div>
            </div>
            <button
              onClick={() => setActiveToast(null)}
              className="p-1 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
