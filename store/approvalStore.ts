import { create } from 'zustand';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useAuthStore } from './authStore';

export interface GangMemberVote {
  memberId: string;
  memberAlias: string;
  avatarEmoji: string;
  vote: 'APPROVE' | 'REJECT' | null;
  comment?: string;
}

export interface MutualApprovalState {
  gangId: string;
  applicantDecision: 'APPROVE' | 'WITHDRAW' | null;
  applicantDecidedAt: string | null;
  gangVotes: GangMemberVote[];
  approvalThreshold: number; // 0.70 = 70%
  isThresholdMet: boolean;
  isFullyApproved: boolean;
  expiresAt: string | null;
  isSubmitting: boolean;

  // Actions
  initializeApproval: (gangId: string) => Promise<void>;
  submitApplicantDecision: (gangId: string, decision: 'APPROVE' | 'WITHDRAW') => Promise<boolean>;
  castGangMemberVote: (gangId: string, memberId: string, vote: 'APPROVE' | 'REJECT') => Promise<void>;
  finalizeReveal: (gangId: string) => Promise<void>;
}

export const useApprovalStore = create<MutualApprovalState>((set, get) => ({
  gangId: '',
  applicantDecision: null,
  applicantDecidedAt: null,
  gangVotes: [],
  approvalThreshold: 0.70, // 70% threshold required by RGUKT business rules
  isThresholdMet: false,
  isFullyApproved: false,
  expiresAt: null,
  isSubmitting: false,

  initializeApproval: async (gangId: string) => {
    set({ gangId, isSubmitting: true });

    if (!isSupabaseConfigured() || !gangId) {
      set({
        gangId,
        gangVotes: [],
        isThresholdMet: false,
        isFullyApproved: false,
        isSubmitting: false,
      });
      return;
    }

    try {
      // 1. Fetch gang details to check expiration and status
      const { data: gangData } = await supabase
        .from('gangs')
        .select('id, status, expires_at, revealed_at')
        .eq('id', gangId)
        .maybeSingle();

      // 2. Fetch active gang members for this gang (the eligible voting body)
      const { data: membersData } = await supabase
        .from('gang_members')
        .select('id, user_id, role, profile:profiles(id, display_name, vibe_id)')
        .eq('gang_id', gangId)
        .eq('membership_status', 'ACTIVE');

      const currentUserId = useAuthStore.getState().user?.id;

      // 3. Fetch application for this gang (either belonging to current user or pending review)
      let applicationQuery = supabase
        .from('gang_applications')
        .select('id, status, applicant_id, reviewed_at')
        .eq('gang_id', gangId);

      if (currentUserId) {
        applicationQuery = applicationQuery.or(`applicant_id.eq.${currentUserId},status.in.(SHORTLISTED,CHAT_ACTIVE,VOTING_PENDING,ACCEPTED)`);
      }

      const { data: appData } = await applicationQuery.maybeSingle();

      if (!appData) {
        set({
          gangId,
          gangVotes: [],
          isThresholdMet: false,
          isFullyApproved: false,
          expiresAt: gangData?.expires_at || null,
          isSubmitting: false,
        });
        return;
      }

      // 4. Fetch actual votes cast for this application
      const { data: votesData } = await supabase
        .from('approval_records')
        .select('*')
        .eq('application_id', appData.id);

      const applicantVote = votesData?.find((v) => v.voter_type === 'APPLICANT');
      const applicantDecision = applicantVote?.decision === 'APPROVE'
        ? 'APPROVE'
        : appData.status === 'ACCEPTED'
        ? 'APPROVE'
        : appData.status === 'WITHDRAWN'
        ? 'WITHDRAW'
        : null;

      // 5. Map each confirmed gang member to their real cast ballot
      const activeMembers = membersData || [];
      const mappedVotes: GangMemberVote[] = activeMembers.map((m: any, idx: number) => {
        const foundVote = votesData?.find((v) => v.voter_id === m.user_id && v.voter_type !== 'APPLICANT');
        return {
          memberId: m.user_id,
          memberAlias: m.role === 'CREATOR' ? 'Creator' : `Member #${idx + 1}`,
          avatarEmoji: m.role === 'CREATOR' ? '👑' : '🎭',
          vote: foundVote ? (foundVote.decision as 'APPROVE' | 'REJECT') : null,
          comment: foundVote?.decision === 'APPROVE' ? 'Approved' : foundVote?.decision === 'REJECT' ? 'Rejected' : 'Reviewing',
        };
      });

      const totalEligible = mappedVotes.length;
      const approvedCount = mappedVotes.filter((v) => v.vote === 'APPROVE').length;
      const percentage = totalEligible > 0 ? approvedCount / totalEligible : 0;
      const isThresholdMet = percentage >= 0.70;
      const isFullyApproved = (isThresholdMet && applicantDecision === 'APPROVE') || gangData?.status === 'REVEALED';

      set({
        gangId,
        applicantDecision,
        applicantDecidedAt: appData.reviewed_at || null,
        gangVotes: mappedVotes,
        isThresholdMet,
        isFullyApproved,
        expiresAt: gangData?.expires_at || null,
        isSubmitting: false,
      });
    } catch {
      set({
        gangId,
        gangVotes: [],
        isThresholdMet: false,
        isFullyApproved: false,
        isSubmitting: false,
      });
    }
  },

  submitApplicantDecision: async (gangId: string, decision: 'APPROVE' | 'WITHDRAW') => {
    set({ isSubmitting: true });

    if (!isSupabaseConfigured()) {
      set({ isSubmitting: false });
      return false;
    }

    try {
      const currentUserId = useAuthStore.getState().user?.id;
      if (!currentUserId) {
        set({ isSubmitting: false });
        return false;
      }

      // Find applicant's application for this gang
      const { data: appData } = await supabase
        .from('gang_applications')
        .select('id, status')
        .eq('gang_id', gangId)
        .eq('applicant_id', currentUserId)
        .maybeSingle();

      if (!appData?.id) {
        set({ isSubmitting: false });
        return false;
      }

      if (decision === 'WITHDRAW') {
        const { error: withdrawErr } = await supabase.rpc('fn_withdraw_application', {
          p_application_id: appData.id,
        });

        if (withdrawErr) {
          // Direct fallback update
          await supabase
            .from('gang_applications')
            .update({ status: 'WITHDRAWN', reviewed_at: new Date().toISOString() })
            .eq('id', appData.id);
        }

        set({
          applicantDecision: 'WITHDRAW',
          applicantDecidedAt: new Date().toISOString(),
          isFullyApproved: false,
          isSubmitting: false,
        });
        return true;
      }

      // Cast applicant approval vote
      await supabase.rpc('fn_cast_approval_vote', {
        p_application_id: appData.id,
        p_voter_id: currentUserId,
        p_decision: 'APPROVE',
      });

      // Check if threshold is met and finalize reveal atomically
      if (get().isThresholdMet) {
        await supabase.rpc('fn_finalize_mutual_approval_atomic', {
          p_application_id: appData.id,
        });
      }

      await get().initializeApproval(gangId);
      return true;
    } catch {
      set({ isSubmitting: false });
      return false;
    }
  },

  castGangMemberVote: async (gangId: string, memberId: string, vote: 'APPROVE' | 'REJECT') => {
    if (!isSupabaseConfigured()) return;

    try {
      // Find the active application for this gang
      const { data: appData } = await supabase
        .from('gang_applications')
        .select('id')
        .eq('gang_id', gangId)
        .in('status', ['SHORTLISTED', 'CHAT_ACTIVE', 'VOTING_PENDING'])
        .maybeSingle();

      if (!appData?.id) return;

      await supabase.rpc('fn_cast_approval_vote', {
        p_application_id: appData.id,
        p_voter_id: memberId,
        p_decision: vote,
      });

      // Refetch real votes
      await get().initializeApproval(gangId);
    } catch {
      // Handle error gracefully
    }
  },

  finalizeReveal: async (gangId: string) => {
    if (!isSupabaseConfigured() || !gangId) return;

    try {
      const { data: appData } = await supabase
        .from('gang_applications')
        .select('id')
        .eq('gang_id', gangId)
        .eq('status', 'ACCEPTED')
        .maybeSingle();

      if (appData?.id) {
        await supabase.rpc('fn_finalize_mutual_approval_atomic', {
          p_application_id: appData.id,
        });
      }

      await get().initializeApproval(gangId);
    } catch {
      // Handle error gracefully
    }
  },
}));
