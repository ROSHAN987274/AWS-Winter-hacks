import {
  AlertTriangle,
  Car,
  CheckCircle2,
  FileText,
  Flame,
  HeartPulse,
  Home,
  MoreHorizontal,
  Navigation,
  Search,
  ShieldCheck,
  UserCheck,
  Users,
  UserSearch,
  Utensils,
  Waves,
  Wrench,
} from 'lucide-react';

export const CATEGORY_ICONS = {
  MEDICAL: HeartPulse,
  FLOOD_RESCUE: Waves,
  FIRE: Flame,
  FOOD: Utensils,
  SHELTER: Home,
  TRANSPORTATION: Car,
  MISSING_PERSON: UserSearch,
  OTHER: MoreHorizontal,
};

export const CATEGORY_TONES = {
  MEDICAL: { bg: 'bg-rescue-red-tint', text: 'text-rescue-red-text', border: 'border-rescue-red' },
  FLOOD_RESCUE: { bg: 'bg-teal-tint', text: 'text-teal-text', border: 'border-teal' },
  FIRE: { bg: 'bg-amber-tint', text: 'text-amber-text', border: 'border-amber' },
  FOOD: { bg: 'bg-leaf-tint', text: 'text-leaf-text', border: 'border-leaf' },
  SHELTER: { bg: 'bg-teal-tint', text: 'text-teal-text', border: 'border-teal' },
  TRANSPORTATION: { bg: 'bg-amber-tint', text: 'text-amber-text', border: 'border-amber' },
  MISSING_PERSON: { bg: 'bg-sun-tint', text: 'text-sun-text', border: 'border-sun' },
  OTHER: { bg: 'bg-sand', text: 'text-ink-900', border: 'border-ink-200' },
};

export const STATUS_ICONS = {
  SUBMITTED: FileText,
  UNDER_REVIEW: Search,
  MATCHING: Users,
  ASSIGNED: UserCheck,
  ACCEPTED: CheckCircle2,
  EN_ROUTE: Navigation,
  IN_PROGRESS: Wrench,
  RESOLVED: ShieldCheck,
  ESCALATED: AlertTriangle,
};

export const STATUS_TONES = {
  SUBMITTED: 'bg-sand text-ink-900 border-ink-200',
  UNDER_REVIEW: 'bg-sun-tint text-sun-text border-sun',
  MATCHING: 'bg-teal-tint text-teal-text border-teal',
  ASSIGNED: 'bg-amber-tint text-amber-text border-amber',
  ACCEPTED: 'bg-leaf-tint text-leaf-text border-leaf',
  EN_ROUTE: 'bg-teal-tint text-teal-text border-teal',
  IN_PROGRESS: 'bg-leaf-tint text-leaf-text border-leaf',
  RESOLVED: 'bg-leaf-tint text-leaf-text border-leaf',
  ESCALATED: 'bg-rescue-red-tint text-rescue-red-text border-rescue-red',
};

export const PRIORITY_ICONS = {
  CRITICAL: AlertTriangle,
  HIGH: Flame,
  MEDIUM: FileText,
  NORMAL: CheckCircle2,
};

export const STAGE_GROUPS = [
  {
    key: 'RECEIVED',
    label: 'Received',
    statuses: ['SUBMITTED'],
  },
  {
    key: 'REVIEW',
    label: 'Review',
    statuses: ['UNDER_REVIEW'],
  },
  {
    key: 'MATCHING',
    label: 'Matching',
    statuses: ['MATCHING', 'ASSIGNED'],
  },
  {
    key: 'ON_THE_WAY',
    label: 'On the way',
    statuses: ['ACCEPTED', 'EN_ROUTE', 'IN_PROGRESS'],
  },
  {
    key: 'RESOLVED',
    label: 'Resolved',
    statuses: ['RESOLVED'],
  },
];
