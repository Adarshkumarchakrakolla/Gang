import { create } from 'zustand';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Gang, GangMember, GangApplication } from '../types/database';
import { VibeQuestion, DEFAULT_VIBE_QUESTIONS } from '../types/questionnaire';

export interface GangWithMatch extends Gang {
  matchPercentage: number;
  tags?: string[];
  spotsLeft: number;
}

export interface GangCreationDraft {
  name: string;
  description: string;
  interests: string[];
  capacity: number; // 8 to 10 (default: 8)
  questions: VibeQuestion[];
}

export const INITIAL_GANGS: GangWithMatch[] = [
  {
    id: 'gang-late-night-talks',
    creator_id: 'creator-user-1',
    name: 'Late Night Talks',
    description: 'A chill space to talk, share memes, discuss life, college and everything in between. 🌙',
    interests: ['Chats', 'Memes', 'Life', 'Movies'],
    capacity: 8,
    member_count: 6,
    spotsLeft: 2,
    matchPercentage: 95,
    status: 'ACTIVE',
    university_name: 'RGUKT Nuzvid',
    age_range_min: 19,
    age_range_max: 22,
    approval_threshold_percentage: 70,
    vanish_duration_seconds: 86400, // 24 hours
    created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
  {
    id: 'gang-rgukt-gamers',
    creator_id: 'creator-user-2',
    name: 'RGUKT Gamers',
    description: 'Competitive and casual gaming circle. Valorant, BGMI, FIFA, and weekend LAN tournaments.',
    interests: ['Gaming', 'Esports', 'Tech'],
    capacity: 10,
    member_count: 8,
    spotsLeft: 2,
    matchPercentage: 92,
    status: 'ACTIVE',
    university_name: 'RGUKT Nuzvid',
    age_range_min: 18,
    age_range_max: 23,
    approval_threshold_percentage: 70,
    vanish_duration_seconds: 86400,
    created_at: new Date(Date.now() - 3600000 * 12).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 12).toISOString(),
  },
  {
    id: 'gang-movie-buffs',
    creator_id: 'creator-user-3',
    name: 'Movie Buffs',
    description: 'Screenings, OTT binge watches, movie reviews, and film festival debates.',
    interests: ['Movies', 'OTT', 'Reviews'],
    capacity: 10,
    member_count: 7,
    spotsLeft: 3,
    matchPercentage: 89,
    status: 'ACTIVE',
    university_name: 'RGUKT Nuzvid',
    age_range_min: 18,
    age_range_max: 24,
    approval_threshold_percentage: 70,
    vanish_duration_seconds: 86400,
    created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 24).toISOString(),
  },
  {
    id: 'gang-pixel-pals',
    creator_id: 'creator-user-4',
    name: 'Pixel Pals',
    description: 'Indie game development, pixel art, retro gaming, and cozy evening coding jams.',
    interests: ['Gaming', 'Tech', 'Music'],
    capacity: 8,
    member_count: 7,
    spotsLeft: 1,
    matchPercentage: 92,
    status: 'ACTIVE',
    university_name: 'RGUKT Nuzvid',
    age_range_min: 18,
    age_range_max: 22,
    approval_threshold_percentage: 70,
    vanish_duration_seconds: 86400,
    created_at: new Date(Date.now() - 3600000 * 30).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 30).toISOString(),
  },
  {
    id: 'gang-roamers',
    creator_id: 'creator-user-5',
    name: 'Roamers',
    description: 'Weekend bike trips, exploring nearby towns, outdoor trails, and camping.',
    interests: ['Travel', 'Food', 'Photography'],
    capacity: 10,
    member_count: 6,
    spotsLeft: 4,
    matchPercentage: 87,
    status: 'ACTIVE',
    university_name: 'RGUKT Nuzvid',
    age_range_min: 19,
    age_range_max: 24,
    approval_threshold_percentage: 70,
    vanish_duration_seconds: 86400,
    created_at: new Date(Date.now() - 3600000 * 48).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 48).toISOString(),
  },
];

interface GangState {
  gangs: GangWithMatch[];
  tailoredGangs: GangWithMatch[];
  activeGang: Gang | null;
  activeApplication: GangApplication | null;
  selectedGang: (Gang & { members: GangMember[]; questions: VibeQuestion[] }) | null;
  searchQuery: string;
  selectedInterest: string;
  isLoading: boolean;
  error: string | null;

  // Creation Draft
  creationDraft: GangCreationDraft;

  // Actions
  setSearchQuery: (query: string) => void;
  setSelectedInterest: (interest: string) => void;
  updateCreationDraft: (data: Partial<GangCreationDraft>) => void;
  updateQuestion: (index: number, updated: Partial<VibeQuestion>) => void;
  resetCreationDraft: () => void;
  fetchGangs: () => Promise<void>;
  fetchGangDetails: (gangId: string) => Promise<GangWithMatch | null>;
  checkOneGangRule: (userId: string) => Promise<{ canCreate: boolean; canApply: boolean; reason?: string }>;
  createGang: (creatorId: string) => Promise<{ success: boolean; gangId?: string; error?: string }>;
}

export const useGangStore = create<GangState>((set, get) => ({
  gangs: INITIAL_GANGS,
  tailoredGangs: INITIAL_GANGS.slice(0, 3),
  activeGang: null,
  activeApplication: null,
  selectedGang: null,
  searchQuery: '',
  selectedInterest: 'All',
  isLoading: false,
  error: null,

  creationDraft: {
    name: '',
    description: '',
    interests: ['Movies', 'Gaming', 'Music'],
    capacity: 8, // Configurable 8 to 10 (default 8)
    questions: DEFAULT_VIBE_QUESTIONS,
  },

  setSearchQuery: (searchQuery: string) => set({ searchQuery }),
  setSelectedInterest: (selectedInterest: string) => set({ selectedInterest }),

  updateCreationDraft: (data: Partial<GangCreationDraft>) => {
    set((state) => ({
      creationDraft: {
        ...state.creationDraft,
        ...data,
      },
    }));
  },

  updateQuestion: (index: number, updated: Partial<VibeQuestion>) => {
    set((state) => {
      const newQuestions = [...state.creationDraft.questions];
      newQuestions[index] = {
        ...newQuestions[index],
        ...updated,
      };
      return {
        creationDraft: {
          ...state.creationDraft,
          questions: newQuestions,
        },
      };
    });
  },

  resetCreationDraft: () => {
    set({
      creationDraft: {
        name: '',
        description: '',
        interests: ['Movies', 'Gaming', 'Music'],
        capacity: 8,
        questions: DEFAULT_VIBE_QUESTIONS,
      },
    });
  },

  fetchGangs: async () => {
    set({ isLoading: true, error: null });

    if (!isSupabaseConfigured()) {
      set({
        gangs: INITIAL_GANGS,
        tailoredGangs: INITIAL_GANGS.slice(0, 3),
        isLoading: false,
      });
      return;
    }

    try {
      const { data, error } = await supabase
        .from('gangs')
        .select('*')
        .eq('status', 'ACTIVE')
        .eq('university_name', 'RGUKT Nuzvid')
        .order('created_at', { ascending: false });

      if (error) {
        set({ isLoading: false, error: error.message });
        return;
      }

      if (data && data.length > 0) {
        const mapped: GangWithMatch[] = data.map((g, idx) => ({
          ...g,
          matchPercentage: 95 - idx * 3,
          spotsLeft: Math.max(0, g.capacity - g.member_count),
        }));
        set({ gangs: mapped, tailoredGangs: mapped.slice(0, 3), isLoading: false });
      } else {
        set({ gangs: INITIAL_GANGS, tailoredGangs: INITIAL_GANGS.slice(0, 3), isLoading: false });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to fetch gangs';
      set({ isLoading: false, error: msg });
    }
  },

  fetchGangDetails: async (gangId: string) => {
    set({ isLoading: true, error: null });

    // Find locally first
    const found = get().gangs.find((g) => g.id === gangId);
    if (found) {
      // Mock 6 members + slots
      const mockMembers: GangMember[] = Array.from({ length: found.member_count }).map((_, i) => ({
        id: `mem-${i}`,
        gang_id: found.id,
        user_id: i === 0 ? found.creator_id : `user-${i}`,
        role: i === 0 ? 'CREATOR' : 'MEMBER',
        anonymous_alias: `User_A${i + 1}`,
        anonymous_avatar_id: `avatar-${(i % 5) + 1}`,
        status: 'ACTIVE',
        joined_at: new Date().toISOString(),
        revealed: false,
      }));

      set({
        selectedGang: {
          ...found,
          members: mockMembers,
          questions: DEFAULT_VIBE_QUESTIONS,
        },
        isLoading: false,
      });
      return found;
    }

    if (!isSupabaseConfigured()) {
      set({ isLoading: false });
      return null;
    }

    try {
      const { data: gangData, error: gangError } = await supabase
        .from('gangs')
        .select('*')
        .eq('id', gangId)
        .single();

      if (gangError || !gangData) {
        set({ isLoading: false, error: gangError?.message || 'Gang not found' });
        return null;
      }

      const { data: membersData } = await supabase
        .from('gang_members')
        .select('*')
        .eq('gang_id', gangId)
        .eq('membership_status', 'ACTIVE');

      const { data: questionsData } = await supabase
        .from('vibe_check_questions')
        .select('*')
        .eq('gang_id', gangId)
        .order('order_index', { ascending: true });

      const gangWithDetails = {
        ...gangData,
        matchPercentage: 90,
        spotsLeft: Math.max(0, gangData.capacity - gangData.member_count),
        members: membersData || [],
        questions: questionsData?.length ? questionsData : DEFAULT_VIBE_QUESTIONS,
      };

      set({ selectedGang: gangWithDetails, isLoading: false });
      return gangWithDetails;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error fetching gang details';
      set({ isLoading: false, error: msg });
      return null;
    }
  },

  checkOneGangRule: async (userId: string) => {
    if (!isSupabaseConfigured()) {
      const hasActive = get().activeGang !== null;
      const hasApp = get().activeApplication !== null;
      if (hasActive) {
        return {
          canCreate: false,
          canApply: false,
          reason: 'You are already an active member of a gang. "One User = One Gang" rule applies.',
        };
      }
      if (hasApp) {
        return {
          canCreate: false,
          canApply: false,
          reason: 'You have a pending application. You cannot create or join another gang until decided.',
        };
      }
      return { canCreate: true, canApply: true };
    }

    try {
      // 1. Check centralized journey lock via RPC
      const { data: journeyData } = await supabase.rpc('fn_get_my_active_journey');
      if (journeyData?.has_active_journey) {
        if (journeyData.lock_type === 'ACTIVE_MEMBERSHIP' || journeyData.lock_type === 'CREATOR_MEMBERSHIP') {
          return {
            canCreate: false,
            canApply: false,
            reason: 'You already belong to an active gang. One user can only belong to one gang at a time.',
          };
        }
        if (journeyData.lock_type === 'PENDING_APPLICATION') {
          return {
            canCreate: false,
            canApply: false,
            reason: 'You already have an active application in review. One application allowed at a time.',
          };
        }
      }

      // 2. Fallback check active gang membership
      const { data: activeMembership } = await supabase
        .from('gang_members')
        .select('*, gang:gangs(*)')
        .eq('user_id', userId)
        .eq('membership_status', 'ACTIVE')
        .maybeSingle();

      if (activeMembership) {
        set({ activeGang: activeMembership.gang });
        return {
          canCreate: false,
          canApply: false,
          reason: 'You already belong to an active gang. One user can only belong to one gang at a time.',
        };
      }

      // 3. Fallback check pending / shortlisted / in-progress applications
      const { data: activeApp } = await supabase
        .from('gang_applications')
        .select('*, gang:gangs(*)')
        .eq('applicant_id', userId)
        .in('status', ['SUBMITTED', 'PENDING', 'AI_ASSESSED', 'SHORTLISTED', 'CHAT_ACTIVE', 'VOTING_PENDING'])
        .maybeSingle();

      if (activeApp) {
        set({ activeApplication: activeApp });
        return {
          canCreate: false,
          canApply: false,
          reason: 'You already have an active application in review. One application allowed at a time.',
        };
      }

      set({ activeGang: null, activeApplication: null });
      return { canCreate: true, canApply: true };
    } catch {
      return { canCreate: true, canApply: true };
    }
  },

  createGang: async (creatorId: string) => {
    const { name, description, interests, capacity } = get().creationDraft;
    set({ isLoading: true, error: null });

    // Validate inputs
    if (!name.trim() || name.length < 3 || name.length > 50) {
      const err = 'Gang name must be between 3 and 50 characters.';
      set({ isLoading: false, error: err });
      return { success: false, error: err };
    }

    if (!description.trim() || description.length > 120) {
      const err = 'Description must not exceed 120 characters.';
      set({ isLoading: false, error: err });
      return { success: false, error: err };
    }

    if (interests.length < 1 || interests.length > 5) {
      const err = 'Please select between 1 and 5 interests.';
      set({ isLoading: false, error: err });
      return { success: false, error: err };
    }

    // Capacity must be strictly between 8 and 10 (default 8)
    if (capacity < 8 || capacity > 10) {
      const err = 'Gang capacity must be between 8 and 10 members.';
      set({ isLoading: false, error: err });
      return { success: false, error: err };
    }

    const newGangId = `gang-${Date.now()}`;
    const newGang: GangWithMatch = {
      id: newGangId,
      creator_id: creatorId,
      name: name.trim(),
      description: description.trim(),
      interests,
      capacity,
      member_count: 1, // Creator is member #1
      spotsLeft: capacity - 1,
      matchPercentage: 100,
      status: 'ACTIVE',
      university_name: 'RGUKT Nuzvid',
      age_range_min: 18,
      age_range_max: 24,
      approval_threshold_percentage: 70, // 70% threshold
      vanish_duration_seconds: 86400, // 24 hours
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    if (!isSupabaseConfigured()) {
      const updatedGangs = [newGang, ...get().gangs];
      set({
        gangs: updatedGangs,
        tailoredGangs: [newGang, ...get().tailoredGangs.slice(0, 2)],
        activeGang: newGang,
        isLoading: false,
      });
      return { success: true, gangId: newGangId };
    }

    try {
      // Execute atomic gang creation procedure (enforces capacity, creator lock, chat room, and templates)
      const { data: createdGangId, error: createError } = await supabase.rpc('fn_create_gang_atomic', {
        p_creator_id: creatorId,
        p_name: name.trim(),
        p_description: description.trim(),
        p_interests: interests,
        p_capacity: capacity,
        p_duration_seconds: 86400,
      });

      if (createError || !createdGangId) {
        set({ isLoading: false, error: createError?.message || 'Failed to create gang' });
        return { success: false, error: createError?.message };
      }

      await get().fetchGangs();
      const createdGang = get().gangs.find((g) => g.id === createdGangId) || newGang;
      set({ activeGang: createdGang, isLoading: false });
      return { success: true, gangId: createdGangId };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error creating gang';
      set({ isLoading: false, error: msg });
      return { success: false, error: msg };
    }
  },
}));
