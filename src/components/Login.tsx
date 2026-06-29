import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, User, Lock, CheckCircle2, Copy, AlertCircle, UserPlus, ArrowRight } from 'lucide-react';
import { useCredits, BUILTIN_USERS } from '../contexts/CreditsContext';
import { doc, getDoc, setDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';

interface LoginProps {
  onLogin: (password: string) => void;
  initialPassword: string;
}

export const Login: React.FC<LoginProps> = ({ onLogin, initialPassword }) => {
  const [activeTab, setActiveTab] = useState<'signin' | 'register'>('signin');
  
  // Sign In States
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [signInError, setSignInError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Registration States
  const [regName, setRegName] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regError, setRegError] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState<{ username: string; name: string } | null>(null);

  const { loginUser } = useCredits();

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignInError('');
    setIsLoggingIn(true);
    
    const cleanUser = username.trim().toUpperCase();

    // Redirect to government portal if they use the gov credentials here
    if (password === 'gov 1234' || cleanUser === 'GOV 1234' || (cleanUser === 'GOV' && password === '1234')) {
      onLogin(password);
      setIsLoggingIn(false);
      return;
    }

    if (!cleanUser || !password) {
      setSignInError('Please fill in all fields');
      setIsLoggingIn(false);
      return;
    }

    try {
      // Look up user in Firestore 'citizens' collection
      const userRef = doc(db, 'citizens', cleanUser);
      const snap = await getDoc(userRef);

      if (snap.exists()) {
        const userData = snap.data();
        if (userData.password === password) {
          loginUser(cleanUser, userData.name, userData.credits);
          onLogin(password);
          setIsLoggingIn(false);
          return;
        }
      }
      
      // Fallback: check if they entered the default "user" login to be developer friendly
      if (cleanUser.toLowerCase() === 'user' && password === initialPassword) {
        loginUser('user', 'Default Citizen', 500);
        onLogin(password);
        setIsLoggingIn(false);
        return;
      }

      // Check if it's a government employee username to guide them
      const employeesRef = collection(db, 'employees');
      const q = query(employeesRef, where('username', '==', username.trim().toLowerCase()));
      const empSnap = await getDocs(q);
      
      if (!empSnap.empty) {
        setSignInError('These are Government Employee credentials. Please switch to the "Government" Portal (using the switcher button in the bottom right corner of the screen) to sign in securely.');
        setIsLoggingIn(false);
        return;
      }

      setSignInError('Invalid system-assigned Username or Password.');
    } catch (err) {
      console.error(err);
      setSignInError('Unable to connect to secure login database.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');
    setIsRegistering(true);

    const cleanName = regName.trim();

    if (!cleanName) {
      setRegError('Please enter your full name.');
      setIsRegistering(false);
      return;
    }

    if (regPassword.length < 4) {
      setRegError('Password must be at least 4 characters long.');
      setIsRegistering(false);
      return;
    }

    try {
      // Choose/generate a unique ID acting as a secure primary key
      let uniqueId = '';
      let isUnique = false;
      let attempts = 0;

      while (!isUnique && attempts < 10) {
        attempts++;
        const randNum = Math.floor(10000 + Math.random() * 90000);
        uniqueId = `CZ-${randNum}`;
        const userRef = doc(db, 'citizens', uniqueId);
        const snap = await getDoc(userRef);
        if (!snap.exists()) {
          isUnique = true;
        }
      }

      if (!isUnique) {
        setRegError('Failed to generate a unique system ID. Please try again.');
        setIsRegistering(false);
        return;
      }

      // Save user to Firestore 'citizens' collection
      const newUserDoc = {
        username: uniqueId,
        name: cleanName,
        password: regPassword,
        credits: 500, // Initial credits
        level: 1,
        createdAt: new Date().toISOString()
      };

      await setDoc(doc(db, 'citizens', uniqueId), newUserDoc);

      setRegistrationSuccess({
        username: uniqueId,
        name: cleanName
      });
      
      setRegName('');
      setRegPassword('');
    } catch (err) {
      console.error(err);
      setRegError('Failed to record new user in Firestore database.');
    } finally {
      setIsRegistering(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-6">
      <motion.div 
         initial={{ opacity: 0, y: 20 }}
         animate={{ opacity: 1, y: 0 }}
         className="w-full max-w-md bg-white rounded-[32px] p-8 shadow-2xl border border-slate-200"
      >
        <div className="flex flex-col items-center mb-6">
          <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center mb-3 shadow-lg shadow-indigo-200">
            <Shield className="w-7 h-7 text-white" />
          </div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">CivicPulse Dashboard</h2>
          <p className="text-xs text-slate-500 font-medium mt-0.5">Unified Citizen Portal</p>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-slate-100 p-1 rounded-2xl mb-6">
          <button
            id="tab-signin-btn"
            onClick={() => {
              setActiveTab('signin');
              setRegistrationSuccess(null);
            }}
            className={`flex-1 py-2 text-xs font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
              activeTab === 'signin' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            Sign In
          </button>
          <button
            id="tab-register-btn"
            onClick={() => setActiveTab('register')}
            className={`flex-1 py-2 text-xs font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
              activeTab === 'register' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            Register Citizen
          </button>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'signin' ? (
            <motion.div
              key="signin"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.15 }}
            >
              <form onSubmit={handleSignIn} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest pl-1">System Username (Unique Key)</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                    <input 
                      id="signin-username-input"
                      type="text" 
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm font-semibold focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                      placeholder="e.g. CZ-58194"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest pl-1">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                    <input 
                      id="signin-password-input"
                      type="password" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm font-semibold focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                {signInError && (
                  <div className="bg-rose-50 border border-rose-100 p-3 rounded-xl flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />
                    <span className="text-[11px] font-bold text-rose-700 leading-normal">{signInError}</span>
                  </div>
                )}

                <button 
                  id="signin-submit-btn"
                  type="submit"
                  disabled={isLoggingIn}
                  className="w-full bg-indigo-600 text-white font-black py-3.5 rounded-xl shadow-md shadow-indigo-100 hover:bg-indigo-700 active:scale-[0.98] transition-all uppercase tracking-widest text-[11px] cursor-pointer flex items-center justify-center gap-1.5"
                >
                  {isLoggingIn ? 'Verifying Credentials...' : 'Sign In'}
                  {!isLoggingIn && <ArrowRight className="w-3.5 h-3.5" />}
                </button>
              </form>

              {/* Demo Credentials Section */}
              <div className="mt-6 pt-5 border-t border-slate-100 space-y-3">
                <p className="text-[9px] font-mono text-slate-400 font-bold uppercase tracking-widest text-center">Demo Citizen Accounts (System IDs)</p>
                <div className="grid grid-cols-2 gap-2.5 text-[9px] font-mono text-slate-600">
                   {BUILTIN_USERS.map((u) => (
                     <div 
                       key={u.username}
                       onClick={() => {
                         setUsername(u.username);
                         setPassword(u.password);
                       }}
                       className="bg-slate-50 hover:bg-indigo-50/50 hover:border-indigo-200 p-2.5 rounded-xl border border-slate-100 flex flex-col cursor-pointer transition-colors"
                     >
                       <span className="font-bold text-slate-900 mb-0.5">{u.name}</span>
                       <span>ID: <span className="font-black text-indigo-600">{u.username}</span></span>
                       <span>Pass: <span className="font-black text-indigo-600">{u.password}</span></span>
                     </div>
                   ))}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="register"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.15 }}
              className="space-y-4"
            >
              {registrationSuccess ? (
                <motion.div 
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="bg-emerald-50/70 border border-emerald-100 p-5 rounded-2xl text-center space-y-4"
                >
                  <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-black text-emerald-950 text-sm">Citizen Registered!</h3>
                    <p className="text-[11px] text-emerald-800 font-medium">Your account was saved securely in the cloud database.</p>
                  </div>

                  <div className="bg-white p-3 rounded-xl border border-emerald-150 space-y-2">
                    <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest block">Your Unique Login ID</span>
                    <div className="flex items-center justify-between bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">
                      <span className="font-mono font-black text-sm text-indigo-600">{registrationSuccess.username}</span>
                      <button 
                        id="copy-reg-username-btn"
                        onClick={() => copyToClipboard(registrationSuccess.username)}
                        className="text-slate-400 hover:text-indigo-600 p-1 rounded-md hover:bg-slate-100 transition-colors cursor-pointer"
                        title="Copy to clipboard"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="text-[10px] text-slate-500 font-medium leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100 text-left space-y-1">
                    <p className="font-bold text-slate-700">Why a random string instead of your name?</p>
                    <p>To support database integrity, this unique identifier acts as your primary key. Even if another citizen with the exact name <strong>"{registrationSuccess.name}"</strong> registers, both accounts remain uniquely isolated, preventing credit duplications.</p>
                  </div>

                  <button
                    id="back-to-signin-btn"
                    onClick={() => {
                      setUsername(registrationSuccess.username);
                      setPassword('');
                      setRegistrationSuccess(null);
                      setActiveTab('signin');
                    }}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-3 rounded-xl text-xs uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center gap-1"
                  >
                    Proceed to Sign In
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest pl-1">Full Display Name</label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                      <input 
                        id="register-name-input"
                        type="text" 
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm font-semibold focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                        placeholder="e.g. Arjun Sharma"
                      />
                    </div>
                    <span className="text-[9px] text-slate-400 pl-1 leading-normal block">
                      Multiple citizens can have identical names. Your identity is kept safe via database isolation.
                    </span>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest pl-1">Choose Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                      <input 
                        id="register-password-input"
                        type="password" 
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm font-semibold focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                        placeholder="••••••••"
                      />
                    </div>
                  </div>

                  {regError && (
                    <div className="bg-rose-50 border border-rose-100 p-3 rounded-xl flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />
                      <span className="text-[11px] font-bold text-rose-700 leading-normal">{regError}</span>
                    </div>
                  )}

                  <button 
                    id="register-submit-btn"
                    type="submit"
                    disabled={isRegistering}
                    className="w-full bg-indigo-600 text-white font-black py-3.5 rounded-xl shadow-md shadow-indigo-100 hover:bg-indigo-700 active:scale-[0.98] transition-all uppercase tracking-widest text-[11px] cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    {isRegistering ? 'Generating Secure ID...' : 'Register as Citizen'}
                    {!isRegistering && <UserPlus className="w-3.5 h-3.5" />}
                  </button>
                </form>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
