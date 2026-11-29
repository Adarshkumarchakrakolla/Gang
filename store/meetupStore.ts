import { create } from 'zustand';

export interface MeetupPlan {
  gangId: string;
  location: string;
  time: string;
  date: string;
  notes: string;
  confirmedMembersCount: number;
  contactSharingConsent: boolean;
  whatsappLink: string;
}

export interface RevealedMember {
  id: string;
  name: string;
  email: string;
  vibeId: string;
  branch: string;
  year: string;
  avatarEmoji: string;
  isCreator: boolean;
  interests: string[];
  contactShared: boolean;
  whatsapp: string;
}

interface MeetupState {
  planByGang: Record<string, MeetupPlan>;
  revealedMembers: Record<string, RevealedMember[]>;
  isLoading: boolean;

  // Actions
  getPlan: (gangId: string) => MeetupPlan;
  updatePlan: (gangId: string, updates: Partial<MeetupPlan>) => void;
  toggleContactSharing: (gangId: string) => void;
  getMembers: (gangId: string) => RevealedMember[];
}

const DEFAULT_MEMBERS: RevealedMember[] = [
  {
    id: 'm-1',
    name: 'Adarsh Varma',
    email: 'adarsh.varma@rguktn.ac.in',
    vibeId: 'GANG#4827',
    branch: 'CSE',
    year: "3rd Year ('26)",
    avatarEmoji: '👑',
    isCreator: true,
    interests: ['Coding', 'AI & ML', 'Chai', 'Startups'],
    contactShared: true,
    whatsapp: '+91 98765 43210',
  },
  {
    id: 'm-2',
    name: 'Priya Sharma',
    email: 'priya.s@rguktn.ac.in',
    vibeId: 'GANG#1104',
    branch: 'CSE',
    year: "3rd Year ('26)",
    avatarEmoji: '🦊',
    isCreator: false,
    interests: ['Web Dev', 'Hackathons', 'Anime'],
    contactShared: true,
    whatsapp: '+91 98765 43211',
  },
  {
    id: 'm-3',
    name: 'Rahul Krishna',
    email: 'rahul.k@rguktn.ac.in',
    vibeId: 'GANG#2934',
    branch: 'ECE',
    year: "4th Year ('25)",
    avatarEmoji: '🐼',
    isCreator: false,
    interests: ['Robotics', 'Chai', 'Gaming'],
    contactShared: true,
    whatsapp: '+91 98765 43212',
  },
  {
    id: 'm-4',
    name: 'Sneha Reddy',
    email: 'sneha.r@rguktn.ac.in',
    vibeId: 'GANG#7721',
    branch: 'CSE',
    year: "3rd Year ('26)",
    avatarEmoji: '⚡',
    isCreator: false,
    interests: ['Open Source', 'Music', 'Badminton'],
    contactShared: true,
    whatsapp: '+91 98765 43213',
  },
  {
    id: 'm-5',
    name: 'Vikram Patel',
    email: 'vikram.p@rguktn.ac.in',
    vibeId: 'GANG#3389',
    branch: 'MECH',
    year: "3rd Year ('26)",
    avatarEmoji: '🚀',
    isCreator: false,
    interests: ['3D Printing', 'Startups', 'Fitness'],
    contactShared: true,
    whatsapp: '+91 98765 43214',
  },
  {
    id: 'm-6',
    name: 'Ananya Das',
    email: 'ananya.d@rguktn.ac.in',
    vibeId: 'GANG#5512',
    branch: 'ECE',
    year: "2nd Year ('27)",
    avatarEmoji: '🎸',
    isCreator: false,
    interests: ['Acoustic', 'Design', 'Reading'],
    contactShared: true,
    whatsapp: '+91 98765 43215',
  },
  {
    id: 'm-7',
    name: 'Karthik Rao',
    email: 'karthik.r@rguktn.ac.in',
    vibeId: 'GANG#8834',
    branch: 'CHEM',
    year: "3rd Year ('26)",
    avatarEmoji: '🧪',
    isCreator: false,
    interests: ['Quiz', 'Football', 'Movies'],
    contactShared: true,
    whatsapp: '+91 98765 43216',
  },
  {
    id: 'm-8',
    name: 'Deepika S',
    email: 'deepika.s@rguktn.ac.in',
    vibeId: 'GANG#9901',
    branch: 'CIVIL',
    year: "3rd Year ('26)",
    avatarEmoji: '✨',
    isCreator: false,
    interests: ['Photography', 'Travel', 'Chai'],
    contactShared: true,
    whatsapp: '+91 98765 43217',
  },
];

const DEFAULT_PLAN: MeetupPlan = {
  gangId: 'g-1',
  location: 'RGUKT Central Cafeteria (Beside SAC)',
  time: '5:30 PM - 6:30 PM',
  date: 'Today (Campus Evening)',
  notes: 'Look for the gang flag or table with chai cups! Retro vibes guaranteed.',
  confirmedMembersCount: 8,
  contactSharingConsent: true,
  whatsappLink: 'https://chat.whatsapp.com/GANG-RGUKT-CODERS-SAMPLE',
};

export const useMeetupStore = create<MeetupState>((set, get) => ({
  planByGang: {
    'g-1': DEFAULT_PLAN,
    default: DEFAULT_PLAN,
  },
  revealedMembers: {
    'g-1': DEFAULT_MEMBERS,
    default: DEFAULT_MEMBERS,
  },
  isLoading: false,

  getPlan: (gangId: string) => {
    return get().planByGang[gangId] || get().planByGang['default'] || DEFAULT_PLAN;
  },

  updatePlan: (gangId: string, updates: Partial<MeetupPlan>) => {
    set((state) => {
      const current = state.planByGang[gangId] || DEFAULT_PLAN;
      return {
        planByGang: {
          ...state.planByGang,
          [gangId]: { ...current, ...updates },
        },
      };
    });
  },

  toggleContactSharing: (gangId: string) => {
    set((state) => {
      const current = state.planByGang[gangId] || DEFAULT_PLAN;
      return {
        planByGang: {
          ...state.planByGang,
          [gangId]: { ...current, contactSharingConsent: !current.contactSharingConsent },
        },
      };
    });
  },

  getMembers: (gangId: string) => {
    return get().revealedMembers[gangId] || get().revealedMembers['default'] || DEFAULT_MEMBERS;
  },
}));
