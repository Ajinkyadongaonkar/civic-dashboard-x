import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { doc, getDoc, setDoc, updateDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';

export const BUILTIN_USERS = [
  { username: 'CZ-58194', name: 'Arjun Sharma', password: 'password123', initialCredits: 750 },
  { username: 'CZ-92048', name: 'Priya Patel', password: 'password456', initialCredits: 450 },
];

interface CreditsContextType {
  userCredits: number;
  addCredits: (amount: number) => void;
  removeCredits: (amount: number) => void;
  setUserCredits: React.Dispatch<React.SetStateAction<number>>;
  pendingDriveCredits: number;
  setPendingDriveCredits: React.Dispatch<React.SetStateAction<number>>;
  currentUser: { username: string; name: string } | null;
  loginUser: (username: string, name: string, credits?: number) => void;
  logoutUser: () => void;
}

const CreditsContext = createContext<CreditsContextType | undefined>(undefined);

export const CreditsProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<{ username: string; name: string } | null>(() => {
    const saved = localStorage.getItem('loggedInCitizen');
    return saved ? JSON.parse(saved) : null;
  });

  const [userCredits, _setUserCredits] = useState<number>(() => {
    const savedUser = localStorage.getItem('loggedInCitizen');
    if (savedUser) {
      const user = JSON.parse(savedUser);
      const userCreditsKey = `credits_${user.username}`;
      const savedCredits = localStorage.getItem(userCreditsKey);
      if (savedCredits !== null) {
        return parseInt(savedCredits, 10);
      }
      const found = BUILTIN_USERS.find(u => u.username === user.username);
      return found ? found.initialCredits : 500;
    }
    return 500;
  });

  const [pendingDriveCredits, setPendingDriveCredits] = useState<number>(0);

  // Initialize builtin users in Firestore if they do not exist yet
  useEffect(() => {
    const initBuiltin = async () => {
      for (const u of BUILTIN_USERS) {
        try {
          const userRef = doc(db, 'citizens', u.username);
          const snap = await getDoc(userRef);
          if (!snap.exists()) {
            await setDoc(userRef, {
              username: u.username,
              name: u.name,
              password: u.password,
              credits: u.initialCredits,
              level: 1,
              createdAt: new Date().toISOString()
            });
          }
        } catch (err) {
          console.error("Failed to seed builtin user:", err);
        }
      }
    };
    initBuiltin();
  }, []);

  // Listen to Firestore changes in real-time to keep credits synced without stale overwrites
  useEffect(() => {
    if (!currentUser) return;

    const userRef = doc(db, 'citizens', currentUser.username);
    const unsubscribe = onSnapshot(userRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        if (data.credits !== undefined) {
          _setUserCredits(data.credits);
          const userCreditsKey = `credits_${currentUser.username}`;
          localStorage.setItem(userCreditsKey, data.credits.toString());
        }
      }
    });

    return () => unsubscribe();
  }, [currentUser]);

  // Wrapped setUserCredits function to propagate updates to Firestore and localStorage
  const setUserCredits: React.Dispatch<React.SetStateAction<number>> = (value) => {
    _setUserCredits(prev => {
      const targetValue = typeof value === 'function' ? (value as Function)(prev) : value;

      if (currentUser) {
        const userCreditsKey = `credits_${currentUser.username}`;
        localStorage.setItem(userCreditsKey, targetValue.toString());

        const userRef = doc(db, 'citizens', currentUser.username);
        setDoc(userRef, { credits: targetValue }, { merge: true }).catch(err => {
          console.error("Failed to sync credits to Firestore:", err);
        });
      }

      return targetValue;
    });
  };

  const addCredits = (amount: number) => {
    setUserCredits(prev => prev + amount);
  };

  const removeCredits = (amount: number) => {
    setUserCredits(prev => Math.max(0, prev - amount));
  };

  const loginUser = (username: string, name: string, credits?: number) => {
    const user = { username, name };
    setCurrentUser(user);
    localStorage.setItem('loggedInCitizen', JSON.stringify(user));
    
    let targetCredits = 500;
    if (credits !== undefined) {
      targetCredits = credits;
    } else {
      // Load credits for this user
      const userCreditsKey = `credits_${username}`;
      const savedCredits = localStorage.getItem(userCreditsKey);
      if (savedCredits !== null) {
        targetCredits = parseInt(savedCredits, 10);
      } else {
        const found = BUILTIN_USERS.find(u => u.username === username);
        targetCredits = found ? found.initialCredits : 500;
      }
    }

    _setUserCredits(targetCredits);
    
    const userCreditsKey = `credits_${username}`;
    localStorage.setItem(userCreditsKey, targetCredits.toString());

    // Seed/sync login credits to Firestore explicitly for this username
    const userRef = doc(db, 'citizens', username);
    setDoc(userRef, { credits: targetCredits }, { merge: true }).catch(err => {
      console.error("Failed to sync login credits to Firestore:", err);
    });
  };

  const logoutUser = () => {
    setCurrentUser(null);
    localStorage.removeItem('loggedInCitizen');
    _setUserCredits(500);
  };

  return (
    <CreditsContext.Provider value={{ 
      userCredits, 
      addCredits, 
      removeCredits, 
      setUserCredits, 
      pendingDriveCredits, 
      setPendingDriveCredits,
      currentUser,
      loginUser,
      logoutUser
    }}>
      {children}
    </CreditsContext.Provider>
  );
};

export const useCredits = () => {
  const context = useContext(CreditsContext);
  if (!context) {
    throw new Error('useCredits must be used within a CreditsProvider');
  }
  return context;
};
