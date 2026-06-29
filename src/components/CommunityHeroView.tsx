import React from 'react';
import { motion } from 'motion/react';
import { Star, Trophy, Users, Award, ShieldCheck, TrendingUp, Medal, ArrowLeft } from 'lucide-react';
import { collection, query, where, orderBy, limit, onSnapshot, getDocs, setDoc, doc, writeBatch } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

interface Citizen {
  id: string;
  name: string;
  credits: number;
  level: number;
  avatar: string;
  impact: string;
  supportedLeaderId?: string; // legacy support
  supportedLeaderIds?: string[];
  partyName?: string;
  isPolitician?: boolean;
  role?: string;
  ward?: string;
  totalSubordinates?: number;
}

export const CommunityHeroView: React.FC<{ onNavigateToReport?: () => void }> = ({ onNavigateToReport }) => {
  const isHindi = localStorage.getItem('appLanguage') === 'hi';
  const lh = (en: string, hi: string) => isHindi ? hi : en;

  const [activeSubTab, setActiveSubTab] = React.useState<'contributors' | 'politicians'>('contributors');
  const [expandedRep, setExpandedRep] = React.useState<string | null>(null);
  const [searchQuery, setSearchQuery] = React.useState('');
  
  const [topContributors, setTopContributors] = React.useState<Citizen[]>([]);
  const [topPoliticians, setTopPoliticians] = React.useState<Citizen[]>([]);
  const [supportersMap, setSupportersMap] = React.useState<Record<string, Citizen[]>>({});
  const [supportersCreditsSumMap, setSupportersCreditsSumMap] = React.useState<Record<string, number>>({});

  // Seed Data if empty
  React.useEffect(() => {
    const seedData = async () => {
      try {
        const seedCheckSnap = await getDocs(query(collection(db, 'system_meta'), where('id', '==', 'seed_v3')));
        if (!seedCheckSnap.empty) return; // already seeded with v2

        // Optional: you could delete old citizens here if needed, but we'll just overwrite or add new ones.
        // We'll just create the new set of politicians and contributors.

        const batch = writeBatch(db);
        
        const polNames = ["Ananya Sharma", "Rajiv Desai", "Vikram Singh", "Priya Patel", "Amit Kumar", "Neha Gupta", "Ravi Verma", "Kavita Reddy", "Sanjay Joshi", "Meera Nair"];
        const polRoles = ["Ward Councilor", "Zonal Manager", "Public Advocate", "City Mayor", "Health Commissioner", "Education Board Head", "Transport Head", "Sanitation Chief", "Urban Planner", "Safety Director"];
        
        const citNames = ["Rahul Kumar", "Suresh Menon", "Deepa Rao", "Karan Singh", "Anita Desai", "Vivek Sharma", "Pooja Das", "Gaurav Jain", "Sneha Iyer", "Rohan Gupta"];
        
        const politicians: any[] = [];
        const contributors: any[] = [];

        // Generate 10 Contributors
        for (let i = 0; i < 10; i++) {
          const id = `cit_v3_${i}`;
          const credits = Math.floor(Math.random() * 5000) + 500;
          const supportedPolIndex = Math.floor(Math.random() * 10); // randomly support one of the 10 politicians
          const polId = `pol_v3_${supportedPolIndex}`;
          
          const citizen = {
            id, 
            name: citNames[i], 
            credits, 
            level: Math.floor(credits / 1000) + 1, 
            avatar: '👤', 
            impact: 'Active Helper', 
            isPolitician: false,
            supportedLeaderId: polId,
            partyName: 'Supporter'
          };
          contributors.push(citizen);
        }

        // Generate 10 Politicians
        for (let i = 0; i < 10; i++) {
          const id = `pol_v3_${i}`;
          const baseCredits = Math.floor(Math.random() * 8000) + 2000;
          
          // Calculate 1% bonus from supporters
          const mySupporters = contributors.filter(c => c.supportedLeaderId === id);
          const supporterBonus = mySupporters.reduce((sum, c) => sum + (c.credits * 0.01), 0);
          
          const totalCredits = Math.floor(baseCredits + supporterBonus);

          const politician = {
            id, 
            name: polNames[i], 
            credits: totalCredits, 
            level: Math.floor(totalCredits / 2000) + 5, 
            avatar: '👔', 
            impact: 'City Council', 
            isPolitician: true, 
            role: polRoles[i], 
            ward: `Ward ${i + 1}`, 
            partyName: 'United Citizens', 
            totalSubordinates: mySupporters.length
          };
          politicians.push(politician);
        }

        // Write to batch
        contributors.forEach(c => batch.set(doc(db, 'citizens', c.id), c));
        politicians.forEach(p => batch.set(doc(db, 'citizens', p.id), p));
        
        // Mark as seeded
        batch.set(doc(db, 'system_meta', 'seed_v3'), { id: 'seed_v3', seededAt: new Date().toISOString() });

        await batch.commit();
      } catch (err) {
        console.error("Batch seed failed: ", err);
        // Do not throw to avoid crashing the app, just log it.
        // handleFirestoreError(err, OperationType.CREATE, 'citizens/seed_v2');
      }
    };
    seedData();
  }, []);

  const [currentUserId, setCurrentUserId] = React.useState<string | null>(localStorage.getItem('civic_current_user_id'));
  const [currentUser, setCurrentUser] = React.useState<Citizen | null>(null);

  // Load Data
  React.useEffect(() => {
    const unsub = onSnapshot(collection(db, 'citizens'), (snapshot) => {
      const allCitizens = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Citizen));
      
      if (currentUserId) {
        const found = allCitizens.find(c => c.id === currentUserId);
        setCurrentUser(found || null);
        
        // Auto-fix John Doe's credits to 500 as requested
        if (found && found.name.toLowerCase() === 'john doe' && found.credits !== 500) {
          setDoc(doc(db, 'citizens', found.id), { ...found, credits: 500 }, { merge: true });
        }
      }

      const contributors = allCitizens
        .filter(c => !c.isPolitician)
        .sort((a, b) => b.credits - a.credits)
        .slice(0, 50);
        
      setTopContributors(contributors);

      const politicians = allCitizens
        .filter(c => c.isPolitician)
        .sort((a, b) => b.credits - a.credits)
        .slice(0, 50);
        
      setTopPoliticians(politicians);

      const supMap: Record<string, Citizen[]> = {};
      const sumMap: Record<string, number> = {};
      
      for (const pol of politicians) {
        const polSupporters = allCitizens.filter(c => c.supportedLeaderId === pol.id || c.supportedLeaderIds?.includes(pol.id));
        
        sumMap[pol.id] = polSupporters.reduce((sum, s) => sum + s.credits, 0);

        supMap[pol.id] = polSupporters
          .sort((a, b) => b.credits - a.credits)
          .slice(0, 10);
      }
      setSupportersMap(supMap);
      setSupportersCreditsSumMap(sumMap);
      
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'citizens'));

    return () => unsub();
  }, [currentUserId]);

  const [showTasksGuidance, setShowTasksGuidance] = React.useState(false);
  const [showRegisterForm, setShowRegisterForm] = React.useState(false);
  const [showSupporterForm, setShowSupporterForm] = React.useState(false);
  
  const [supLeaderIds, setSupLeaderIds] = React.useState<string[]>([]);
  const [supParty, setSupParty] = React.useState('');
  const [supName, setSupName] = React.useState('');

  const [polName, setPolName] = React.useState('');
  const [polEducation, setPolEducation] = React.useState('');
  const [polParty, setPolParty] = React.useState('');
  const [polRole, setPolRole] = React.useState('');

  const handleRegisterSupporter = async () => {
    if (!supName || supLeaderIds.length === 0) return alert('Name and at least one Leader are required');
    if (supLeaderIds.length > 2) return alert('You can only support up to 2 politicians.');
    try {
      if (currentUser && !currentUser.isPolitician) {
        await setDoc(doc(db, 'citizens', currentUser.id), {
          ...currentUser,
          name: supName,
          supportedLeaderIds: supLeaderIds,
          supportedLeaderId: '', // clear legacy
          partyName: supParty
        }, { merge: true });
        alert('Allegiance updated successfully!');
      } else {
        const newId = `cit_new_${Date.now()}`;
        await setDoc(doc(db, 'citizens', newId), {
          id: newId,
          name: supName,
          credits: 100, // starting bonus
          level: 1,
          avatar: '👤',
          impact: 'New Supporter',
          isPolitician: false,
          supportedLeaderIds: supLeaderIds,
          supportedLeaderId: '',
          partyName: supParty
        });
        localStorage.setItem('civic_current_user_id', newId);
        setCurrentUserId(newId);
        alert('Successfully registered as a supporter!');
      }
      setShowSupporterForm(false);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'citizens/supporter');
    }
  };

  const handleRegisterPolitician = async () => {
    if (!polName || !polRole) return alert('Name and Role are required');
    try {
      if (currentUser) {
        // Upgrade or update
        await setDoc(doc(db, 'citizens', currentUser.id), {
          ...currentUser,
          name: polName,
          role: polRole,
          partyName: polParty,
          education: polEducation,
          isPolitician: true, // ensure they are marked as politician now
          impact: currentUser.isPolitician ? currentUser.impact : 'New Leader'
        }, { merge: true });
        alert(currentUser.isPolitician ? 'Profile updated successfully!' : 'Successfully registered as a Politician! You kept your credits.');
      } else {
        const newId = `pol_new_${Date.now()}`;
        await setDoc(doc(db, 'citizens', newId), {
          id: newId,
          name: polName,
          credits: 5000,
          level: 1,
          avatar: '👔',
          impact: 'New Leader',
          isPolitician: true,
          role: polRole,
          partyName: polParty,
          education: polEducation,
          totalSubordinates: 0
        });
        localStorage.setItem('civic_current_user_id', newId);
        setCurrentUserId(newId);
        alert('Successfully registered as a Politician!');
      }
      setShowRegisterForm(false);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'citizens/politician');
    }
  };

  const scrollRef = React.useRef<HTMLDivElement>(null);

  // Scroll the parent container to top when sub-views change
  React.useEffect(() => {
    if (showTasksGuidance || showRegisterForm || showSupporterForm) {
      const scrollZone = document.getElementById('mobile-scrollable-zone');
      if (scrollZone) {
        scrollZone.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }, [showTasksGuidance, showRegisterForm, showSupporterForm]);

  if (showSupporterForm) {
    return (
      <div className="px-6 py-6 space-y-6 animate-fadeIn pb-24 h-full flex flex-col">
        <motion.button 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={() => setShowSupporterForm(false)}
          className="flex items-center gap-2 px-5 py-3 bg-indigo-600 border-2 border-indigo-600 rounded-2xl text-white font-black text-[11px] uppercase tracking-widest hover:bg-indigo-700 hover:border-indigo-700 transition-all mb-4 self-start shadow-lg shadow-indigo-200 active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Heroes
        </motion.button>

        <div className="bg-white border border-slate-200 p-6 rounded-[32px] shadow-sm">
          <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center mb-6">
            <Users className="w-6 h-6 text-amber-600" />
          </div>
          <h3 className="text-xl font-black text-slate-900 mb-2 uppercase tracking-tight">Supporter Enrollment</h3>
          <p className="text-xs text-slate-500 font-medium mb-8">Join a leader's hierarchy and boost your community impact.</p>
          
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Your Name</label>
              <input value={supName} onChange={e => setSupName(e.target.value)} type="text" placeholder="e.g. Rahul Kumar" className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-5 text-sm font-bold outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500" />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Choose Politicians to Support (Max 2)</label>
              <div className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 h-40 overflow-y-auto space-y-2">
                {topPoliticians.map(rep => (
                  <label key={rep.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-100 cursor-pointer transition-all">
                    <input 
                      type="checkbox" 
                      checked={supLeaderIds.includes(rep.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          if (supLeaderIds.length >= 2) return alert('You can only support up to 2 politicians.');
                          setSupLeaderIds([...supLeaderIds, rep.id]);
                        } else {
                          setSupLeaderIds(supLeaderIds.filter(id => id !== rep.id));
                        }
                      }}
                      className="w-4 h-4 rounded text-amber-500 focus:ring-amber-500"
                    />
                    <div>
                      <div className="text-xs font-bold text-slate-900">{rep.name}</div>
                      <div className="text-[10px] text-slate-500">{rep.role}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Your Party Name</label>
              <input value={supParty} onChange={e => setSupParty(e.target.value)} type="text" placeholder="e.g. Local Progress Alliance" className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-5 text-sm font-bold outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500" />
            </div>

            <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100 mt-6">
              <div className="flex gap-3">
                <Star className="w-4 h-4 text-indigo-600 shrink-0" />
                <p className="text-[10px] text-indigo-900 font-bold leading-relaxed">
                  <span className="uppercase tracking-widest block mb-1 opacity-60">Contribution Policy</span>
                  By joining, <span className="text-indigo-600 font-black">1% of all credits</span> you earn from community tasks will be automatically contributed to your chosen politician's influence pool.
                </p>
              </div>
            </div>
          </div>

          <button 
            onClick={handleRegisterSupporter}
            className="w-full mt-8 py-4 bg-amber-500 text-white rounded-[20px] text-xs font-black uppercase tracking-widest shadow-lg shadow-amber-500/20 active:scale-95 transition-all"
          >
            Confirm Support
          </button>
        </div>
      </div>
    );
  }

  if (showRegisterForm) {
    return (
      <div className="px-6 py-6 space-y-6 animate-fadeIn pb-24 h-full flex flex-col">
        <motion.button 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={() => setShowRegisterForm(false)}
          className="flex items-center gap-2 px-5 py-3 bg-indigo-600 border-2 border-indigo-600 rounded-2xl text-white font-black text-[11px] uppercase tracking-widest hover:bg-indigo-700 hover:border-indigo-700 transition-all mb-4 self-start shadow-lg shadow-indigo-200 active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Heroes
        </motion.button>

        <div className="bg-white border border-slate-200 p-6 rounded-[32px] shadow-sm">
          <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center mb-6">
            <ShieldCheck className="w-6 h-6 text-indigo-600" />
          </div>
          <h3 className="text-xl font-black text-slate-900 mb-2 uppercase tracking-tight">Politician Registration</h3>
          <p className="text-xs text-slate-500 font-medium mb-8">Join the elite rank of city leaders and manage your ward's hierarchy.</p>
          
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Your Full Name</label>
              <input value={polName} onChange={e => setPolName(e.target.value)} type="text" placeholder="e.g. John Doe" className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-5 text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500" />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Your Education (If Any)</label>
              <input value={polEducation} onChange={e => setPolEducation(e.target.value)} type="text" placeholder="e.g. Masters in Public Policy" className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-5 text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500" />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Your Party</label>
              <input value={polParty} onChange={e => setPolParty(e.target.value)} type="text" placeholder="e.g. Independent / United Party" className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-5 text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500" />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Your Post</label>
              <input value={polRole} onChange={e => setPolRole(e.target.value)} type="text" placeholder="e.g. Zonal Commissioner" className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-5 text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500" />
            </div>
          </div>

          <button 
            onClick={handleRegisterPolitician}
            className="w-full mt-8 py-4 bg-indigo-600 text-white rounded-[20px] text-xs font-black uppercase tracking-widest shadow-lg shadow-indigo-500/20 active:scale-95 transition-all"
          >
            Submit Registration
          </button>
        </div>
      </div>
    );
  }
  if (showTasksGuidance) {
    return (
      <div className="px-6 py-6 space-y-6 animate-fadeIn pb-24 h-full flex flex-col">
        <motion.button 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={() => setShowTasksGuidance(false)}
          className="flex items-center gap-2 px-5 py-3 bg-indigo-600 border-2 border-indigo-600 rounded-2xl text-white font-black text-[11px] uppercase tracking-widest hover:bg-indigo-700 hover:border-indigo-700 transition-all mb-4 self-start shadow-lg shadow-indigo-200 active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Heroes
        </motion.button>

        <div className="space-y-6">
          <div className="bg-white border border-indigo-100 p-6 rounded-[32px] shadow-sm">
            <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center mb-4">
              <ShieldCheck className="w-6 h-6 text-indigo-600" />
            </div>
            <h3 className="text-lg font-black text-slate-900 mb-2">Government Reports</h3>
            <p className="text-xs text-slate-500 font-medium leading-relaxed">
              If you notice anything that is the <span className="text-indigo-600 font-bold uppercase tracking-tighter">responsibility of the government</span> (potholes, street light failures, water leaks, or public safety issues), please use the reporting tool to alert the authorities.
            </p>
            <button 
              onClick={onNavigateToReport}
              className="mt-4 w-full py-3 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest"
            >
              Open Reporting Tool
            </button>
          </div>

          <div className="bg-white border border-emerald-100 p-6 rounded-[32px] shadow-sm">
            <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center mb-4">
              <TrendingUp className="w-6 h-6 text-emerald-600" />
            </div>
            <h3 className="text-lg font-black text-slate-900 mb-2">Ongoing City Drives</h3>
            <p className="text-xs text-slate-500 font-medium leading-relaxed mb-4">
              Join active community programs to earn credits and improve your rank.
            </p>
            <div className="space-y-3">
              {[
                { title: 'Sector 4 Clean-up', time: 'Tomorrow, 8 AM', volunteers: '45 joined' },
                { title: 'Tree Plantation Drive', time: 'Sunday, 7 AM', volunteers: '120 joined' }
              ].map((drive, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <div>
                    <p className="text-[10px] font-black text-slate-900">{drive.title}</p>
                    <p className="text-[8px] font-bold text-slate-400 uppercase">{drive.time}</p>
                  </div>
                  <span className="text-[9px] font-black text-emerald-600">{drive.volunteers}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 py-6 space-y-6 animate-fadeIn pb-24 h-full flex flex-col">
      {/* Header Section */}
      <div className="relative overflow-hidden bg-indigo-600 rounded-[32px] p-6 text-white shadow-2xl shadow-indigo-200 shrink-0">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Trophy className="w-40 h-40 -mr-8 -mt-8 rotate-12" />
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-1.5 bg-white/20 backdrop-blur-md rounded-xl border border-white/30">
              <Star className="w-4 h-4 text-yellow-300 fill-yellow-300" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-100">{lh('Hall of Fame', 'हॉल ऑफ फेम')}</span>
          </div>
          <h2 className="text-2xl font-black mb-1 leading-tight">{lh('Community Heroes', 'सामुदायिक नायक')}</h2>
          <p className="text-indigo-100 text-[11px] font-medium opacity-90 max-w-[200px]">
            {lh('The leaders and contributors shaping our city.', 'हमारे शहर को आकार देने वाले नेता और योगदानकर्ता।')}
          </p>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex p-1.5 bg-slate-100 rounded-2xl shrink-0 overflow-x-auto custom-scrollbar-hide">
        <button
          onClick={() => setActiveSubTab('contributors')}
          className={`flex-1 min-w-[100px] flex items-center justify-center gap-2 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
            activeSubTab === 'contributors' 
              ? 'bg-white text-indigo-600 shadow-sm' 
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <Medal className={`w-3.5 h-3.5 ${activeSubTab === 'contributors' ? 'text-indigo-600' : 'text-slate-400'}`} />
          {lh('Contributors', 'योगदानकर्ता')}
        </button>
        <button
          onClick={() => setActiveSubTab('politicians')}
          className={`flex-1 min-w-[100px] flex items-center justify-center gap-2 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
            activeSubTab === 'politicians' 
              ? 'bg-white text-indigo-600 shadow-sm' 
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <ShieldCheck className={`w-3.5 h-3.5 ${activeSubTab === 'politicians' ? 'text-indigo-600' : 'text-slate-400'}`} />
          {lh('Politicians', 'राजनेता')}
        </button>
      </div>

      {/* SEARCH (Optional but helpful for large lists) */}
      <div className="relative shrink-0">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
          <Users className="w-4 h-4 text-slate-400" />
        </div>
        <input 
          type="text"
          placeholder={activeSubTab === 'contributors' ? lh('Search Contributors...', 'योगदानकर्ताओं को खोजें...') : lh('Search Politicians...', 'राजनेताओं को खोजें...')}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 pl-10 pr-4 text-xs font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
        />
      </div>

      {/* SCROLLABLE CONTENT AREA */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 -mr-2 custom-scrollbar max-h-[450px]">
        {/* TOP CONTRIBUTORS LEADERBOARD */}
        {activeSubTab === 'contributors' && (
          <section className="space-y-3 animate-fadeIn">
            {topContributors.filter(h => h.name.toLowerCase().includes(searchQuery.toLowerCase())).map((hero, index) => (
              <motion.div
                key={hero.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                  className={`flex items-center justify-between p-5 rounded-[32px] border transition-all relative overflow-hidden ${
                  index === 0 ? 'bg-gradient-to-br from-amber-500/10 via-amber-50 to-white border-amber-400 shadow-xl shadow-amber-200/40 ring-1 ring-amber-400/20 scale-[1.02]' :
                  index === 1 ? 'bg-gradient-to-br from-slate-200 via-slate-50 to-white border-slate-300 shadow-xl shadow-slate-200/40 ring-1 ring-slate-300/20 scale-[1.01]' :
                  index === 2 ? 'bg-gradient-to-br from-orange-400/10 via-orange-50 to-white border-orange-300 shadow-md shadow-orange-200/20 scale-[1.01]' : 
                  'bg-white border-slate-100 hover:border-indigo-100'
                }`}
              >
                {index === 0 && (
                  <div className="absolute -top-6 -left-6 w-12 h-12 bg-amber-400/20 rounded-full blur-xl animate-pulse" />
                )}
                {index === 1 && (
                  <div className="absolute -top-6 -right-6 w-12 h-12 bg-slate-400/10 rounded-full blur-xl animate-pulse" />
                )}
                <div className="flex items-center gap-4 relative z-10">
                  <div className="flex flex-col items-center justify-center w-8 shrink-0">
                    {index < 3 ? (
                      <Trophy className={`w-4 h-4 mb-0.5 ${
                        index === 0 ? 'text-amber-500 drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]' : 
                        index === 1 ? 'text-slate-400 drop-shadow-[0_0_8px_rgba(148,163,184,0.4)]' : 'text-orange-500'
                      }`} />
                    ) : (
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Rank</span>
                    )}
                    <span className={`text-sm font-black leading-none ${
                      index === 0 ? 'text-amber-600' : 
                      index === 1 ? 'text-slate-600' : 
                      index === 2 ? 'text-orange-600' : 'text-slate-900'
                    }`}>{index + 1}</span>
                  </div>
                  <div className={`w-12 h-12 rounded-[20px] flex items-center justify-center font-black text-sm relative ${
                    index === 0 ? 'bg-gradient-to-tr from-amber-500 to-yellow-400 text-white shadow-lg shadow-amber-500/40' :
                    index === 1 ? 'bg-gradient-to-tr from-slate-400 to-slate-500 text-white shadow-lg shadow-slate-400/30' :
                    index === 2 ? 'bg-gradient-to-tr from-orange-500 to-amber-600 text-white shadow-lg shadow-orange-500/30' :
                    'bg-slate-100 text-slate-400'
                  }`}>
                    {hero.avatar}
                    {index === 0 && (
                      <div className="absolute -top-1.5 -right-1.5 bg-white rounded-full p-0.5 shadow-sm">
                        <div className="bg-amber-400 rounded-full p-0.5">
                          <Star className="w-2 h-2 text-white fill-current" />
                        </div>
                      </div>
                    )}
                    {index === 1 && (
                      <div className="absolute -top-1.5 -right-1.5 bg-white rounded-full p-0.5 shadow-sm">
                        <div className="bg-slate-400 rounded-full p-0.5">
                          <Trophy className="w-2 h-2 text-white fill-current" />
                        </div>
                      </div>
                    )}
                  </div>
                  <div>
                    <h4 className={`text-xs font-black ${index < 3 ? 'text-slate-900' : 'text-slate-700'}`}>{hero.name}</h4>
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tight">{hero.impact}</span>
                      <span className="w-1 h-1 rounded-full bg-slate-200" />
                      <span className={`text-[9px] font-black uppercase tracking-widest ${
                        index === 0 ? 'text-amber-600' : 
                        index === 1 ? 'text-slate-500' : 
                        index === 2 ? 'text-orange-600' : 'text-indigo-600'
                      }`}>LVL {hero.level}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right relative z-10">
                  <div className={`text-xs font-black ${
                    index === 0 ? 'text-amber-600' : 
                    index === 1 ? 'text-slate-600' : 
                    index === 2 ? 'text-orange-600' : 'text-slate-900'
                  }`}>{hero.credits.toLocaleString()}</div>
                  <div className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Credits</div>
                </div>
              </motion.div>
            ))}
          </section>
        )}

        {/* POLITICIANS LIST (Restyled to match Contributors) */}
        {activeSubTab === 'politicians' && (
          <section className="space-y-3 animate-fadeIn">
            {topPoliticians.filter(r => r.name.toLowerCase().includes(searchQuery.toLowerCase())).map((rep, index) => (
              <div key={rep.id} className="space-y-2">
                <motion.div
                  onClick={() => setExpandedRep(expandedRep === rep.id ? null : rep.id)}
                  className={`flex items-center justify-between p-5 rounded-[32px] border cursor-pointer transition-all relative overflow-hidden ${
                    index === 0 ? 'bg-gradient-to-br from-amber-500/10 via-amber-50 to-white border-amber-400 shadow-xl shadow-amber-200/40 ring-1 ring-amber-400/20 scale-[1.02]' :
                    index === 1 ? 'bg-gradient-to-br from-slate-200 via-slate-50 to-white border-slate-300 shadow-xl shadow-slate-200/40 ring-1 ring-slate-300/20 scale-[1.01]' :
                    index === 2 ? 'bg-gradient-to-br from-orange-400/10 via-orange-50 to-white border-orange-300 shadow-md shadow-orange-200/20 scale-[1.01]' : 
                    'bg-white border-slate-100 hover:border-indigo-100'
                  }`}
                >
                  <div className="flex items-center gap-4 relative z-10">
                    <div className="flex flex-col items-center justify-center w-8 shrink-0">
                      {index < 3 ? (
                        <ShieldCheck className={`w-4 h-4 mb-0.5 ${
                          index === 0 ? 'text-amber-500' : 
                          index === 1 ? 'text-slate-400 drop-shadow-[0_0_8px_rgba(148,163,184,0.4)]' : 'text-orange-500'
                        }`} />
                      ) : (
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Rank</span>
                      )}
                      <span className={`text-sm font-black leading-none ${
                        index === 0 ? 'text-amber-600' : 
                        index === 1 ? 'text-slate-600' : 
                        index === 2 ? 'text-orange-600' : 'text-slate-900'
                      }`}>{index + 1}</span>
                    </div>
                    <div className={`w-12 h-12 rounded-[20px] flex items-center justify-center font-black text-sm relative ${
                      index === 0 ? 'bg-gradient-to-tr from-amber-500 to-yellow-400 text-white shadow-lg shadow-amber-500/40' :
                      index === 1 ? 'bg-gradient-to-tr from-slate-400 to-slate-500 text-white shadow-lg shadow-slate-400/30' :
                      index === 2 ? 'bg-gradient-to-tr from-orange-500 to-amber-600 text-white shadow-lg shadow-orange-500/30' :
                      'bg-slate-100 text-slate-400'
                    }`}>
                      <ShieldCheck className="w-6 h-6" />
                      {index === 0 && (
                        <div className="absolute -top-1.5 -right-1.5 bg-white rounded-full p-0.5 shadow-sm">
                          <div className="bg-amber-400 rounded-full p-0.5">
                            <Star className="w-2 h-2 text-white fill-current" />
                          </div>
                        </div>
                      )}
                      {index === 1 && (
                        <div className="absolute -top-1.5 -right-1.5 bg-white rounded-full p-0.5 shadow-sm">
                          <div className="bg-slate-400 rounded-full p-0.5">
                            <ShieldCheck className="w-2 h-2 text-white fill-current" />
                          </div>
                        </div>
                      )}
                    </div>
                    <div>
                      <h4 className={`text-xs font-black ${index < 3 ? 'text-slate-900' : 'text-slate-700'}`}>{rep.name}</h4>
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tight">{rep.role}</span>
                        <span className="w-1 h-1 rounded-full bg-slate-200" />
                        <span className={`text-[9px] font-black uppercase tracking-widest ${
                          index === 0 ? 'text-amber-600' : 
                          index === 1 ? 'text-slate-500' : 
                          index === 2 ? 'text-orange-600' : 'text-indigo-600'
                        }`}>RANK #{index + 1}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right flex items-center gap-2 relative z-10">
                    <div>
                      <div className={`text-xs font-black ${
                        index === 0 ? 'text-amber-600' : 
                        index === 1 ? 'text-slate-600' : 
                        index === 2 ? 'text-orange-600' : 'text-slate-900'
                      }`}>{rep.totalSubordinates.toLocaleString()}</div>
                      <div className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Members</div>
                    </div>
                    <TrendingUp className={`w-4 h-4 transition-transform ${expandedRep === rep.id ? 'rotate-180' : ''} text-slate-300`} />
                  </div>
                </motion.div>

                {/* Subordinate Explorer Overlay (Simplified for context) */}
                {expandedRep === rep.id && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 bg-slate-50 rounded-[24px] border border-slate-200 space-y-3"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="text-[10px] font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                        <Users className="w-3 h-3 text-indigo-500" />
                        Hierarchy Directory
                      </h5>
                      <span className="text-[9px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full uppercase">
                        {rep.ward}
                      </span>
                    </div>

                    <div className="mb-3 px-3 py-2 bg-indigo-50/50 rounded-xl border border-indigo-100 flex justify-between items-center">
                      <div>
                        <div className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Supporter Contribution</div>
                        <div className="text-xs font-black text-indigo-900">
                          {((supportersCreditsSumMap[rep.id] || 0) * 0.01).toLocaleString(undefined, {maximumFractionDigits: 0})} Credits
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] font-black text-indigo-600 bg-white px-2 py-1 rounded-lg border border-indigo-100 shadow-sm">
                          {rep.credits > 0 ? (((supportersCreditsSumMap[rep.id] || 0) * 0.01 / rep.credits) * 100).toFixed(1) : 0}% of Total
                        </div>
                      </div>
                    </div>

                    {/* Hierarchy Search - Crucial for 10 Lakh members */}
                    <div className="relative">
                      <input 
                        type="text" 
                        placeholder="Search members..."
                        className="w-full bg-white border border-slate-100 rounded-xl py-2 px-3 text-[10px] outline-none focus:border-indigo-300"
                        onChange={(e) => {
                          // Simple UI feedback for large list handling
                          console.log('Searching hierarchy:', e.target.value);
                        }}
                      />
                    </div>

                    <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1">
                      {(supportersMap[rep.id] || []).length > 0 ? (
                        (supportersMap[rep.id] || []).map((sub, sIdx) => (
                          <div key={sub.id} className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-slate-100 hover:border-indigo-200 transition-all">
                            <div className="flex items-center gap-3">
                              <div className="w-7 h-7 rounded-lg bg-indigo-50 flex items-center justify-center text-[9px] font-black text-indigo-500">
                                {sIdx + 1}
                              </div>
                              <div>
                                <p className="text-[10px] font-bold text-slate-900 leading-none mb-1">{sub.name}</p>
                                <p className="text-[8px] font-medium text-slate-400 uppercase tracking-tighter">{sub.credits} Credits</p>
                              </div>
                            </div>
                            <button className="text-[8px] font-black text-indigo-600 hover:underline uppercase tracking-widest">Profile</button>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-4 text-slate-400 text-[9px] font-bold uppercase">
                          No direct supporters found.
                        </div>
                      )}
                    </div>
                    {rep.totalSubordinates && rep.totalSubordinates > 10 && (
                      <div className="pt-2 border-t border-slate-200 text-center">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">
                          + {(rep.totalSubordinates - (supportersMap[rep.id] || []).length).toLocaleString()} more in database
                        </p>
                        <button 
                          className="w-full py-2 bg-white border border-slate-200 rounded-xl text-[9px] font-black text-indigo-600 uppercase tracking-widest hover:bg-indigo-50 transition-all shadow-sm flex items-center justify-center gap-2"
                        >
                          View Full Directory
                        </button>
                      </div>
                    )}
                  </motion.div>
                )}
              </div>
            ))}
          </section>
        )}


      </div>

      {/* Call to Action & Submissions - Fixed at bottom */}
      <div className="space-y-3 pt-4 border-t border-slate-100 shrink-0">
        <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-[28px] flex items-center gap-4">
          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm border border-emerald-100 shrink-0">
            <Award className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-[11px] font-black text-slate-900 uppercase tracking-widest">Contribute & Lead</h3>
            <p className="text-[9px] text-slate-500 font-medium leading-tight">
              Earn credits to join the hall of fame.
            </p>
          </div>
          <button 
            onClick={() => setShowTasksGuidance(true)}
            className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-emerald-700 transition-all"
          >
            Tasks
          </button>
        </div>

        {!currentUser ? (
          <div className="grid grid-cols-2 gap-3 pb-4">
            <button 
              onClick={() => setShowRegisterForm(true)}
              className="flex items-center gap-2 px-3 py-4 bg-indigo-50 border border-indigo-100 rounded-[24px] hover:bg-indigo-100 transition-all group active:scale-95"
            >
              <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0" />
              <span className="text-[9px] font-black text-indigo-900 uppercase tracking-tighter leading-none">
                Register as a Politician
              </span>
            </button>
            <button 
              onClick={() => setShowSupporterForm(true)}
              className="flex items-center gap-2 px-3 py-4 bg-slate-50 border border-slate-200 rounded-[24px] hover:bg-slate-100 transition-all group active:scale-95"
            >
              <Users className="w-4 h-4 text-slate-600 shrink-0" />
              <span className="text-[9px] font-black text-slate-900 uppercase tracking-tighter leading-none text-left">
                Become a Supporter
              </span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 pb-4">
            <button 
              onClick={() => {
                setPolName(currentUser.name);
                setPolRole(currentUser.role || '');
                setPolParty(currentUser.partyName || '');
                setPolEducation(currentUser.education || '');
                setShowRegisterForm(true);
              }}
              className="flex items-center justify-center gap-2 px-3 py-4 bg-indigo-50 border border-indigo-100 rounded-[24px] hover:bg-indigo-100 transition-all group active:scale-95"
            >
              <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0" />
              <span className="text-[9px] font-black text-indigo-900 uppercase tracking-tighter leading-none">
                {currentUser.isPolitician ? 'Manage Profile' : 'Run for Office'}
              </span>
            </button>
            <button 
              onClick={() => {
                if (!currentUser.isPolitician) {
                  setSupName(currentUser.name);
                  setSupParty(currentUser.partyName || '');
                  setSupLeaderIds(currentUser.supportedLeaderIds || (currentUser.supportedLeaderId ? [currentUser.supportedLeaderId] : []));
                  setShowSupporterForm(true);
                }
              }}
              disabled={currentUser.isPolitician}
              className={`flex items-center justify-center gap-2 px-3 py-4 border rounded-[24px] transition-all text-center ${currentUser.isPolitician ? 'bg-slate-100 border-slate-200 opacity-50 cursor-not-allowed' : 'bg-slate-50 border-slate-200 hover:bg-slate-100 group active:scale-95'}`}
            >
              <Users className="w-4 h-4 text-slate-600 shrink-0" />
              <span className="text-[9px] font-black text-slate-900 uppercase tracking-tighter leading-none">
                Manage Allegiance
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
