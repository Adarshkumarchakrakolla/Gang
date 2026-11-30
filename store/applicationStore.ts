import { create } from 'zustand';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { GangApplication, ApplicationStatus } from '../types/database';
import { VibeQuestion } from '../types/questionnaire';
import { getFriendlyErrorMessage } from '../lib/networkErrors';

export interface VibeAnswers {
  [questionId: string]: string;
}

export interface ApplicantDetail extends GangApplication {
  applicant_name?: string;
  age?: number;
  department?: string;
  academic_year?: string;
  answers: {
    question: VibeQuestion;
    answer: string;
  }[];
  ai_score: number | null;
  ai_strengths: string[];
  tags: string[];
}

interface ApplicationState {
  currentAnswers: VibeAnswers;
  myApplications: GangApplication[];
  creatorApplicants: ApplicantDetail[];
  selectedApplicant: ApplicantDetail | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  setAnswer: (questionId: string, answer: string) => void;
  resetAnswers: () => void;
  submitVibeCheck: (
    gangId: string,
    applicantId: string
  ) => Promise<{ success: boolean; applicationId?: string; error?: string }>;
  fetchMyApplications: (userId: string) => Promise<void>;
  fetchCreatorApplicants: (gangId: string) => Promise<void>;
  fetchApplicantDetail: (applicationId: string) => Promise<ApplicantDetail | null>;
  shortlistApplicant: (applicationId: string) => Promise<boolean>;
  acceptApplicant: (applicationId: string) => Promise<boolean>;
  rejectApplicant: (applicationId: string) => Promise<boolean>;
}

export const useApplicationStore = create<ApplicationState>((set, get) => ({
  currentAnswers: {},
  myApplications: [],
  creatorApplicants: [],
  selectedApplicant: null,
  isLoading: false,
  error: null,

  setAnswer: (questionId: string, answer: string) => {
    set((state) => ({
      currentAnswers: {
        ...state.currentAnswers,
        [questionId]: answer,
      },
    }));
  },

  resetAnswers: () => set({ currentAnswers: {} }),

  submitVibeCheck: async (gangId: string, applicantId: string) => {
    set({ isLoading: true, error: null });
    const answers = get().currentAnswers;

    if (!isSupabaseConfigured()) {
      const err = 'Supabase credentials are not configured.';
      set({ isLoading: false, error: err });
      return { success: false, error: err };
    }

    try {
      // 1. Fetch real questions configured for this gang to resolve DB IDs and types
      let { data: questions } = await supabase
        .from('vibe_check_questions')
        .select('id, question_number, question_type, options:vibe_check_options(id, option_text)')
        .eq('gang_id', gangId)
        .order('question_number', { ascending: true });

      // Fallback: if gang does not have questions tied directly by gang_id, check template
      if (!questions || questions.length !== 10) {
        const { data: templateQuestions } = await supabase
          .from('vibe_check_questions')
          .select('id, question_number, question_type, options:vibe_check_options(id, option_text)')
          .order('question_number', { ascending: true })
          .limit(10);
        questions = templateQuestions;
      }

      // Check that all 10 questions are answered
      const answeredKeys = Object.keys(answers).filter((k) => (answers[k] || '').trim().length > 0);
      if (answeredKeys.length < 10) {
        const err = `Please answer all 10 questions. (${answeredKeys.length}/10 completed)`;
        set({ isLoading: false, error: err });
        return { success: false, error: err };
      }

      // Format answers using actual question rows from DB
      const formattedAnswers = (questions || []).map((q, idx) => {
        const qKey = answers[q.id] !== undefined ? q.id : `q${q.question_number || idx + 1}`;
        const answerText = answers[qKey] || answers[q.id] || answers[Object.keys(answers)[idx]] || '';

        const isMcq = q.question_type === 'MCQ' || (idx + 1 <= 4);
        let selectedOptionId: string | null = null;

        if (isMcq && q.options && q.options.length > 0) {
          const matchOpt = q.options.find(
            (o: any) => o.option_text === answerText || o.id === answerText
          );
          selectedOptionId = matchOpt ? matchOpt.id : q.options[0]?.id || null;
        }

        return {
          question_id: q.id,
          question_number: q.question_number || (idx + 1),
          question_type: isMcq ? 'MCQ' : (idx + 1 <= 7 ? 'SHORT_ANSWER' : 'LONG_ANSWER'),
          selected_option_id: isMcq ? selectedOptionId : null,
          text_answer: isMcq ? null : answerText.trim(),
        };
      });

      const alias = `Applicant #A${Math.floor(100 + Math.random() * 900)}`;

      // Execute atomic RPC procedure (enforces capacity, journey lock, and 10-answer integrity)
      const { data: rpcData, error: rpcError } = await supabase.rpc('fn_submit_vibe_check', {
        p_applicant_id: applicantId,
        p_gang_id: gangId,
        p_alias: alias,
        p_avatar_id: '🎭',
        p_answers: formattedAnswers,
      });

      if (rpcError || !rpcData?.application_id) {
        const errorMsg = getFriendlyErrorMessage(rpcError, rpcData?.reason || 'Vibe check submission failed server validation.');
        set({ isLoading: false, error: errorMsg });
        return { success: false, error: errorMsg };
      }

      set({ currentAnswers: {}, isLoading: false, error: null });
      await get().fetchMyApplications(applicantId);
      return { success: true, applicationId: rpcData.application_id };
    } catch (err: unknown) {
      const msg = getFriendlyErrorMessage(err, 'Failed to submit vibe check. Please check your network connection.');
      set({ isLoading: false, error: msg });
      return { success: false, error: msg };
    }
  },

  fetchMyApplications: async (userId: string) => {
    set({ isLoading: true });
    if (!isSupabaseConfigured() || !userId) {
      set({ myApplications: [], isLoading: false });
      return;
    }

    try {
      const { data, error } = await supabase
        .from('gang_applications')
        .select('*, gang:gangs(*)')
        .eq('applicant_id', userId)
        .order('submitted_at', { ascending: false });

      if (!error && data) {
        set({ myApplications: data as GangApplication[], isLoading: false });
      } else {
        set({ myApplications: [], isLoading: false });
      }
    } catch {
      set({ myApplications: [], isLoading: false });
    }
  },

  fetchCreatorApplicants: async (gangId: string) => {
    set({ isLoading: true });
    if (!isSupabaseConfigured() || !gangId) {
      set({ creatorApplicants: [], isLoading: false });
      return;
    }

    try {
      const { data, error } = await supabase
        .from('gang_applications')
        .select('*, applicant:profiles!applicant_id(id, display_name, academic_year, department, age)')
        .eq('gang_id', gangId)
        .order('submitted_at', { ascending: false });

      if (!error && data && data.length > 0) {
        const mapped: ApplicantDetail[] = data.map((d: any) => ({
          ...d,
          applicant_name: d.applicant?.display_name,
          age: d.applicant?.age,
          department: d.applicant?.department,
          academic_year: d.applicant?.academic_year,
          ai_score: d.ai_compatibility_score !== undefined ? d.ai_compatibility_score : null,
          tags: ['Campus Student', d.applicant?.department || 'General'],
          answers: [],
          ai_strengths: d.ai_summary ? [d.ai_summary] : ['Application in review'],
        }));
        set({ creatorApplicants: mapped, isLoading: false });
      } else {
        set({ creatorApplicants: [], isLoading: false });
      }
    } catch {
      set({ creatorApplicants: [], isLoading: false });
    }
  },

  fetchApplicantDetail: async (applicationId: string) => {
    if (!isSupabaseConfigured() || !applicationId) {
      return null;
    }

    try {
      const { data, error } = await supabase
        .from('gang_applications')
        .select(`
          *,
          applicant:profiles!applicant_id(id, display_name, academic_year, department, age),
          answers:vibe_check_answers(
            id,
            text_answer,
            selected_option_id,
            question:vibe_check_questions(
              id,
              question_number,
              question_type,
              question_text,
              max_characters,
              is_required,
              options:vibe_check_options(id, option_text)
            )
          )
        `)
        .eq('id', applicationId)
        .maybeSingle();

      if (error || !data) {
        return null;
      }

      const formattedAnswers = (data.answers || []).map((ans: any) => {
        let answerText = ans.text_answer || '';
        if (ans.selected_option_id && ans.question?.options) {
          const selectedOpt = ans.question.options.find((o: any) => o.id === ans.selected_option_id);
          if (selectedOpt) answerText = selectedOpt.option_text;
        }

        return {
          question: {
            id: ans.question?.id,
            prompt: ans.question?.question_text,
            type: ans.question?.question_type === 'MCQ' ? 'mcq' : ans.question?.question_type === 'SHORT_ANSWER' ? 'short' : 'long',
            options: (ans.question?.options || []).map((o: any) => o.option_text),
          },
          answer: answerText,
        };
      });

      const detail: ApplicantDetail = {
        ...data,
        applicant_name: data.applicant?.display_name,
        age: data.applicant?.age,
        department: data.applicant?.department,
        academic_year: data.applicant?.academic_year,
        ai_score: data.ai_compatibility_score !== undefined ? data.ai_compatibility_score : null,
        tags: [data.applicant?.department || 'General', data.applicant?.academic_year || 'Student'],
        answers: formattedAnswers,
        ai_strengths: data.ai_summary ? [data.ai_summary] : ['Application in review'],
      };

      set({ selectedApplicant: detail });
      return detail;
    } catch {
      return null;
    }
  },

  shortlistApplicant: async (applicationId: string) => {
    if (!isSupabaseConfigured()) return false;

    try {
      const { error } = await supabase
        .from('gang_applications')
        .update({ status: 'SHORTLISTED', reviewed_at: new Date().toISOString() })
        .eq('id', applicationId);

      if (error) return false;

      set((state) => ({
        creatorApplicants: state.creatorApplicants.map((a) =>
          a.id === applicationId ? { ...a, status: 'SHORTLISTED' as ApplicationStatus } : a
        ),
      }));
      return true;
    } catch {
      return false;
    }
  },

  acceptApplicant: async (applicationId: string) => {
    if (!isSupabaseConfigured()) return false;

    try {
      const { error } = await supabase
        .from('gang_applications')
        .update({ status: 'ACCEPTED', reviewed_at: new Date().toISOString() })
        .eq('id', applicationId);

      if (error) return false;

      set((state) => ({
        creatorApplicants: state.creatorApplicants.map((a) =>
          a.id === applicationId ? { ...a, status: 'ACCEPTED' as ApplicationStatus } : a
        ),
      }));
      return true;
    } catch {
      return false;
    }
  },

  rejectApplicant: async (applicationId: string) => {
    if (!isSupabaseConfigured()) return false;

    try {
      const { error } = await supabase
        .from('gang_applications')
        .update({ status: 'REJECTED', reviewed_at: new Date().toISOString() })
        .eq('id', applicationId);

      if (error) return false;

      set((state) => ({
        creatorApplicants: state.creatorApplicants.map((a) =>
          a.id === applicationId ? { ...a, status: 'REJECTED' as ApplicationStatus } : a
        ),
      }));
      return true;
    } catch {
      return false;
    }
  },
}));
