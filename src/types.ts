export type ActiveLayerType = 'All' | 'Broken Assets' | 'Ecology' | 'Infrastructure' | 'Water' | 'Roads' | 'Safety' | 'Waste';

export interface Badge {
  id: string;
  name: string;
  description: string;
  level: number;
  maxLevel: number;
  category: string;
  icon: 'droplet' | 'trees' | 'shield' | 'leaf' | 'trash2' | 'lightbulb' | 'users' | 'sun' | 'moon' | 'zap' | 'book' | 'camera' | 'mapPin';
}

export interface CivicIncident {
  id: string;
  title: string;
  category: 'Water & Sanitation' | 'Parks & Playgrounds' | 'Roads & Potholes' | 'Streetlights & Grid' | 'Waste Management' | 'Greenery & Ecology' | 'Public Safety' | 'Women\'s Safety' | 'Animal Safety' | 'Public Infrastructure' | 'Voting' | 'Broken Assets' | 'Ecology' | 'Infrastructure' | 'Roads & Infrastructure' | 'Streetlights & Utilities' | 'Greenery & Environment' | 'Public Safety & Welfare' | 'Animal Welfare & Safety' | 'Other';
  ward: string;
  coordinates: { x: number; y: number };
  status: 'Awaiting Verification' | 'Pending' | 'Dispatched' | 'Resolved' | 'Closed' | 'Retracted';
  timestamp: string;
  description: string;
  reportedBy: string;
  photoUrl?: string;
  beforeImages?: string[];
  resolutionImages?: string[];
  severity: 'low' | 'medium' | 'high' | 'critical';
  targetOffices?: string[];
  verificationCount: number;
  verifiedBy: string[];
  resolvedAt?: string;
  reporterVerificationStatus?: 'Pending' | 'Verified' | 'Disagreed';
  neighborVerificationCount?: number;
  neighborDisagreementCount?: number;
  votes?: Record<string, boolean>; // userId -> isAgree
  resolutionVotes?: Record<string, boolean>; // userId -> isAgree
  aiAnalysis?: {
    decision: 'Community' | 'Government';
    reason: string;
    feedbackToReporter: string;
    assignedDepartments: string[];
    analyzedSeverity: 'low' | 'medium' | 'high' | 'critical';
    targetOffices: string[];
    precautions: string[];
    assignedToId?: string;
    pointsAwarded?: number;
  };
  assignedToId?: string;
  pointsAwarded?: number;
  assignedEmployeeId?: string;
  assignedEmployeeName?: string;
  retracted?: boolean;
  retractionNote?: string;
  reEvaluated?: boolean;
  isCleanliness?: boolean;
  isClassifiedByGemini?: boolean;
  isTreePlantation?: boolean;
  plantationType?: 'purchase' | 'government';
}

export interface CommunityDrive {
  id: string;
  title: string;
  category: 'Clean-up' | 'Tree Plantation' | 'Welfare' | 'Safety Drive';
  date: string;
  time: string;
  location: string;
  organizer: string;
  volunteers: number;
  status: 'Scheduled' | 'Active' | 'Completed';
  hasJoined?: boolean;
  creditsSpent?: number;
}

export interface DemoPhoto {
  id: string;
  label: string;
  color: string;
  description: string;
}

export interface GovernmentEmployee {
  id: string;
  username: string;
  password?: string; // Added for portal authentication
  name: string;
  designation: string;
  department: string;
  reportsTo?: string; // ID of the supervisor
  isVacant?: boolean;
  vacancyDate?: string;
  replacementDeadline?: string;
  canAssignSubordinates?: boolean;
  ward?: 'Ward A' | 'Ward B' | 'Ward C' | 'Ward D';
  performanceScore?: number;
  reputationPoints?: number;
}

export interface CivicCategory {
  name: string;
  icon: string; // Since we will pass icon name or component
  emoji: string;
  color: string;
  desc: string;
}

export interface WaterSchedule {
  wardId: 'Ward A' | 'Ward B' | 'Ward C' | 'Ward D';
  timing?: string;
  tankLevel?: number;
  assignedOfficerId?: string;
  assignedOfficerName?: string;
  updatedAt?: string;
}
