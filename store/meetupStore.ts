import { create } from 'zustand';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useAuthStore } from './authStore';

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
  planByGang: Record<string, MeetupPlan | null>;
  revealedMembers: Record<string, RevealedMember[]>;
  isLoading: boolean;

  // Actions
  fetchPlan: (gangId: string) => Promise<MeetupPlan | null>;
  getPlan: (gangId: string) => MeetupPlan;
  updatePlan: (gangId: string, updates: Partial<MeetupPlan>) => Promise<void>;
  toggleContactSharing: (gangId: string) => Promise<void>;
  fetchRevealedMembers: (gangId: string) => Promise<RevealedMember[]>;
  getMembers: (gangId: string) => RevealedMember[];
}

const EMPTY_PLAN: MeetupPlan = {
  gangId: '',
  location: 'RGUKT Central Cafeteria (Beside SAC)',
  time: 'To be decided',
  date: 'Campus Evening',
  notes: 'Look for the gang flag or table with chai cups! Retro vibes guaranteed.',
  confirmedMembersCount: 0,
  contactSharingConsent: false,
  whatsappLink: '',
};

export const useMeetupStore = create<MeetupState>((set, get) => ({
  planByGang: {},
  revealedMembers: {},
  isLoading: false,

  fetchPlan: async (gangId: string) => {
    if (!isSupabaseConfigured() || !gangId) return null;

    set({ isLoading: true });
    try {
      const currentUserId = useAuthStore.getState().user?.id;

      // 1. Fetch real meetup plan from database
      const { data: planData } = await supabase
        .from('meetup_plans')
        .select('*')
        .eq('gang_id', gangId)
        .maybeSingle();

      // 2. Fetch member count and consents
      const { data: members } = await supabase
        .from('gang_members')
        .select('id')
        .eq('gang_id', gangId)
        .eq('membership_status', 'ACTIVE');

      const { data: myConsent } = await supabase
        .from('contact_sharing_consents')
        .select('share_phone')
        .eq('gang_id', gangId)
        .eq('user_id', currentUserId || '')
        .maybeSingle();

      const plan: MeetupPlan = {
        gangId,
        location: planData?.location_name || 'RGUKT Central Cafeteria (Beside SAC)',
        time: planData?.meetup_time
          ? new Date(planData.meetup_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          : '5:30 PM - 6:30 PM',
        date: planData?.meetup_time
          ? new Date(planData.meetup_time).toLocaleDateString()
          : 'Today (Campus Evening)',
        notes: planData?.notes || 'Look for the table with chai cups! Retro vibes guaranteed.',
        confirmedMembersCount: members?.length || 0,
        contactSharingConsent: Boolean(myConsent?.share_phone),
        whatsappLink: '',
      };

      set((state) => ({
        planByGang: { ...state.planByGang, [gangId]: plan },
        isLoading: false,
      }));
      return plan;
    } catch {
      set({ isLoading: false });
      return null;
    }
  },

  getPlan: (gangId: string) => {
    return get().planByGang[gangId] || { ...EMPTY_PLAN, gangId };
  },

  updatePlan: async (gangId: string, updates: Partial<MeetupPlan>) => {
    const current = get().getPlan(gangId);
    const updatedPlan: MeetupPlan = { ...current, ...updates };

    set((state) => ({
      planByGang: {
        ...state.planByGang,
        [gangId]: updatedPlan,
      },
    }));

    if (!isSupabaseConfigured() || !gangId) return;

    try {
      const currentUserId = useAuthStore.getState().user?.id;
      if (!currentUserId) return;

      await supabase.from('meetup_plans').upsert(
        {
          gang_id: gangId,
          location_name: updatedPlan.location,
          meetup_time: new Date().toISOString(),
          notes: updatedPlan.notes,
          created_by: currentUserId,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'gang_id' }
      );
    } catch {
      // Handled
    }
  },

  toggleContactSharing: async (gangId: string) => {
    const current = get().getPlan(gangId);
    const nextConsent = !current.contactSharingConsent;

    set((state) => ({
      planByGang: {
        ...state.planByGang,
        [gangId]: { ...current, contactSharingConsent: nextConsent },
      },
    }));

    if (!isSupabaseConfigured() || !gangId) return;

    try {
      const currentUserId = useAuthStore.getState().user?.id;
      if (!currentUserId) return;

      await supabase.from('contact_sharing_consents').upsert(
        {
          gang_id: gangId,
          user_id: currentUserId,
          share_phone: nextConsent,
          consented_at: new Date().toISOString(),
        },
        { onConflict: 'gang_id,user_id' }
      );
    } catch {
      // Handled
    }
  },

  fetchRevealedMembers: async (gangId: string) => {
    if (!isSupabaseConfigured() || !gangId) return [];

    set({ isLoading: true });
    try {
      const currentUserId = useAuthStore.getState().user?.id;

      // 1. Fetch active members with profile data
      const { data: membersData } = await supabase
        .from('gang_members')
        .select(`
          id,
          user_id,
          role,
          profile:profiles(
            id,
            display_name,
            university_email,
            vibe_id,
            academic_year,
            department,
            avatar_url,
            interests
          )
        `)
        .eq('gang_id', gangId)
        .eq('membership_status', 'ACTIVE');

      // 2. Fetch contact sharing consents
      const { data: consentsData } = await supabase
        .from('contact_sharing_consents')
        .select('user_id, share_phone, phone_number')
        .eq('gang_id', gangId);

      const myConsent = consentsData?.find((c) => c.user_id === currentUserId && c.share_phone);

      const mappedMembers: RevealedMember[] = (membersData || []).map((m: any) => {
        const userConsent = consentsData?.find((c) => c.user_id === m.user_id && c.share_phone);
        // Only reveal phone contact if both parties have consented
        const canShowPhone = Boolean(myConsent && userConsent);

        return {
          id: m.user_id,
          name: m.profile?.display_name || 'Campus Student',
          email: m.profile?.university_email || 'student@rguktn.ac.in',
          vibeId: m.profile?.vibe_id || 'GANG#0000',
          branch: m.profile?.department || 'General',
          year: m.profile?.academic_year || 'Student',
          avatarEmoji: m.role === 'CREATOR' ? '👑' : '🎭',
          isCreator: m.role === 'CREATOR',
          interests: m.profile?.interests || [],
          contactShared: Boolean(userConsent),
          whatsapp: canShowPhone && userConsent?.phone_number ? userConsent.phone_number : 'Opted-in on request',
        };
      });

      set((state) => ({
        revealedMembers: {
          ...state.revealedMembers,
          [gangId]: mappedMembers,
        },
        isLoading: false,
      }));
      return mappedMembers;
    } catch {
      set({ isLoading: false });
      return [];
    }
  },

  getMembers: (gangId: string) => {
    return get().revealedMembers[gangId] || [];
  },
}));
