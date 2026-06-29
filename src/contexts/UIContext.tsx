import React, { createContext, useContext, useState, ReactNode } from 'react';

type TabType = 'home' | 'map' | 'drives' | 'settings' | 'hierarchy' | 'water' | 'parks' | 'roads' | 'waste' | 'ecology' | 'safety' | 'animals' | 'lights' | 'womens_safety' | 'safety_details' | 'rewards' | 'report' | 'cleanup' | 'plantation' | 'community_hero' | 'voting' | 'community_verification' | 'my_reports' | 'infrastructure';

interface UIContextType {
  activeTab: TabType;
  setActiveTab: React.Dispatch<React.SetStateAction<TabType>>;
  viewportMode: 'desktop' | 'android';
  setViewportMode: React.Dispatch<React.SetStateAction<'desktop' | 'android'>>;
  showAndroidSimulator: boolean;
  setShowAndroidSimulator: React.Dispatch<React.SetStateAction<boolean>>;
  simulatedTab: TabType;
  setSimulatedTab: React.Dispatch<React.SetStateAction<TabType>>;
}

const UIContext = createContext<UIContextType | undefined>(undefined);

export const UIProvider = ({ children }: { children: ReactNode }) => {
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [viewportMode, setViewportMode] = useState<'desktop' | 'android'>('android');
  const [showAndroidSimulator, setShowAndroidSimulator] = useState(false);
  const [simulatedTab, setSimulatedTab] = useState<TabType>('home');

  return (
    <UIContext.Provider value={{ activeTab, setActiveTab, viewportMode, setViewportMode, showAndroidSimulator, setShowAndroidSimulator, simulatedTab, setSimulatedTab }}>
      {children}
    </UIContext.Provider>
  );
};

export const useUI = () => {
  const context = useContext(UIContext);
  if (!context) {
    throw new Error('useUI must be used within a UIProvider');
  }
  return context;
};
