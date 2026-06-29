import { CivicIncident, CommunityDrive, DemoPhoto } from './types';

export const INITIAL_INCIDENTS: CivicIncident[] = [];

export const DEMO_PHOTOS: DemoPhoto[] = [
  {
    id: 'photo-1',
    label: 'Broken Light Pole',
    color: 'from-orange-500 to-amber-700',
    description: 'Snapped wiring and damaged structure on main street walk.',
  },
  {
    id: 'photo-2',
    label: 'Damaged Botanical Garden',
    color: 'from-emerald-500 to-green-800',
    description: 'Erosion in city gardens due to storm drain backup.',
  },
  {
    id: 'photo-3',
    label: 'Water Valve Outflow',
    color: 'from-sky-500 to-blue-700',
    description: 'Slow bubbling leakage on concrete junction plate.',
  }
];
