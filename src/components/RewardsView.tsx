import React, { useState, useEffect } from 'react';
import { Droplet, Trees, Shield, Leaf, Trash2, Trophy, Award, Lightbulb, Send, User, Users, Sun, Moon, Zap, Book, Camera, MapPin, ArrowUpCircle, Receipt, ShoppingBag, Vote, ArrowLeft, CheckCircle2, AlertCircle, History, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { Badge } from '../types';
import { useCredits } from '../contexts/CreditsContext';
import { doc, getDoc, updateDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';

const MOCK_BADGES: Badge[] = [
  { id: '1', name: 'Water Guardian', description: 'Conserved 100L of water', level: 3, maxLevel: 5, category: 'Water', icon: 'droplet' },
  { id: '2', name: 'Green Thumb', description: 'Planted 10 trees', level: 2, maxLevel: 5, category: 'Parks', icon: 'trees' },
  { id: '3', name: 'Sentinel', description: 'Reported 5 safety hazards', level: 4, maxLevel: 5, category: 'Safety', icon: 'shield' },
  { id: '4', name: 'Eco Warrior', description: 'Participated in 3 clean-up drives', level: 1, maxLevel: 5, category: 'Waste', icon: 'trash2' },
  { id: '5', name: 'Street Light Fixer', description: 'Resolved 20 streetlight issues', level: 2, maxLevel: 5, category: 'Lights', icon: 'lightbulb' },
  { id: '6', name: 'Road Safety Expert', description: 'Reported 10 road hazards', level: 3, maxLevel: 5, category: 'Roads', icon: 'shield' },
  { id: '7', name: 'Tree Hugger', description: 'Adopted 5 trees', level: 1, maxLevel: 5, category: 'Parks', icon: 'leaf' },
  { id: '8', name: 'Clean Street Champion', description: 'Reported 15 waste issues', level: 4, maxLevel: 5, category: 'Waste', icon: 'trash2' },
  { id: '9', name: 'Water Saver', description: 'Reported 10 water leaks', level: 2, maxLevel: 5, category: 'Water', icon: 'droplet' },
  { id: '10', name: 'Community Organizer', description: 'Hosted 2 community meetings', level: 3, maxLevel: 5, category: 'Social', icon: 'users' },
  { id: '11', name: 'Early Bird', description: 'Reported 5 incidents before 8 AM', level: 1, maxLevel: 5, category: 'General', icon: 'sun' },
  { id: '12', name: 'Safety Hero', description: 'Reported 20 night-time hazards', level: 5, maxLevel: 5, category: 'Safety', icon: 'moon' },
  { id: '13', name: 'Power Saver', description: 'Reported 10 faulty power grid items', level: 2, maxLevel: 5, category: 'Infrastructure', icon: 'zap' },
  { id: '14', name: 'Knowledge Seeker', description: 'Read 5 city project reports', level: 1, maxLevel: 5, category: 'General', icon: 'book' },
  { id: '15', name: 'Photographer', description: 'Uploaded 20 verified photos', level: 4, maxLevel: 5, category: 'General', icon: 'camera' },
  { id: '16', name: 'Frequent Traveler', description: 'Reported 10 road conditions', level: 2, maxLevel: 5, category: 'Roads', icon: 'mapPin' },
];

const IconMap = {
  droplet: Droplet,
  trees: Trees,
  shield: Shield,
  leaf: Leaf,
  trash2: Trash2,
  lightbulb: Lightbulb,
  users: Users,
  sun: Sun,
  moon: Moon,
  zap: Zap,
  book: Book,
  camera: Camera,
  mapPin: MapPin,
};

interface RewardsViewProps {
  userCredits: number;
}

interface TransferRecord {
  id: string;
  type?: 'sent' | 'received';
  sender?: string;
  senderName?: string;
  recipient: string;
  recipientName?: string;
  amount: number;
  timestamp: string;
  timestampMs?: number;
}

export function RewardsView({ userCredits: propCredits }: RewardsViewProps) {
  const isHindi = localStorage.getItem('appLanguage') === 'hi';
  const lh = (en: string, hi: string) => isHindi ? hi : en;
  const { currentUser, userCredits, setUserCredits } = useCredits();

  const [activeTab, setActiveTab] = useState<'credits' | 'badges' | 'transfer'>('credits');
  const [showShops, setShowShops] = useState(false);

  // Transfer Form States
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [isTransferring, setIsTransferring] = useState(false);
  const [history, setHistory] = useState<TransferRecord[]>([]);

  // Set recipient empty by default so it must be given by the user
  useEffect(() => {
    setRecipient('');
  }, [currentUser]);

  // Sync transfer history from Firestore in real-time
  useEffect(() => {
    if (!currentUser) return;

    const userRef = doc(db, 'citizens', currentUser.username);
    const unsubscribe = onSnapshot(userRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        if (data.transfers && Array.isArray(data.transfers)) {
          // Sort transfers by timestampMs descending (newest first)
          const sorted = [...data.transfers].sort((a: any, b: any) => {
            const timeA = a.timestampMs || 0;
            const timeB = b.timestampMs || 0;
            return timeB - timeA;
          });
          setHistory(sorted);
        } else {
          setHistory([]);
        }
      } else {
        setHistory([]);
      }
    });

    return () => unsubscribe();
  }, [currentUser]);

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    setIsTransferring(true);

    const cleanRecipient = recipient.trim().toUpperCase();
    const cleanAmount = parseInt(amount, 10);

    if (!cleanRecipient) {
      setStatus({
        type: 'error',
        message: lh('Please specify a valid Recipient ID or Username.', 'कृपया एक मान्य प्राप्तकर्ता आईडी या उपयोगकर्ता नाम निर्दिष्ट करें।')
      });
      setIsTransferring(false);
      return;
    }

    if (currentUser && cleanRecipient === currentUser.username) {
      setStatus({
        type: 'error',
        message: lh('You cannot transfer credits to yourself.', 'आप स्वयं को क्रेडिट स्थानांतरित नहीं कर सकते।')
      });
      setIsTransferring(false);
      return;
    }

    if (isNaN(cleanAmount) || cleanAmount <= 0) {
      setStatus({
        type: 'error',
        message: lh('Please enter a positive amount of credits to transfer.', 'कृपया स्थानांतरित करने के लिए क्रेडिट की सकारात्मक संख्या दर्ज करें।')
      });
      setIsTransferring(false);
      return;
    }

    if (cleanAmount > userCredits) {
      setStatus({
        type: 'error',
        message: lh(`Insufficient funds! Your current balance is ${userCredits} Credits.`, `अपर्याप्त कोष! आपका वर्तमान शेष ${userCredits} क्रेडिट है।`)
      });
      setIsTransferring(false);
      return;
    }

    try {
      // 1. Verify recipient exists in the Firestore database
      const recipientRef = doc(db, 'citizens', cleanRecipient);
      const recipientSnap = await getDoc(recipientRef);

      if (!recipientSnap.exists()) {
        setStatus({
          type: 'error',
          message: lh(`Recipient username "${cleanRecipient}" does not exist in the database.`, `प्राप्तकर्ता उपयोगकर्ता नाम "${cleanRecipient}" डेटाबेस में मौजूद नहीं है।`)
        });
        setIsTransferring(false);
        return;
      }

      const recipientData = recipientSnap.data();
      const currentRecipientCredits = recipientData.credits || 0;
      const recipientTransfers = recipientData.transfers || [];

      // Get latest sender data
      if (!currentUser) return;
      const senderRef = doc(db, 'citizens', currentUser.username);
      const senderSnap = await getDoc(senderRef);
      const senderData = senderSnap.exists() ? senderSnap.data() : {};
      const senderTransfers = senderData.transfers || [];

      const txId = `tx-${Date.now()}`;
      const timestampMs = Date.now();
      const timestampStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      // Create outgoing transfer record for the sender
      const outgoingRecord: TransferRecord = {
        id: txId,
        type: 'sent',
        sender: currentUser.username,
        senderName: currentUser.name || currentUser.username,
        recipient: cleanRecipient,
        recipientName: recipientData.name || cleanRecipient,
        amount: cleanAmount,
        timestamp: timestampStr,
        timestampMs: timestampMs
      };

      // Create incoming transfer record for the recipient
      const incomingRecord: TransferRecord = {
        id: txId,
        type: 'received',
        sender: currentUser.username,
        senderName: currentUser.name || currentUser.username,
        recipient: cleanRecipient,
        recipientName: recipientData.name || cleanRecipient,
        amount: cleanAmount,
        timestamp: timestampStr,
        timestampMs: timestampMs
      };

      // 2. Add credits to the recipient's Firestore balance and transactions
      await updateDoc(recipientRef, {
        credits: currentRecipientCredits + cleanAmount,
        transfers: [incomingRecord, ...recipientTransfers]
      });

      // 3. Subtract credits from the sender's balance and transactions
      await updateDoc(senderRef, {
        credits: Math.max(0, userCredits - cleanAmount),
        transfers: [outgoingRecord, ...senderTransfers]
      });

      setUserCredits(prev => Math.max(0, prev - cleanAmount));
      setRecipient('');
      setAmount('');
      setStatus({
        type: 'success',
        message: lh(`Successfully transferred ${cleanAmount} credits to ${recipientData.name || cleanRecipient} (${cleanRecipient})!`, `${recipientData.name || cleanRecipient} (${cleanRecipient}) को ${cleanAmount} क्रेडिट सफलतापूर्वक स्थानांतरित कर दिए गए हैं!`)
      });
    } catch (err) {
      console.error('Failed to complete credit transfer in Firestore:', err);
      setStatus({
        type: 'error',
        message: lh('Database connection failure. Could not complete secure credit transfer.', 'डेटाबेस कनेक्शन विफलता। सुरक्षित क्रेडिट स्थानांतरण पूरा नहीं किया जा सका।')
      });
    } finally {
      setIsTransferring(false);
    }
  };

  const MOCK_SHOPS = [
    { id: 's1', name: 'Community Grocers', distance: '0.2 km' },
    { id: 's2', name: 'Green Books Cafe', distance: '0.5 km' },
    { id: 's3', name: 'Local Artisan Hub', distance: '0.8 km' },
  ];

  return (
    <div className="px-6 py-4 space-y-6 animate-fadeIn">
      <div className="flex items-center space-x-3 mb-6">
        <Trophy className="w-6 h-6 text-indigo-600" />
        <h2 className="text-xl font-extrabold text-slate-900">{lh('Rewards', 'पुरस्कार')}</h2>
      </div>
      
      {/* Tab Switcher */}
      {!showShops && (
        <div className="flex bg-slate-100 p-1 rounded-full">
            <button
            onClick={() => setActiveTab('credits')}
            className={`flex-1 py-2 text-sm font-bold rounded-full transition-all ${activeTab === 'credits' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500'}`}
            >
            {lh('Credits', 'क्रेडिट')}
            </button>
            <button
            onClick={() => setActiveTab('badges')}
            className={`flex-1 py-2 text-sm font-bold rounded-full transition-all ${activeTab === 'badges' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500'}`}
            >
            {lh('Badges', 'बैज')}
            </button>
            <button
            onClick={() => setActiveTab('transfer')}
            className={`flex-1 py-2 text-sm font-bold rounded-full transition-all ${activeTab === 'transfer' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500'}`}
            >
            {lh('Transfer', 'स्थानांतरण')}
            </button>
        </div>
      )}

      {activeTab === 'credits' && !showShops && (
        <div className="space-y-6">
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm text-center">
            <div className={`text-5xl font-extrabold mb-2 ${userCredits < 0 ? 'text-rose-600' : 'text-indigo-600'}`}>
              {userCredits.toLocaleString()}
            </div>
            <div className="text-slate-500 font-medium">Total Credits Earned</div>
            <p className="text-xs text-slate-400 mt-4">Keep participating in community activities to earn more!</p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-left">
            <h4 className="font-bold text-slate-900 mb-4">Ways to spend your credits:</h4>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <ArrowUpCircle className="w-5 h-5 text-indigo-500 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-slate-900">Task Prioritization</p>
                  <p className="text-xs text-slate-500">Boost your reported issues to get them resolved faster.</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <Receipt className="w-5 h-5 text-indigo-500 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-slate-900">Bill Payments</p>
                  <p className="text-xs text-slate-500">Apply credits towards your local government utility bills.</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <Vote className="w-5 h-5 text-indigo-500 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-slate-900">Community Voting</p>
                  <p className="text-xs text-slate-500">Spend credits to boost your vote in 6-month cycles.</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <ShoppingBag className="w-5 h-5 text-indigo-500 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-slate-900">Local Merchant Redemption</p>
                  <p className="text-xs text-slate-500">Redeem credits at participating shops in your area.</p>
                  <button onClick={() => setShowShops(true)} className="mt-2 text-xs font-bold text-indigo-600 underline cursor-pointer">View Nearby Shops</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showShops && (
        <div className="space-y-4 animate-fadeIn">
            <button onClick={() => setShowShops(false)} className="flex items-center space-x-2 text-sm font-bold text-slate-600 mb-4 cursor-pointer">
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Credits</span>
            </button>
            <h3 className="text-lg font-bold text-slate-900">Nearby Shops</h3>
            {MOCK_SHOPS.map(shop => (
                <div key={shop.id} className="bg-white p-4 rounded-xl border border-slate-200 flex justify-between items-center">
                    <div className="flex items-center space-x-3">
                        <ShoppingBag className="w-5 h-5 text-indigo-500" />
                        <p className="text-sm font-bold text-slate-900">{shop.name}</p>
                    </div>
                    <span className="text-xs text-slate-500 font-medium">{shop.distance}</span>
                </div>
            ))}
        </div>
      )}

      {activeTab === 'badges' && !showShops && (
        <div className="grid grid-cols-2 gap-4">
          {MOCK_BADGES.map((badge) => {
            const Icon = IconMap[badge.icon];
            return (
              <div key={badge.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center text-center">
                <div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center mb-3">
                  <Icon className="w-6 h-6 text-indigo-600" />
                </div>
                <h3 className="text-sm font-bold text-slate-900 mb-1">{badge.name}</h3>
                <p className="text-[10px] text-slate-500 mb-3">{badge.description}</p>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div 
                    className="bg-indigo-500 h-2 rounded-full" 
                    style={{ width: `${(badge.level / badge.maxLevel) * 100}%` }}
                  />
                </div>
                <span className="text-[10px] font-bold text-slate-400 mt-1">Level {badge.level} / {badge.maxLevel}</span>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'transfer' && !showShops && (
        <div className="space-y-6">
          <form onSubmit={handleTransfer} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-lg font-bold text-slate-900">{lh('Transfer Credits', 'क्रेडिट स्थानांतरित करें')}</h3>
              
              <div className="bg-indigo-50/50 border border-indigo-100 p-3.5 rounded-xl text-[10px] text-slate-600 leading-relaxed space-y-1">
                <p className="font-bold text-indigo-800 flex items-center gap-1">
                  <Shield className="w-3.5 h-3.5 text-indigo-600" />
                  {lh('Primary Key Uniqueness Guaranteed', 'प्राथमिक कुंजी विशिष्टता की गारंटी')}
                </p>
                <p>
                  {lh(
                    "Each citizen has a globally unique, non-duplicable username that acts as a secure Primary Key. Even if two citizens share the same display name, credit transfers target distinct usernames to ensure flawless transactions.",
                    "प्रत्येक नागरिक के पास एक विशिष्ट, गैर-नकल उपयोगकर्ता नाम है जो एक सुरक्षित प्राथमिक कुंजी के रूप में कार्य करता है। भले ही दो नागरिकों का नाम एक ही हो, क्रेडिट स्थानांतरण त्रुटिहीन लेनदेन सुनिश्चित करने के लिए विशिष्ट उपयोगकर्ता नामों को लक्षित करते हैं।"
                  )}
                </p>
              </div>

              {status && (
                <div className={`p-4 rounded-xl flex items-start gap-3 border ${
                  status.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'
                }`}>
                  {status.type === 'success' ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  )}
                  <p className="text-xs font-semibold leading-relaxed">{status.message}</p>
                </div>
              )}

              <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500">{lh('Recipient ID/Name', 'प्राप्तकर्ता आईडी/नाम')}</label>
                  <div className="relative">
                      <User className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                      <input 
                        type="text" 
                        value={recipient}
                        onChange={(e) => setRecipient(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-semibold" 
                        placeholder={lh('e.g. citizen_user_456', 'जैसे citizen_user_456')} 
                      />
                  </div>
              </div>

              <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-slate-500">{lh('Amount', 'राशि')}</label>
                    <span className="text-[10px] text-slate-400 font-bold">
                      {lh('Balance:', 'शेष:')} {userCredits} {lh('Credits', 'क्रेडिट')}
                    </span>
                  </div>
                  <input 
                    type="number" 
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-semibold" 
                    placeholder="0" 
                    min="1"
                  />
              </div>

              <button 
                type="submit"
                disabled={isTransferring}
                className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold flex items-center justify-center space-x-2 hover:bg-indigo-700 active:scale-[0.98] transition-all cursor-pointer shadow-sm shadow-indigo-200 disabled:bg-indigo-400"
              >
                  <Send className="w-4 h-4" />
                  <span>{isTransferring ? lh('Transferring...', 'स्थानांतरित किया जा रहा है...') : lh('Send Credits', 'क्रेडिट भेजें')}</span>
              </button>
          </form>

          {/* Transfer History */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <History className="w-4 h-4 text-slate-400" />
              {lh('Recent Transfers', 'हालिया स्थानान्तरण')}
            </h4>

            {history.length === 0 ? (
              <div className="text-center py-6 text-slate-400 text-xs font-semibold">
                {lh('No credit transfers made yet.', 'अभी तक कोई क्रेडिट स्थानांतरण नहीं किया गया है।')}
              </div>
            ) : (
              <div className="space-y-3">
                {history.map((record) => {
                  const isReceived = record.type === 'received';
                  return (
                    <div key={record.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100 animate-fadeIn">
                      <div className="flex items-center gap-2.5">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                          isReceived ? 'bg-emerald-50 text-emerald-600' : 'bg-indigo-50 text-indigo-600'
                        }`}>
                          {isReceived ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900">
                            {isReceived 
                              ? lh(`From: ${record.senderName || record.sender}`, `से: ${record.senderName || record.sender}`)
                              : lh(`To: ${record.recipientName || record.recipient}`, `को: ${record.recipientName || record.recipient}`)
                            }
                          </p>
                          <p className="text-[10px] text-slate-400 font-semibold">{record.timestamp}</p>
                        </div>
                      </div>
                      <span className={`text-xs font-black ${
                        isReceived ? 'text-emerald-600' : 'text-rose-600'
                      }`}>
                        {isReceived ? '+' : '-'}{record.amount} Cr
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
