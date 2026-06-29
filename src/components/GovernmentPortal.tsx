import React, { useState, useEffect } from 'react';
import { Shield, Users, UserPlus, LogOut, Briefcase, Building2, Key, ChevronDown, X, AlertCircle, FileText, CheckCircle2, Landmark, Leaf, Languages, Loader2, Trash2, Smartphone, ZoomIn, ZoomOut, Trophy } from 'lucide-react';
import { GovernmentEmployee, CivicIncident, ActiveLayerType, WaterSchedule } from '../types';
import { IncidentMap } from './IncidentMap';
import { Leaderboard } from './Leaderboard';
import { db } from '../lib/firebase';
import { collection, doc, getDoc, getDocs, setDoc, query, where, onSnapshot, updateDoc, deleteDoc, deleteField } from 'firebase/firestore';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: any;
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      // Manual auth used here, but keeping structure for rules troubleshooting
      userId: 'manual-session'
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const GovernmentPortal: React.FC<{ onOpenSimulator?: () => void }> = ({ onOpenSimulator }) => {
  const isHindi = localStorage.getItem('appLanguage') === 'hi';
  const lh = (en: string, hi: string) => isHindi ? hi : en;

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const [translatedReports, setTranslatedReports] = useState<Record<string, { title: string; description: string; lang: 'hi' | 'en' }>>({});
  const [translatingId, setTranslatingId] = useState<string | null>(null);

  const [deletingEmployee, setDeletingEmployee] = useState<GovernmentEmployee | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const handlePermanentDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'employees', id));
      setShowDeleteModal(false);
      setDeletingEmployee(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `employees/${id}`);
    }
  };

  const handleVacatePosition = async (emp: GovernmentEmployee) => {
    try {
      const vacancyDate = new Date().toISOString();
      const deadline = new Date();
      deadline.setDate(deadline.getDate() + 15);
      
      await updateDoc(doc(db, 'employees', emp.id), {
        isVacant: true,
        vacancyDate: vacancyDate,
        replacementDeadline: deadline.toISOString(),
        name: 'VACANT POSITION',
        username: `vacant_${emp.id}`
      });
      setShowDeleteModal(false);
      setDeletingEmployee(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `employees/${emp.id}`);
    }
  };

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
    } catch (err) {
      console.error("Translation failed:", err);
    } finally {
      setTranslatingId(null);
    }
  };

  // Current user
  const [currentUser, setCurrentUser] = useState<GovernmentEmployee>({
    id: 'gov-001',
    username: 'gov',
    name: 'Director Sharma',
    designation: 'Chief Administrative Officer',
    department: 'Urban Development',
    canAssignSubordinates: true
  });

  const [allEmployees, setAllEmployees] = useState<GovernmentEmployee[]>([]);
  const [reports, setReports] = useState<CivicIncident[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [activePortalTab, setActivePortalTab] = useState<'hierarchy' | 'reports' | 'notifications' | 'settings' | 'home' | 'map' | 'leaderboard'>('home');
  const [activeLayer, setActiveLayer] = useState<ActiveLayerType>('All');
  const [mapSearch, setMapSearch] = useState('');
  const [mapScale, setMapScale] = useState(1);
  const [showCoordinatesOnMap, setShowCoordinatesOnMap] = useState({ x: 0, y: 0 });
  const [highlightedWard, setHighlightedWard] = useState<string | null>(null);
  const [selectedIncident, setSelectedIncident] = useState<CivicIncident | null>(null);
  const [creditRatio, setCreditRatio] = useState(10); // Default: 10 Credits = 1 Currency (e.g. INR)
  const [newSub, setNewSub] = useState({
    firstName: '',
    lastName: '',
    designation: '',
    department: '',
    canAssignSubordinates: false
  });

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [generatedCreds, setGeneratedCreds] = useState<{ u: string; p: string } | null>(null);
  const [reassigningEmployeeId, setReassigningEmployeeId] = useState<string | null>(null);
  const [portalZoom, setPortalZoom] = useState(1);
  const handlePortalZoomIn = () => setPortalZoom(prev => Math.min(prev + 0.1, 1.5));
  const handlePortalZoomOut = () => setPortalZoom(prev => Math.max(prev - 0.1, 0.5));

  // Water supply states
  const [waterSchedules, setWaterSchedules] = useState<WaterSchedule[]>([]);
  const [waterHeadForm, setWaterHeadForm] = useState<Record<string, { assignedOfficerId: string; tankLevel: number }>>({});
  const [waterTimingForm, setWaterTimingForm] = useState<Record<string, string>>({});

  // Change Password states
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [newPasswordVal, setNewPasswordVal] = useState('');
  const [changePasswordSuccess, setChangePasswordSuccess] = useState('');
  const [changePasswordError, setChangePasswordError] = useState('');

  // Real-time listener for water schedules in government portal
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
        // Pre-populate forms
        const headForm: Record<string, { assignedOfficerId: string; tankLevel: number }> = {};
        const timingForm: Record<string, string> = {};
        for (const item of list) {
          headForm[item.wardId] = {
            assignedOfficerId: item.assignedOfficerId || '',
            tankLevel: item.tankLevel || 0
          };
          timingForm[item.wardId] = item.timing || '';
        }
        setWaterHeadForm(headForm);
        setWaterTimingForm(timingForm);
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'water_schedules');
    });
    return () => unsubscribe();
  }, []);

  const isWaterHead = currentUser && 
    currentUser.department === 'Water & Sanitation' && 
    (currentUser.designation.toLowerCase().includes('head') || 
     currentUser.designation.toLowerCase().includes('senior water engineer') || 
     currentUser.designation.toLowerCase().includes('chief'));

  const isAssignedOfficer = currentUser && 
    waterSchedules.some(s => s.assignedOfficerId === currentUser.id);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPasswordVal.trim()) {
      setChangePasswordError('Password cannot be empty.');
      return;
    }
    setChangePasswordError('');
    setChangePasswordSuccess('');
    try {
      const userRef = doc(db, 'employees', currentUser.id);
      await updateDoc(userRef, { password: newPasswordVal.trim() });
      
      // Update local state and current password
      const updatedUser = { ...currentUser, password: newPasswordVal.trim() };
      setCurrentUser(updatedUser);
      setChangePasswordSuccess('Password updated successfully!');
      setNewPasswordVal('');
      setTimeout(() => {
        setShowChangePasswordModal(false);
        setChangePasswordSuccess('');
      }, 2000);
    } catch (err) {
      console.error(err);
      setChangePasswordError('Failed to update password in database.');
    }
  };

  const handleAssignOfficer = async (wardId: 'Ward A' | 'Ward B' | 'Ward C' | 'Ward D', officerId: string) => {
    try {
      const officer = allEmployees.find(e => e.id === officerId);
      const officerName = officer ? officer.name : 'Unassigned';
      
      const docRef = doc(db, 'water_schedules', wardId);
      await updateDoc(docRef, {
        assignedOfficerId: officerId,
        assignedOfficerName: officerName,
        updatedAt: new Date().toISOString()
      });
      alert(`Responsibility for ${wardId} assigned successfully to ${officerName}!`);
    } catch (err) {
      console.error(err);
      alert('Failed to update officer assignment.');
    }
  };

  const handleUpdateTankLevel = async (wardId: 'Ward A' | 'Ward B' | 'Ward C' | 'Ward D', level: number) => {
    try {
      if (level < 0 || level > 100 || isNaN(level)) {
        alert('Water percentage must be between 0 and 100.');
        return;
      }
      const docRef = doc(db, 'water_schedules', wardId);
      await updateDoc(docRef, {
        tankLevel: level,
        updatedAt: new Date().toISOString()
      });
      alert(`Water tank level for ${wardId} updated to ${level}% successfully!`);
    } catch (err) {
      console.error(err);
      alert('Failed to update tank level.');
    }
  };

  const handleUpdateWaterTiming = async (wardId: 'Ward A' | 'Ward B' | 'Ward C' | 'Ward D', timing: string) => {
    try {
      if (!timing.trim()) {
        alert('Please specify the timing.');
        return;
      }
      const docRef = doc(db, 'water_schedules', wardId);
      await updateDoc(docRef, {
        timing: timing.trim(),
        updatedAt: new Date().toISOString()
      });
      alert(`Water supply timing for ${wardId} updated to "${timing}" successfully!`);
    } catch (err) {
      console.error(err);
      alert('Failed to update water timing.');
    }
  };

  // Load all notifications from Firestore
  useEffect(() => {
    const notifsRef = collection(db, 'notifications');
    const unsubscribe = onSnapshot(notifsRef, (snapshot) => {
      const list = snapshot.docs.map(doc => doc.data());
      list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      setNotifications(list);
    }, (err) => {
      console.error('Error listening to notifications', err);
    });
    return () => unsubscribe();
  }, []);

  // Load all employees and ensure default ones exist
  useEffect(() => {
    const employeesRef = collection(db, 'employees');
    
    const unsubscribe = onSnapshot(employeesRef, (snapshot) => {
      const list = snapshot.docs.map(doc => doc.data() as GovernmentEmployee);
      setAllEmployees(list);
      setIsLoading(false);

      // Seed if empty or missing defaults or missing Rahul Rastogi (One-time check)
      const hasRahul = list.some(e => e.username === 'rahul.rastogi62');
      if (list.length < 5 || !hasRahul) {
        seedDefaults();
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'employees');
    });

    return () => unsubscribe();
  }, []);

  // Load all reports from Firestore
  useEffect(() => {
    const reportsRef = collection(db, 'reports');
    const unsubscribe = onSnapshot(reportsRef, (snapshot) => {
      const list = snapshot.docs.map(doc => doc.data() as CivicIncident);
      // Filter out specific dummy/test logs
      const isDummyId = (id: string) => {
        const dummyPatterns = ['INC-2026-E-DUMMY', 'INC-2026-FINAL-VERIFY', 'INC-2026-COMMUNITY-TRUST', 'INC-2026-I', 'INC-H2O', 'INC-2026-R', 'INC-2026-TREE'];
        return dummyPatterns.some(p => id.startsWith(p));
      };
      const filtered = list.filter(r => !isDummyId(r.id));
      setReports(filtered);
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'reports');
    });
    return () => unsubscribe();
  }, []);

  const seedDefaults = async () => {
    const defaults = [
      {
        id: 'gov-001',
        username: 'gov',
        password: '1234',
        name: 'Director Sharma',
        designation: 'Chief Administrative Officer',
        department: 'Urban Development',
        reputationPoints: 1250
      },
      {
        id: 'emp-999',
        username: 'rahul.verma',
        password: '5678',
        name: 'Rahul Verma',
        designation: 'Ward Inspector',
        department: 'Urban Development',
        reportsTo: 'gov-001',
        reputationPoints: 450
      },
      {
        id: 'emp-rahul',
        username: 'rahul.rastogi62',
        password: 'bdkqhpt7',
        name: 'Rahul Rastogi',
        designation: 'Water Supply Officer',
        department: 'Water & Sanitation',
        reportsTo: 'emp-101',
        ward: 'Ward A',
        performanceScore: 40,
        reputationPoints: 320
      },
      {
        id: 'emp-101',
        username: 'robert.chen',
        password: 'password101',
        name: 'Robert Chen',
        designation: 'Senior Water Engineer',
        department: 'Water & Sanitation',
        reportsTo: 'gov-001',
        ward: 'Ward A',
        performanceScore: 38,
        reputationPoints: 890
      },
      {
        id: 'emp-102',
        username: 'sarah.miller',
        password: 'password102',
        name: 'Sarah Miller',
        designation: 'Waste Collection Lead',
        department: 'Waste Management',
        reportsTo: 'gov-001',
        ward: 'Ward B',
        performanceScore: 42,
        reputationPoints: 760
      },
      {
        id: 'emp-103',
        username: 'james.wilson',
        password: 'password103',
        name: 'James Wilson',
        designation: 'Road Maintenance Officer',
        department: 'Roads & Infrastructure',
        reportsTo: 'gov-001',
        ward: 'Ward C',
        performanceScore: 45,
        reputationPoints: 910
      },
      {
        id: 'emp-104',
        username: 'emily.blunt',
        password: 'password104',
        name: 'Emily Blunt',
        designation: 'Public Safety Supervisor',
        department: 'Public Safety',
        reportsTo: 'gov-001',
        ward: 'Ward D',
        performanceScore: 32
      },
      {
        id: 'emp-105',
        username: 'david.gandy',
        password: 'password105',
        name: 'David Gandy',
        designation: 'Greenery Field Assistant',
        department: 'Ecology & Parks',
        reportsTo: 'gov-001',
        ward: 'Ward A',
        performanceScore: 29
      },
      {
        id: 'emp-106',
        username: 'michael.ross',
        password: 'password106',
        name: 'Michael Ross',
        designation: 'Pothole Inspection Agent',
        department: 'Roads & Infrastructure',
        reportsTo: 'gov-001',
        ward: 'Ward B',
        performanceScore: 48
      }
    ];

    for (const emp of defaults) {
      try {
        await setDoc(doc(db, 'employees', emp.id), emp);
      } catch (err) {
        console.error('Seed error:', err);
      }
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    const inputUser = username.trim().toLowerCase();
    const inputPass = password.trim();
    const inputPassLower = inputPass.toLowerCase();

    // Support "gov 1234" as a combined shortcut in either field or separately
    if (
      inputUser === 'gov 1234' || 
      inputPassLower === 'gov 1234' || 
      (inputUser === 'gov' && inputPass === '1234') ||
      (inputUser === '1234' && inputPass === 'gov')
    ) {
      const govUser = allEmployees.find(s => s.username === 'gov') || {
        id: 'gov-001',
        username: 'gov',
        name: 'Director Sharma',
        designation: 'Chief Administrative Officer',
        department: 'Urban Development',
        canAssignSubordinates: true
      };
      setCurrentUser(govUser as GovernmentEmployee);
      setIsLoggedIn(true);
      setActivePortalTab('home');
      setError('');
      return;
    }

    // Check if the username exists at all (helps with debugging)
    const userExists = allEmployees.find(s => s.username && s.username.toLowerCase() === inputUser);
    
    if (!userExists) {
      setError(`Username "${username}" not found. If this is a newly registered subordinate, ensure you copied the exact username.`);
      return;
    }

    // Check password (both exact case-sensitive match and lowercase fallback)
    const userMatch = allEmployees.find(s => 
      s.username && 
      s.username.toLowerCase() === inputUser && 
      s.password && 
      (s.password === inputPass || s.password.toLowerCase() === inputPassLower)
    );
    
    if (userMatch) {
      setCurrentUser(userMatch);
      setIsLoggedIn(true);
      setError('');
    } else {
      setError('Incorrect password. Please try again or ask the registering authority to re-assign/verify your credentials.');
    }
  };

  const addSubordinate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSub.firstName || !newSub.lastName || !newSub.designation || !newSub.department) return;

    const fullName = `${newSub.firstName} ${newSub.lastName}`;
    const id = `emp-${Math.floor(Math.random() * 10000)}`;
    const autoUsername = newSub.firstName.toLowerCase() + "." + newSub.lastName.toLowerCase() + Math.floor(Math.random() * 100);
    const autoPassword = Math.random().toString(36).slice(-8);

    const updateData: any = {
      username: autoUsername,
      password: autoPassword,
      name: fullName,
      designation: newSub.designation,
      department: newSub.department,
      canAssignSubordinates: newSub.canAssignSubordinates,
      isVacant: false,
      vacancyDate: deleteField(),
      replacementDeadline: deleteField()
    };

    const createData: any = {
      username: autoUsername,
      password: autoPassword,
      name: fullName,
      designation: newSub.designation,
      department: newSub.department,
      canAssignSubordinates: newSub.canAssignSubordinates,
      isVacant: false
    };

    try {
      if (reassigningEmployeeId) {
        await updateDoc(doc(db, 'employees', reassigningEmployeeId), updateData);
      } else {
        const id = `emp-${Math.floor(Math.random() * 10000)}`;
        await setDoc(doc(db, 'employees', id), {
          ...createData,
          id,
          reportsTo: currentUser.id
        } as GovernmentEmployee);
      }
      
      setGeneratedCreds({ u: autoUsername, p: autoPassword });
      setNewSub({ firstName: '', lastName: '', designation: '', department: '', canAssignSubordinates: false });
      setIsSidebarOpen(false);
      setReassigningEmployeeId(null);
    } catch (err) {
      handleFirestoreError(err, reassigningEmployeeId ? OperationType.UPDATE : OperationType.CREATE, `employees/${reassigningEmployeeId || 'new'}`);
    }
  };

  // Derive only subordinates for the current logged in user
  const currentSubordinates = allEmployees.filter(emp => emp.reportsTo === currentUser.id);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Loading Records...</p>
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 font-sans">
        <div className="w-full max-w-md bg-white rounded-[32px] shadow-2xl p-10 border border-slate-100 animate-fadeIn">
          <div className="flex justify-center mb-8">
            <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
              <Shield className="w-8 h-8" />
            </div>
          </div>
          
          <h1 className="text-2xl font-black text-center text-slate-900 mb-2">Government Portal</h1>
          <p className="text-sm text-slate-500 text-center mb-8 font-medium">Secure Administrative Access</p>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 mb-2 block">Username</label>
              <input 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none"
                placeholder="Enter gov username"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 mb-2 block">Password</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none"
                placeholder="••••••••"
              />
            </div>
            {error && <p className="text-xs text-rose-500 font-bold text-center">{error}</p>}
            <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-indigo-200 cursor-pointer">
              Sign In
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col">
      {/* Top Navigation Bar */}
      <div className="bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-md">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <span className="font-black text-slate-900 tracking-tight block leading-none">GOV.PORTAL</span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Administrative Control</span>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3 pr-6 border-r border-slate-100">
            <div className="text-right">
              <h4 className="text-xs font-black text-slate-900 leading-none mb-1">{currentUser.name}</h4>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{currentUser.designation}</p>
              {currentUser.department && (
                <p className="text-[8px] font-bold text-indigo-500 uppercase tracking-wider mt-0.5">{currentUser.department}</p>
              )}
            </div>
            <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-600 font-bold">
              {currentUser.name[0]}
            </div>
          </div>

          <button 
            onClick={() => setActivePortalTab('home')}
            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activePortalTab === 'home' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
          >
            {lh('Home', 'होम')}
          </button>
          <button 
            onClick={() => setActivePortalTab('hierarchy')}
            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activePortalTab === 'hierarchy' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
          >
            {lh('Hierarchy', 'पदानुक्रम')}
          </button>
          <button 
            onClick={() => setActivePortalTab('reports')}
            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activePortalTab === 'reports' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
          >
            {lh('Verified Reports', 'सत्यापित रिपोर्ट')}
          </button>
          <button 
            onClick={() => setActivePortalTab('leaderboard')}
            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-1.5 ${activePortalTab === 'leaderboard' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <Trophy className="w-3 h-3" />
            {lh('Leaderboard', 'लीडरबोर्ड')}
          </button>
          <button 
            onClick={() => setActivePortalTab('notifications')}
            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-1.5 ${activePortalTab === 'notifications' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
          >
            {lh('Retraction Alerts', 'वापसी अलर्ट')}
            {notifications.length > 0 && (
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
            )}
          </button>
          <button 
            onClick={() => setActivePortalTab('settings')}
            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activePortalTab === 'settings' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
          >
            {lh('Economy Config', 'अर्थव्यवस्था विन्यास')}
          </button>
          {onOpenSimulator && (
            <button 
              onClick={onOpenSimulator}
              className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-2 px-4 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer ml-4 shadow-sm"
            >
              <Smartphone className="w-4 h-4 text-emerald-400 animate-pulse" /> Simulate App
            </button>
          )}
          <button 
            onClick={() => setShowChangePasswordModal(true)}
            className="p-2 text-slate-400 hover:text-indigo-600 transition-colors ml-2"
            title="Change Password"
          >
            <Key className="w-5 h-5" />
          </button>
          <button 
            onClick={() => setIsLoggedIn(false)}
            className="p-2 text-slate-400 hover:text-rose-500 transition-colors ml-2"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 overflow-auto bg-[#fdfdfd] relative">
        {/* Telemetry banner removed per user request to eliminate logs */}
        {notifications.length > 0 && false && (
          <div className="bg-rose-50 border-b border-rose-100 px-12 py-3.5 flex items-center justify-between text-rose-900 font-medium text-xs animate-slideDown">
            <div className="flex items-center gap-2.5">
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
              </span>
              <span>
                <strong>System Alerts:</strong> Citizen retraction activity detected. Real-time telemetry has updated assigned officer queues.
              </span>
            </div>
            <button 
              onClick={() => setActivePortalTab('notifications')}
              className="text-[10px] font-black uppercase tracking-wider text-rose-600 hover:text-rose-800 transition-colors"
            >
              View Telemetry Log →
            </button>
          </div>
        )}

          {activePortalTab === 'home' && (
            <div className="p-12 max-w-7xl mx-auto space-y-12 animate-fadeIn">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-3xl font-black text-slate-900 leading-tight tracking-tight">Master Control Dashboard</h2>
                  <p className="text-sm text-slate-500 font-medium">System-wide overview of municipal operations and citizen trust metrics</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="px-4 py-2 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-100">
                    System Live
                  </div>
                  <div className="px-4 py-2 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-indigo-100">
                    AI Audits Active
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="bg-white border border-slate-200 p-8 rounded-[32px] shadow-sm flex flex-col justify-between">
                  <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center mb-4">
                    <Trophy className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Reputation Points</h4>
                    <span className="text-3xl font-black text-slate-900 tracking-tighter">{currentUser.reputationPoints || 0}</span>
                  </div>
                </div>
                <div className="bg-white border border-slate-200 p-8 rounded-[32px] shadow-sm flex flex-col justify-between">
                  <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mb-4">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Reports</h4>
                    <span className="text-3xl font-black text-slate-900 tracking-tighter">{reports.length}</span>
                  </div>
                </div>
                <div className="bg-white border border-slate-200 p-8 rounded-[32px] shadow-sm flex flex-col justify-between">
                  <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mb-4">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Staff Strength</h4>
                    <span className="text-3xl font-black text-slate-900 tracking-tighter">
                      {allEmployees.filter(e => !e.isVacant).length}
                      {allEmployees.some(e => e.isVacant) && (
                        <span className="text-sm text-amber-500 ml-2">({allEmployees.filter(e => e.isVacant).length} Vacant)</span>
                      )}
                    </span>
                  </div>
                </div>
                <div className="bg-white border border-slate-200 p-8 rounded-[32px] shadow-sm flex flex-col justify-between">
                  <div className="w-10 h-10 bg-rose-50 text-rose-600 rounded-xl flex items-center justify-center mb-4">
                    <AlertCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Active Alerts</h4>
                    <span className="text-3xl font-black text-slate-900 tracking-tighter">{notifications.length}</span>
                  </div>
                </div>
                <div className="bg-white border border-slate-200 p-8 rounded-[32px] shadow-sm flex flex-col justify-between">
                  <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mb-4">
                    <Landmark className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Credit Multiplier</h4>
                    <span className="text-3xl font-black text-slate-900 tracking-tighter">1:{creditRatio}</span>
                  </div>
                </div>
                <div className="bg-white border border-slate-200 p-8 rounded-[32px] shadow-sm flex flex-col justify-between">
                  <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center mb-4">
                    <Trophy className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Reputation Points</h4>
                    <span className="text-3xl font-black text-slate-900 tracking-tighter">{currentUser.reputationPoints || 0}</span>
                  </div>
                </div>
              </div>

              {/* Water Supply Head Administration Panel */}
              {isWaterHead && (
                <div className="bg-white border border-indigo-200 rounded-[40px] p-10 shadow-sm relative overflow-hidden animate-fadeIn">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full blur-3xl -mr-10 -mt-10" />
                  <div className="flex items-center gap-4 mb-8 relative z-10">
                    <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
                      <Building2 className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-slate-900">Water Supply Head Administration</h3>
                      <p className="text-xs text-slate-500 font-medium">Assign ward-wise water release timing duties (up to 4 times) & update storage tank percentages</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
                    {['Ward A', 'Ward B', 'Ward C', 'Ward D'].map((wardId) => {
                      const wardSchedule = waterSchedules.find(s => s.wardId === wardId);
                      return (
                        <div key={wardId} className="bg-slate-50 border border-slate-100 rounded-3xl p-6 space-y-5">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-black text-slate-900">{wardId}</span>
                            <span className="text-[10px] font-mono font-black text-indigo-600 uppercase tracking-widest bg-indigo-50 px-3 py-1 rounded-full">
                              Active Status
                            </span>
                          </div>

                          <div className="space-y-4">
                            <div>
                              <label className="text-[9px] font-mono font-black text-slate-400 uppercase tracking-widest block mb-2">Assign Duty Officer</label>
                              <select 
                                value={waterHeadForm[wardId]?.assignedOfficerId || ''}
                                onChange={(e) => handleAssignOfficer(wardId as any, e.target.value)}
                                className="w-full bg-white border border-slate-200 rounded-2xl px-4 py-3 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                              >
                                <option value="">-- Select Officer --</option>
                                {allEmployees.filter(e => e.department === 'Water & Sanitation' && e.username !== 'robert.chen').map(e => (
                                  <option key={e.id} value={e.id}>{e.name} ({e.designation})</option>
                                ))}
                              </select>
                              {wardSchedule?.assignedOfficerName && (
                                <p className="text-[10px] text-slate-500 font-medium mt-1.5 pl-1">
                                  Currently assigned to: <span className="text-indigo-600 font-bold">{wardSchedule.assignedOfficerName}</span>
                                </p>
                              )}
                            </div>

                            <div>
                              <label className="text-[9px] font-mono font-black text-slate-400 uppercase tracking-widest block mb-2">Ward Tank Percentage</label>
                              <div className="flex items-center gap-3">
                                <div className="flex-1 relative">
                                  <input 
                                    type="number" 
                                    min="0" 
                                    max="100"
                                    value={waterHeadForm[wardId]?.tankLevel ?? 0}
                                    onChange={(e) => {
                                      const val = Number(e.target.value);
                                      setWaterHeadForm(prev => ({
                                        ...prev,
                                        [wardId]: { ...prev[wardId], tankLevel: val }
                                      }));
                                    }}
                                    className="w-full bg-white border border-slate-200 rounded-2xl pl-4 pr-8 py-3 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                                  />
                                  <span className="absolute right-3.5 top-3.5 text-xs text-slate-400 font-bold">%</span>
                                </div>
                                <button 
                                  onClick={() => handleUpdateTankLevel(wardId as any, waterHeadForm[wardId]?.tankLevel || 0)}
                                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black uppercase px-6 py-3 rounded-2xl cursor-pointer transition-colors"
                                >
                                  Update Tank
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Water Timing Controller Panel */}
              {(isAssignedOfficer || isWaterHead) && (
                <div className="bg-white border border-emerald-200 rounded-[40px] p-10 shadow-sm relative overflow-hidden animate-fadeIn">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-full blur-3xl -mr-10 -mt-10" />
                  <div className="flex items-center gap-4 mb-8 relative z-10">
                    <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600">
                      <Key className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-slate-900">Water Timing Duty Panel</h3>
                      <p className="text-xs text-slate-500 font-medium">Update timing details for your assigned ward neighborhood(s)</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
                    {waterSchedules.filter(s => isWaterHead || s.assignedOfficerId === currentUser?.id).map((ward) => {
                      return (
                        <div key={ward.wardId} className="bg-slate-50 border border-slate-100 rounded-3xl p-6 space-y-5">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-black text-slate-900">{ward.wardId}</span>
                            <span className="text-[10px] font-mono font-black text-emerald-600 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-full">
                              My Assigned Duty
                            </span>
                          </div>

                          <div className="space-y-4">
                            <div>
                              <label className="text-[9px] font-mono font-black text-slate-400 uppercase tracking-widest block mb-2">Configure Supply Timing</label>
                              <div className="flex gap-3">
                                <input 
                                  type="text" 
                                  placeholder="e.g. 07:00 AM - 09:30 AM"
                                  value={waterTimingForm[ward.wardId] || ''}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setWaterTimingForm(prev => ({
                                      ...prev,
                                      [ward.wardId]: val
                                    }));
                                  }}
                                  className="flex-1 bg-white border border-slate-200 rounded-2xl px-4 py-3 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                                />
                                <button 
                                  onClick={() => handleUpdateWaterTiming(ward.wardId, waterTimingForm[ward.wardId] || '')}
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black uppercase px-6 py-3 rounded-2xl cursor-pointer transition-colors"
                                >
                                  Save Timing
                                </button>
                              </div>
                              <p className="text-[10px] text-slate-400 font-medium mt-1.5 pl-1">
                                Current Timing: <span className="text-slate-700 font-bold">{ward.timing || 'Not scheduled yet'}</span>
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                  <div className="bg-white border border-slate-200 rounded-[40px] p-8 shadow-sm overflow-hidden relative">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50/50 rounded-full blur-3xl -mr-20 -mt-20" />
                    <h3 className="text-lg font-black text-slate-900 mb-6 relative z-10">Real-time Verified Reports</h3>
                    <div className="space-y-4 relative z-10 max-h-[400px] overflow-y-auto pr-2 scrollbar-none">
                      {reports.length === 0 ? (
                        <div className="text-center py-12">
                          <p className="text-xs text-slate-400 font-medium">No active reports in system buffer.</p>
                        </div>
                      ) : (
                        reports.map(report => (
                          <div key={report.id} className="p-5 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-between hover:bg-slate-100 transition-colors">
                            <div className="flex items-center gap-4">
                              <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold ${report.status === 'Resolved' ? 'bg-emerald-500' : 'bg-indigo-500'}`}>
                                {report.category[0]}
                              </div>
                              <div>
                                <h5 className="text-sm font-black text-slate-900 tracking-tight">{report.title}</h5>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{report.location} • {report.category}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${report.status === 'Resolved' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                                {report.status}
                              </span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="bg-slate-900 rounded-[40px] p-8 text-white shadow-2xl relative overflow-hidden h-full">
                    <div className="absolute bottom-0 right-0 w-48 h-48 bg-indigo-500/20 rounded-full blur-3xl -mr-12 -mb-12" />
                    <h3 className="text-lg font-black tracking-tight mb-6">Quick Actions</h3>
                    <div className="space-y-4 relative z-10">
                      <button 
                        onClick={() => setActivePortalTab('hierarchy')}
                        className="w-full p-6 bg-white/10 border border-white/10 rounded-2xl flex items-center gap-4 hover:bg-white/15 transition-all text-left"
                      >
                        <Users className="w-5 h-5 text-indigo-400" />
                        <div>
                          <p className="text-xs font-black uppercase tracking-wider">Manage Staff</p>
                          <p className="text-[9px] text-slate-400">Add/Update municipal hierarchy</p>
                        </div>
                      </button>
                      <button 
                        onClick={() => setActivePortalTab('settings')}
                        className="w-full p-6 bg-white/10 border border-white/10 rounded-2xl flex items-center gap-4 hover:bg-white/15 transition-all text-left"
                      >
                        <Landmark className="w-5 h-5 text-indigo-400" />
                        <div>
                          <p className="text-xs font-black uppercase tracking-wider">Economy Config</p>
                          <p className="text-[9px] text-slate-400">Set credit exchange rates</p>
                        </div>
                      </button>
                      <button 
                        onClick={() => alert("Master Broadcast Sent: System status nominal.")}
                        className="w-full p-6 bg-indigo-600 rounded-2xl flex items-center gap-4 hover:bg-indigo-700 transition-all text-left shadow-lg"
                      >
                        <Shield className="w-5 h-5 text-white" />
                        <div>
                          <p className="text-xs font-black uppercase tracking-wider text-white">System Sync</p>
                          <p className="text-[9px] text-indigo-200">Force AI audit refresh</p>
                        </div>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}


          {activePortalTab === 'map' && (
            <div className="p-12 max-w-7xl mx-auto animate-fadeIn">
               <div className="bg-white rounded-[40px] border border-slate-200 p-8 shadow-sm h-[600px] overflow-hidden">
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
                    filteredIncidents={reports}
                    selectedIncident={selectedIncident}
                    setSelectedIncident={setSelectedIncident}
                    handleMapClick={() => {}}
                    resolveIncident={async (id) => {}}
                    deleteIncident={async (id) => {}}
                 />
               </div>
            </div>
          )}

          {activePortalTab === 'settings' && (
            <div className="p-12 max-w-6xl mx-auto space-y-8 animate-fadeIn">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
                  <Landmark className="w-7 h-7" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-slate-900 leading-tight">Economic Administration</h2>
                  <p className="text-xs text-slate-500 font-medium">Configure credit-to-currency ratios and ecological exchange rates</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white border border-slate-200 rounded-[40px] p-10 shadow-sm relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full blur-3xl -mr-10 -mt-10" />
                  
                  <div className="flex items-center gap-4 mb-8 relative z-10">
                    <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
                      <Briefcase className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-slate-900">Currency Exchange</h4>
                      <p className="text-[10px] text-slate-400 font-mono">Credit to Monetary Unit Conversion</p>
                    </div>
                  </div>

                  <div className="space-y-6 relative z-10">
                    <div>
                      <label className="text-[10px] font-mono font-black text-slate-400 uppercase tracking-widest block mb-3">Rate: Credits per 1 Unit Currency</label>
                      <div className="flex items-center gap-4">
                        <input 
                          type="number"
                          value={creditRatio}
                          onChange={(e) => setCreditRatio(Number(e.target.value))}
                          className="flex-1 bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 text-lg font-black text-slate-900 focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                        />
                      </div>
                    </div>
                    
                    <div className="p-6 bg-slate-50 rounded-[28px] border border-slate-100 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Projection</span>
                        <span className="text-[10px] font-mono font-black text-indigo-600 uppercase">Live Calculator</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="flex-1 text-center">
                          <span className="text-2xl font-black text-slate-900">--</span>
                          <p className="text-[8px] font-bold text-slate-400 uppercase">{lh('Credits', 'क्रेडिट')}</p>
                        </div>
                        <div className="text-slate-300 font-black">→</div>
                        <div className="flex-1 text-center">
                          <span className="text-2xl font-black text-indigo-600">--</span>
                          <p className="text-[8px] font-bold text-slate-400 uppercase">{lh('Currency', 'मुद्रा')}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-[40px] p-10 shadow-sm relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-full blur-3xl -mr-10 -mt-10" />
                  
                  <div className="flex items-center gap-4 mb-8 relative z-10">
                    <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600">
                      <Leaf className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-slate-900">Ecological Parity</h4>
                      <p className="text-[10px] text-slate-400 font-mono">Tree Plantation Exchange Rate</p>
                    </div>
                  </div>

              <div className="space-y-6 relative z-10">
                <div className="p-6 bg-emerald-50/50 rounded-[28px] border border-emerald-100 flex items-center justify-center gap-8">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-emerald-100 flex items-center justify-center text-emerald-600 mb-2">
                      <Leaf className="w-8 h-8" />
                    </div>
                    <span className="text-xl font-black text-slate-900">--</span>
                    <p className="text-[8px] font-bold text-slate-400 uppercase">{lh('Trees', 'पेड़')}</p>
                  </div>
                  <div className="text-emerald-300 text-2xl font-black">=</div>
                  <div className="text-center">
                    <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-emerald-100 flex items-center justify-center text-emerald-600 mb-2">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <span className="text-xl font-black text-slate-900">--</span>
                    <p className="text-[8px] font-bold text-slate-400 uppercase">{lh('Credits', 'क्रेडिट')}</p>
                  </div>
                </div>
                
                <div className="bg-white border border-slate-100 p-5 rounded-2xl">
                  <h5 className="text-[10px] font-black text-slate-900 uppercase mb-2">{lh('Policy Status', 'नीति की स्थिति')}</h5>
                  <p className="text-[10px] text-slate-500 leading-relaxed italic">
                    {lh('Environmental reward rates are pending synchronization with the Ministry of Ecology.', 'पर्यावरण पुरस्कार दरें पारिस्थितिकी मंत्रालय के साथ सिंक्रनाइज़ेशन की प्रतीक्षा कर रही हैं।')}
                  </p>
                </div>
              </div>
                </div>
              </div>

              <div className="bg-slate-900 rounded-[40px] p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-20 -mt-20" />
                <div className="flex items-center gap-6 relative z-10">
                  <div className="w-14 h-14 bg-white/10 rounded-2xl backdrop-blur-xl flex items-center justify-center border border-white/20">
                    <FileText className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h4 className="text-lg font-black tracking-tight">Economic Broadcast</h4>
                    <p className="text-xs text-slate-400 font-medium">Notify all ward citizens of the new currency ratio</p>
                  </div>
                </div>
                <button 
                  onClick={() => alert(`Economy Broadcast Dispatched: Ratio set to ${creditRatio}:1`)}
                  className="bg-white text-slate-900 font-black text-[11px] uppercase tracking-widest px-8 py-4 rounded-2xl hover:bg-slate-100 transition-all active:scale-95 shadow-xl relative z-10 cursor-pointer"
                >
                  Sync Economy Data
                </button>
              </div>

              {/* Reset System Logs - Dedicated Action */}
              <div className="bg-rose-50 border border-rose-100 rounded-[40px] p-10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm relative overflow-hidden">
                <div className="flex items-center gap-6">
                  <div className="w-14 h-14 bg-rose-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
                    <Trash2 className="w-7 h-7" />
                  </div>
                  <div>
                    <h4 className="text-lg font-black text-slate-900 tracking-tight">Factory Reset System Logs</h4>
                    <p className="text-xs text-slate-500 font-medium">Permanently clear all citizen reports, telemetry logs, and community verifications from the cloud.</p>
                  </div>
                </div>
                <button 
                  onClick={async () => {
                    if (confirm("CRITICAL ACTION: Permanently clear ALL cloud reports and telemetry logs? This cannot be undone.")) {
                      try {
                        const reportsSnap = await getDocs(collection(db, 'reports'));
                        for (const d of reportsSnap.docs) await deleteDoc(doc(db, 'reports', d.id));
                        
                        const notifsSnap = await getDocs(collection(db, 'notifications'));
                        for (const d of notifsSnap.docs) await deleteDoc(doc(db, 'notifications', d.id));
                        
                        alert("Cloud database successfully cleared.");
                      } catch (err) {
                        alert("Error clearing database: " + err.message);
                      }
                    }
                  }}
                  className="bg-rose-600 text-white font-black text-[11px] uppercase tracking-widest px-8 py-4 rounded-2xl hover:bg-rose-700 transition-all active:scale-95 shadow-xl cursor-pointer"
                >
                  Clear All System Logs
                </button>
              </div>
            </div>
          )}

          {activePortalTab === 'leaderboard' && (
          <div className="p-12 max-w-5xl mx-auto">
            <Leaderboard employees={allEmployees} currentEmployee={currentUser} />
          </div>
        )}

        {activePortalTab === 'hierarchy' && (
            <div className="p-12 max-w-4xl mx-auto flex flex-col items-center w-full">
              <div className="mb-4 w-full flex justify-between items-end">
                <div>
                  <h2 className="text-xl font-black text-slate-900 text-center mb-1">Hierarchy Map</h2>
                  <p className="text-xs text-slate-500 text-center font-medium">Define your department structure</p>
                </div>
                <div className="flex gap-2 bg-white p-1 rounded-2xl border border-slate-200 shadow-sm">
                   <button onClick={handlePortalZoomOut} className="p-2 hover:bg-slate-100 rounded-xl"><ZoomOut className="w-4 h-4 text-slate-600" /></button>
                   <button onClick={handlePortalZoomIn} className="p-2 hover:bg-slate-100 rounded-xl"><ZoomIn className="w-4 h-4 text-slate-600" /></button>
                </div>
              </div>

            {/* Root Node: Supervisor (Current User) */}
            <div className="relative flex flex-col items-center" style={{ transform: `scale(${portalZoom})`, transformOrigin: 'top center' }}>
              <div className="w-64 bg-white border-2 border-indigo-600 rounded-2xl p-6 shadow-xl shadow-indigo-100 relative z-10">
                <div className="space-y-1">
                  <div className="flex flex-col">
                    <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest">Name</span>
                    <span className="text-sm font-black text-slate-900">{currentUser.name}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest">Desg</span>
                    <span className="text-xs font-bold text-slate-600">{currentUser.designation}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest">Dept</span>
                    <span className="text-xs font-bold text-slate-600">{currentUser.department}</span>
                  </div>
                </div>
                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center text-white border-4 border-white">
                  <ChevronDown className="w-3 h-3" />
                </div>
              </div>

              {/* Main Vertical Line */}
              <div className="w-0.5 h-12 bg-indigo-200"></div>

              {/* Subordinates Row */}
              <div className="relative">
                {/* Horizontal Connector Line */}
                {currentSubordinates.length > 1 && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 h-0.5 bg-indigo-100" 
                       style={{ width: `calc(100% - 16rem)` }}></div>
                )}

                <div className="flex gap-8 justify-center items-start pt-0">
                  {currentSubordinates.map((sub) => (
                    <div key={sub.id} className="relative flex flex-col items-center group">
                      {/* Vertical line to node */}
                      <div className="w-0.5 h-8 bg-indigo-100"></div>
                      
                      <div 
                        onClick={() => {
                          if (sub.isVacant) {
                            setReassigningEmployeeId(sub.id);
                            setNewSub({
                              firstName: '',
                              lastName: '',
                              designation: sub.designation,
                              department: sub.department,
                              canAssignSubordinates: false
                            });
                            setIsSidebarOpen(true);
                          }
                        }}
                        className={`w-64 bg-white border rounded-2xl p-6 shadow-sm transition-all ${sub.isVacant ? 'border-amber-400 bg-amber-50/20 cursor-pointer hover:bg-amber-50/40 ring-2 ring-amber-100 ring-offset-2' : 'border-slate-200 hover:shadow-md hover:border-indigo-300'}`}
                      >
                        <div className="space-y-1">
                          <div className="flex flex-col">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Name</span>
                            <span className="text-sm font-black text-slate-900">{sub.name}</span>
                          </div>
                          <div className="flex flex-col">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Desg</span>
                            <span className="text-xs font-bold text-slate-600">{sub.designation}</span>
                          </div>
                          <div className="flex flex-col">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Dept</span>
                            <span className="text-xs font-bold text-slate-600">{sub.department}</span>
                          </div>
                        </div>
                        
                          <div className="mt-4 pt-3 border-t border-slate-50 flex items-center justify-between">
                            <span className="text-[10px] font-mono font-bold text-indigo-500">
                              {sub.isVacant ? lh('AWAITING REASSIGNMENT', 'पुनर्निर्धारण की प्रतीक्षा') : `@${sub.username}`}
                            </span>
                            <div className="flex items-center gap-2">
                              {sub.isVacant ? (
                                <div className="px-2 py-0.5 bg-amber-50 text-amber-600 text-[8px] font-black rounded-full border border-amber-100">
                                  {lh('15D GRACE', '15 दिन की मोहलत')}
                                </div>
                              ) : (
                                <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                              )}
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDeletingEmployee(sub);
                                  setShowDeleteModal(true);
                                }}
                                className="p-1.5 hover:bg-rose-50 text-slate-300 hover:text-rose-500 rounded-lg transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                        {sub.isVacant && sub.replacementDeadline && (
                          <div className="mt-2 text-[8px] font-bold text-rose-500 uppercase tracking-tighter">
                            {lh('Deadline:', 'समय सीमा:')} {new Date(sub.replacementDeadline).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                  ))}

                  {/* Add New Node Trigger */}
                  {(currentUser.canAssignSubordinates || currentUser.username === 'gov') && (
                    <div className="relative flex flex-col items-center">
                      <div className="w-0.5 h-8 bg-indigo-100"></div>
                      <button 
                        onClick={() => {
                          setGeneratedCreds(null);
                          setIsSidebarOpen(true);
                        }}
                        className="w-64 h-48 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center gap-3 hover:border-indigo-400 hover:bg-indigo-50/50 transition-all group cursor-pointer"
                      >
                        <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm border border-slate-100 text-slate-400 group-hover:text-indigo-600 group-hover:shadow-indigo-100 transition-all">
                          <UserPlus className="w-6 h-6" />
                        </div>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest group-hover:text-indigo-600">Select Subordinate</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activePortalTab === 'reports' && (
          <div className="p-12 max-w-5xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-black text-slate-900 mb-1">Verified Reports</h2>
                <p className="text-sm text-slate-500 font-medium">Showing reports that have met the community verification threshold (10+ votes)</p>
              </div>
              <div className="bg-indigo-50 px-4 py-2 rounded-2xl border border-indigo-100">
                <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Active Verified: {reports.filter(r => r.status !== 'Awaiting Verification' && !r.retracted).length}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {reports.filter(r => r.status !== 'Awaiting Verification' && !r.retracted).length === 0 ? (
                <div className="bg-white border-2 border-dashed border-slate-100 p-20 rounded-[40px] flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-200 mb-4">
                    <FileText className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-black text-slate-400">No verified reports yet</h3>
                  <p className="text-sm text-slate-400 mt-1 max-w-xs">Reports will appear here once they receive 10 community verifications.</p>
                </div>
              ) : (
                reports.filter(r => r.status !== 'Awaiting Verification' && !r.retracted).map(report => (
                  <div key={report.id} className="bg-white border border-slate-200 rounded-[32px] p-6 shadow-sm hover:shadow-md transition-all flex items-center justify-between group">
                    <div className="flex items-center gap-6">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner ${
                        report.retracted ? 'bg-rose-50 text-rose-500' : (report.severity === 'high' || report.severity === 'critical') ? 'bg-rose-50 text-rose-500' : 'bg-slate-50 text-slate-400'
                      }`}>
                        <AlertCircle className="w-7 h-7" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] font-mono font-black text-slate-300">#{report.id}</span>
                          <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest border ${
                            report.retracted ? 'bg-rose-100 text-rose-705 border-rose-200 animate-pulse' :
                            report.status === 'Pending' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' : 
                            report.status === 'Dispatched' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                            'bg-emerald-50 text-emerald-600 border-emerald-100'
                          }`}>
                            {report.retracted ? 'RETRACTED' : report.status}
                          </span>
                        </div>
                        <h4 className="text-base font-black text-slate-900">
                          {translatedReports[report.id]?.title || report.title}
                        </h4>
                        <div className="flex items-center gap-4 mt-1.5">
                          <div className="flex items-center gap-1.5">
                            <Building2 className="w-3.5 h-3.5 text-slate-300" />
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">{report.ward}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-emerald-600">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span className="text-[10px] font-black uppercase tracking-tight">{report.verificationCount} Verifications</span>
                          </div>
                        </div>

                        {/* Description Narrative with AI Dynamic Translation Button */}
                        <div className="bg-slate-50 border border-slate-100 p-3.5 rounded-2xl space-y-1.5 mt-3 max-w-lg">
                          <div className="flex justify-between items-center">
                            <span className="text-[8px] font-mono font-bold text-slate-400 uppercase tracking-widest block">Issue Description</span>
                            
                            {translatingId === report.id ? (
                              <span className="flex items-center gap-1 text-[8px] font-mono font-bold text-indigo-500 uppercase">
                                <Loader2 className="w-3 h-3 animate-spin" />
                                {lh('Translating...', 'अनुवाद हो रहा है...')}
                              </span>
                            ) : translatedReports[report.id] ? (
                              <button
                                onClick={() => {
                                  const newTrans = { ...translatedReports };
                                  delete newTrans[report.id];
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
                                  report.id, 
                                  report.title, 
                                  report.description || '', 
                                  isHindi ? 'hi' : 'en'
                                )}
                                className="flex items-center gap-1 text-[8px] font-mono font-bold text-indigo-500 hover:text-indigo-700 uppercase cursor-pointer bg-indigo-50/30 px-1.5 py-0.5 rounded-md border-0"
                              >
                                <Languages className="w-3 h-3" />
                                {isHindi ? 'हिंदी में अनुवाद (AI)' : 'Translate to English (AI)'}
                              </button>
                            )}
                          </div>
                          <p className="text-xs text-slate-700 leading-relaxed font-sans">
                            {translatedReports[report.id]?.description || report.description || lh('No description provided.', 'कोई विवरण प्रदान नहीं किया गया।')}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    {report.retracted ? (
                      <div className="flex flex-col items-end gap-1 bg-rose-50/70 border border-rose-150 px-4 py-3 rounded-2xl max-w-xs">
                        <span className="text-[10px] font-black text-rose-700 uppercase tracking-wider block">🛑 Retracted by Citizen</span>
                        <p className="text-[10px] text-slate-500 font-medium text-right leading-relaxed">
                          {report.assignedEmployeeName ? `Officer ${report.assignedEmployeeName} has been recalled.` : 'Assigned personnel notified & deployment halted.'}
                        </p>
                      </div>
                    ) : report.assignedEmployeeName ? (
                      <div className="flex flex-col items-end gap-1 text-right">
                        <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest block">Assigned Engineer</span>
                        <span className="text-xs font-black text-slate-800">👷 {report.assignedEmployeeName}</span>
                        {report.status !== 'Resolved' && (
                          <button
                            onClick={async () => {
                              try {
                                await updateDoc(doc(db, 'reports', report.id), { 
                                  status: 'Resolved',
                                  resolvedAt: new Date().toISOString()
                                });
                                
                                alert('✅ Incident marked resolved! It has been sent for community verification.');
                              } catch (e) {
                                console.error(e);
                                alert('Failed to resolve incident.');
                              }
                            }}
                            className="mt-1 px-3 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-150 rounded-lg text-[9px] font-black uppercase tracking-widest cursor-pointer transition-all"
                          >
                            Mark Resolved
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <select 
                          onChange={async (e) => {
                            const empId = e.target.value;
                            if (!empId) return;
                            const emp = allEmployees.find(x => x.id === empId);
                            if (emp) {
                              try {
                                await updateDoc(doc(db, 'reports', report.id), {
                                  assignedEmployeeId: emp.id,
                                  assignedEmployeeName: emp.name,
                                  status: 'Dispatched'
                                });
                                alert(`👷 Successfully assigned task to ${emp.name}! Deploying resources...`);
                              } catch (err) {
                                console.error(err);
                              }
                            }
                          }}
                          className="bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all cursor-pointer"
                          defaultValue=""
                        >
                          <option value="" disabled>Assign Officer...</option>
                          {allEmployees.map(emp => (
                            <option key={emp.id} value={emp.id}>{emp.name} ({emp.designation})</option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activePortalTab === 'notifications' && (
          <div className="p-12 max-w-5xl mx-auto animate-fadeIn">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-black text-slate-900 mb-1">System Retraction Center</h2>
                <p className="text-sm text-slate-500 font-medium">Real-time telemetry showing connected citizen retract actions and employee notifications</p>
              </div>
              <button 
                onClick={async () => {
                  if (confirm("Are you sure you want to clear retraction logs?")) {
                    for (const notif of notifications) {
                      try {
                        await deleteDoc(doc(db, 'notifications', notif.id));
                      } catch (err) {
                        console.error(err);
                      }
                    }
                  }
                }}
                className="text-[10px] font-black uppercase tracking-widest bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-150 px-4 py-2 rounded-xl transition-all cursor-pointer"
              >
                Clear Log
              </button>
            </div>

            <div className="space-y-4">
              {notifications.length === 0 ? (
                <div className="bg-white border-2 border-dashed border-slate-100 p-20 rounded-[40px] flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-200 mb-4 animate-bounce">
                    <Shield className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-black text-slate-400">All cogs working in sync</h3>
                  <p className="text-sm text-slate-400 mt-1 max-w-xs">No reports retracted by citizens. The hierarchy and deployment queue are fully synced.</p>
                </div>
              ) : (
                notifications.map((notif) => (
                  <div key={notif.id} className="bg-white border border-rose-150 rounded-[32px] p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden group animate-slideDown">
                    <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-rose-500" />
                    
                    <div className="flex items-center gap-6">
                      <div className="w-12 h-12 rounded-2xl bg-rose-50 flex items-center justify-center text-rose-500 shrink-0">
                        <AlertCircle className="w-6 h-6 animate-pulse" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] font-mono font-black text-slate-400">ALERT #{notif.id}</span>
                          <span className="text-[10px] font-mono text-slate-300">|</span>
                          <span className="text-[10px] font-mono text-slate-400 font-bold">{new Date(notif.timestamp).toLocaleString()}</span>
                        </div>
                        <h4 className="text-base font-black text-slate-900">{notif.message}</h4>
                        <div className="flex flex-wrap items-center gap-4 mt-2">
                          <div className="bg-slate-100 text-slate-700 text-[9px] font-bold px-2.5 py-1 rounded-lg uppercase">
                            Report: {notif.reportTitle} (#{notif.reportId})
                          </div>
                          <div className="bg-indigo-50 text-indigo-700 text-[9px] font-bold px-2.5 py-1 rounded-lg uppercase">
                            👷 Assigned Personnel: {notif.assignedEmployeeName || 'None'}
                          </div>
                          <span className="text-[10px] text-emerald-600 font-black flex items-center gap-1">
                            ✓ Automatically Notified & Recalled
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>

      {/* Floating Add Form Overlay / Sidebar */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-slate-900/10 backdrop-blur-[2px]"
            onClick={() => {
              setIsSidebarOpen(false);
              setReassigningEmployeeId(null);
              setNewSub({ firstName: '', lastName: '', designation: '', department: '', canAssignSubordinates: false });
            }}
          />
          
          <div className="relative h-full w-96 bg-white border-l border-slate-200 shadow-2xl p-8 animate-slideInRight flex flex-col">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600">
                  {reassigningEmployeeId ? <Briefcase className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
                </div>
                <h3 className="text-lg font-black text-slate-900">
                  {reassigningEmployeeId ? 'Re-assign Position' : 'Registration'}
                </h3>
              </div>
              <button 
                onClick={() => {
                  setIsSidebarOpen(false);
                  setReassigningEmployeeId(null);
                  setNewSub({ firstName: '', lastName: '', designation: '', department: '', canAssignSubordinates: false });
                }}
                className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 transition-colors"
              >
                <X className="w-5 h-5" />
                <span className="sr-only">Close</span>
              </button>
            </div>

          <form onSubmit={addSubordinate} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">First Name</label>
                <input 
                  type="text" 
                  value={newSub.firstName}
                  onChange={(e) => setNewSub({...newSub, firstName: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-sm outline-none focus:border-indigo-500 transition-all font-medium"
                  placeholder="e.g. Rahul"
                  required
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Last Name</label>
                <input 
                  type="text" 
                  value={newSub.lastName}
                  onChange={(e) => setNewSub({...newSub, lastName: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-sm outline-none focus:border-indigo-500 transition-all font-medium"
                  placeholder="e.g. Verma"
                  required
                />
              </div>
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Designation</label>
              <input 
                type="text" 
                value={newSub.designation}
                onChange={(e) => setNewSub({...newSub, designation: e.target.value})}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-sm outline-none focus:border-indigo-500 transition-all font-medium"
                placeholder="e.g. Inspector"
                required
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Department(s) (Select 1-2)</label>
              <div className="flex flex-col gap-4 max-h-72 overflow-y-auto pr-2 custom-scrollbar">
                {[
                  { category: 'General / Administration', depts: ['Urban Development', 'Public Infrastructure'] },
                  { category: 'Water & Sanitation', depts: ['Water Supply', 'Drainage', 'Health'] },
                  { category: 'Parks & Playgrounds', depts: ['Garden Department', 'Sports Department'] },
                  { category: 'Roads & Potholes', depts: ['Works Department (City Engineer Wing)', 'Ward Office'] },
                  { category: 'Streetlights & Grid', depts: ['Electrical Department'] },
                  { category: 'Waste Management', depts: ['Solid Waste Management Department'] },
                  { category: 'Greenery & Ecology', depts: ['Environment Department', 'Tree Authority Committee'] },
                  { category: 'Public / Women Safety', depts: ['Police Department'] },
                  { category: 'Animal Safety', depts: ['Health Department Stray Dog Cell', 'Encroachment Wing Cattle Pounding Department'] }
                ].map(group => (
                  <div key={group.category} className="space-y-2">
                    <h4 className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider">{group.category}</h4>
                    <div className="grid grid-cols-2 gap-2">
                      {group.depts.map(dept => {
                        const currentDepts = newSub.department ? newSub.department.split(', ').filter(Boolean) : [];
                        const isSelected = currentDepts.includes(dept);
                        return (
                          <button
                            key={dept}
                            type="button"
                            onClick={() => {
                              if (isSelected) {
                                setNewSub({...newSub, department: currentDepts.filter(d => d !== dept).join(', ')});
                              } else {
                                if (currentDepts.length >= 2) {
                                  alert('You can only select up to 2 departments');
                                  return;
                                }
                                setNewSub({...newSub, department: [...currentDepts, dept].join(', ')});
                              }
                            }}
                            className={`text-left px-3 py-2 rounded-xl text-xs font-bold transition-all border ${isSelected ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'}`}
                          >
                            <div className="flex justify-between items-center">
                              <span className="truncate pr-2">{dept}</span>
                              {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-indigo-500 shrink-0" />}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-indigo-50/50 rounded-xl border border-indigo-100 mt-2">
              <input
                type="checkbox"
                id="canAssignSubordinates"
                checked={newSub.canAssignSubordinates || false}
                onChange={(e) => setNewSub({...newSub, canAssignSubordinates: e.target.checked})}
                className="w-4 h-4 text-indigo-600 rounded border-indigo-300 focus:ring-indigo-500 cursor-pointer"
              />
              <label htmlFor="canAssignSubordinates" className="text-xs font-bold text-indigo-900 select-none cursor-pointer">
                Allow this employee to assign subordinates
              </label>
            </div>

            <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-indigo-100 cursor-pointer mt-4">
              Register & Add to Hierarchy
            </button>
          </form>
        </div>
      </div>
      )}

      {/* Success Credentials Modal */}
      {generatedCreds && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[200] flex items-center justify-center p-6">
          <div className="w-full max-w-sm bg-white rounded-[32px] p-8 shadow-2xl animate-scaleIn">
            <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600 mb-6 mx-auto">
              <Key className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-black text-slate-900 text-center mb-2">Registration Success</h3>
            <p className="text-xs text-slate-500 text-center mb-8 font-medium">Please share these credentials with the subordinate</p>

            <div className="space-y-4 bg-slate-50 p-6 rounded-2xl border border-slate-100 mb-8">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Username</span>
                <span className="text-sm font-mono font-bold text-indigo-600">{generatedCreds.u}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Password</span>
                <span className="text-sm font-mono font-bold text-indigo-600">{generatedCreds.p}</span>
              </div>
            </div>

            <button 
              onClick={() => setGeneratedCreds(null)}
              className="w-full bg-slate-900 text-white font-bold py-4 rounded-2xl hover:bg-slate-800 transition-all cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
      {/* Deletion / Vacancy Choice Modal */}
      {showDeleteModal && deletingEmployee && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[300] flex items-center justify-center p-6">
          <div className="w-full max-w-md bg-white rounded-[40px] p-10 shadow-2xl animate-scaleIn border border-slate-100">
            <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mb-6 mx-auto">
              <Trash2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-black text-slate-900 text-center mb-2">Manage Subordinate Position</h3>
            <p className="text-sm text-slate-500 text-center mb-8 font-medium">
              Actions for <span className="text-slate-900 font-bold">{deletingEmployee.name}</span> ({deletingEmployee.designation})
            </p>
            
            <div className="space-y-4">
              <button 
                onClick={() => handleVacatePosition(deletingEmployee)}
                className="w-full p-6 bg-amber-50 border border-amber-100 rounded-3xl text-left hover:bg-amber-100 transition-all group"
              >
                <p className="text-xs font-black text-amber-900 uppercase tracking-widest mb-1">Vacate Position</p>
                <p className="text-[10px] text-amber-700 font-medium">Remove current employee but keep the post. Starts 15-day assignment period.</p>
              </button>

              <button 
                onClick={() => handlePermanentDelete(deletingEmployee.id)}
                className="w-full p-6 bg-rose-50 border border-rose-100 rounded-3xl text-left hover:bg-rose-100 transition-all group"
              >
                <p className="text-xs font-black text-rose-900 uppercase tracking-widest mb-1">Permanent Deletion</p>
                <p className="text-[10px] text-rose-700 font-medium">Completely remove this position and all its credentials from the municipal records.</p>
              </button>

              <button 
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeletingEmployee(null);
                }}
                className="w-full py-4 text-slate-400 text-xs font-black uppercase tracking-widest hover:text-slate-600 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {showChangePasswordModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[200] flex items-center justify-center p-6">
          <form onSubmit={handleChangePassword} className="w-full max-w-sm bg-white rounded-[32px] p-8 shadow-2xl animate-scaleIn border border-slate-100">
            <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600 mb-6 mx-auto">
              <Key className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-black text-slate-900 text-center mb-2">Change Password</h3>
            <p className="text-xs text-slate-500 text-center mb-8 font-medium">Update your account credentials</p>

            <div className="space-y-4 mb-8">
              <div>
                <label className="text-[10px] font-mono font-black text-slate-400 uppercase tracking-widest block mb-2">New Password</label>
                <input 
                  type="password"
                  value={newPasswordVal}
                  onChange={(e) => setNewPasswordVal(e.target.value)}
                  placeholder="Enter new password"
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                />
              </div>

              {changePasswordError && (
                <p className="text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-100 px-4 py-2.5 rounded-xl">{changePasswordError}</p>
              )}

              {changePasswordSuccess && (
                <p className="text-[10px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-4 py-2.5 rounded-xl">{changePasswordSuccess}</p>
              )}
            </div>

            <div className="flex gap-4">
              <button 
                type="button"
                onClick={() => {
                  setShowChangePasswordModal(false);
                  setNewPasswordVal('');
                  setChangePasswordError('');
                  setChangePasswordSuccess('');
                }}
                className="flex-1 bg-slate-100 text-slate-600 font-bold py-4 rounded-2xl hover:bg-slate-200 transition-all cursor-pointer text-xs animate-none"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="flex-1 bg-indigo-600 text-white font-bold py-4 rounded-2xl hover:bg-indigo-700 transition-all cursor-pointer text-xs shadow-lg shadow-indigo-100 animate-none"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
