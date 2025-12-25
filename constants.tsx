
import { FlashPattern } from './types';

export const PRESET_PATTERNS: FlashPattern[] = [
  {
    id: 'strobe',
    name: 'Strobe',
    description: 'High frequency flickering.',
    sequence: [50, 50],
    icon: 'fa-bolt-lightning',
    color: 'text-yellow-400'
  },
  {
    id: 'emergency',
    name: 'Emergency',
    description: 'Rapid warning signal.',
    sequence: [100, 100, 100, 100, 100, 500],
    icon: 'fa-triangle-exclamation',
    color: 'text-red-500'
  },
  {
    id: 'sos',
    name: 'S.O.S',
    description: 'International distress signal.',
    sequence: [200, 200, 200, 200, 200, 600, 600, 200, 600, 200, 600, 600, 200, 200, 200, 200, 200, 1000],
    icon: 'fa-life-ring',
    color: 'text-orange-500'
  },
  {
    id: 'heartbeat',
    name: 'Heartbeat',
    description: 'Steady rhythmic pulse.',
    sequence: [150, 100, 150, 800],
    icon: 'fa-heart',
    color: 'text-pink-500'
  },
  {
    id: 'disco',
    name: 'Disco',
    description: 'Funky dancing light.',
    sequence: [50, 150, 50, 50, 300, 50, 200],
    icon: 'fa-compact-disc',
    color: 'text-purple-500'
  }
];
