import { create } from 'zustand';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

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
  expiresAt: string | null; // Set to +24 hours when revealed
  isSubmitting: boolean;

  // Actions
  initializeApproval: (gangId: string) => void;
  submitApplicantDecision: (gangId: string, decision: 'APPROVE' | 'WITHDRAW') => Promise<boolean>;
  castGangMemberVote: (gangId: string, memberId: string, vote: 'APPROVE' | 'REJECT') => void;
  finalizeReveal: (gangId: string) => Promise<void>;
}

const DEFAULT_GANG_VOTES: GangMemberVote[] = [
  { memberId: 'm1', memberAlias: 'User_C01 (Creator)', avatarEmoji: '👑', vote: 'APPROVE', comment: 'Great coding mindset!' },
  { memberId: 'm2', memberAlias: 'User_M7', avatarEmoji: '🦊', vote: 'APPROVE', comment: 'Awesome energy in chat' },
  { memberId: 'm3', memberAlias: 'User_A3', avatarEmoji: '🐼', vote: 'APPROVE', comment: 'Chai buddy confirmed' },
  { memberId: 'm4', memberAlias: 'User_K9', avatarEmoji: '⚡', vote: 'APPROVE', comment: 'Matches our vibe' },
  { memberId: 'm5', memberAlias: 'User_R2', avatarEmoji: '🚀', vote: 'APPROVE', comment: 'Welcome to the circle!' },
  { memberId: 'm6', memberAlias: 'User_T5', avatarEmoji: '🎸', vote: null, comment: 'Pending review' },
];

export const useApprovalStore = create<MutualApprovalState>((set, get) => ({
  gangId: 'g-1',
  applicantDecision: null,
  applicantDecidedAt: null,
  gangVotes: DEFAULT_GANG_VOTES,
  approvalThreshold: 0.70, // 70% threshold required
  isThresholdMet: true, // 5 out of 6 is 83.3% >= 70%
  isFullyApproved: false,
  expiresAt: null,
  isSubmitting: false,

  initializeApproval: (gangId: string) => {
    // Calculate current threshold
    const votes = DEFAULT_GANG_VOTES;
    const approveCount = votes.filter((v) => v.vote === 'APPROVE').length;
    const totalCount = votes.length;
    const percentage = totalCount > 0 ? approveCount / totalCount : 0;
    const isThresholdMet = percentage >= 0.70;

    set({
      gangId,
      gangVotes: votes,
      isThresholdMet,
      isFullyApproved: get().applicantDecision === 'APPROVE' && isThresholdMet,
    });
  },

  submitApplicantDecision: async (gangId: string, decision: 'APPROVE' | 'WITHDRAW') => {
    set({ isSubmitting: true });

    try {
      // Simulate backend atomic verification
      await new Promise((res) => setTimeout(res, 600));

      const now = new Date().toISOString();
      const isThresholdMet = get().isThresholdMet;
      const isFullyApproved = decision === 'APPROVE' && isThresholdMet;

      // 24 hour expiry duration calculation post reveal
      const expiryDate = new Date();
      expiryDate.setHours(expiryDate.getHours() + 24);
      const expiresAt = isFullyApproved ? expiryDate.toISOString() : null;

      set({
        applicantDecision: decision,
        applicantDecidedAt: now,
        isFullyApproved,
        expiresAt,
        isSubmitting: false,
      });

      // Update Supabase if connected
      if (isSupabaseConfigured()) {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          const currentUserId = user?.id;

          if (currentUserId) {
            // Find applicant application for this gang
            const { data: appData } = await supabase
              .from('gang_applications')
              .select('id, status')
              .eq('gang_id', gangId)
              .eq('applicant_id', currentUserId)
              .maybeSingle();

            if (appData?.id) {
              if (decision === 'WITHDRAW') {
                await supabase.rpc('fn_withdraw_application', {
                  p_application_id: appData.id,
                });
              } else if (decision === 'APPROVE') {
                await supabase.rpc('fn_cast_approval_vote', {
                  p_application_id: appData.id,
                  p_voter_id: currentUserId,
                  p_decision: 'APPROVE',
                });
              }
            } else {
              // Direct application status alignment if application row lookup is not direct
              await supabase
                .from('gang_applications')
                .update({
                  status: isFullyApproved ? 'ACCEPTED' : decision === 'WITHDRAW' ? 'WITHDRAWN' : 'VOTING_PENDING',
                  reviewed_at: now,
                })
                .eq('gang_id', gangId);
            }
          }
        } catch (supabaseErr) {
          console.warn('Error syncing applicant decision to Supabase:', supabaseErr);
        }
      }

      return true;
    } catch {
      set({ isSubmitting: false });
      return false;
    }
  },

  castGangMemberVote: (gangId: string, memberId: string, vote: 'APPROVE' | 'REJECT') => {
    set((state) => {
      const updated = state.gangVotes.map((m) =>
        m.memberId === memberId ? { ...m, vote } : m
      );
      const approveCount = updated.filter((v) => v.vote === 'APPROVE').length;
      const totalCount = updated.length;
      const percentage = totalCount > 0 ? approveCount / totalCount : 0;
      const isThresholdMet = percentage >= state.approvalThreshold;

      return {
        gangVotes: updated,
        isThresholdMet,
        isFullyApproved: state.applicantDecision === 'APPROVE' && isThresholdMet,
      };
    });
  },

  finalizeReveal: async (gangId: string) => {
    const expiryDate = new Date();
    expiryDate.setHours(expiryDate.getHours() + 24);
    const expiresAt = expiryDate.toISOString();

    set({
      isFullyApproved: true,
      expiresAt,
    });
  },
}));
