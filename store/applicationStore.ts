import { create } from 'zustand';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { GangApplication, ApplicationStatus } from '../types/database';
import { DEFAULT_VIBE_QUESTIONS, VibeQuestion } from '../types/questionnaire';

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
  ai_score: number;
  ai_strengths: string[];
  tags: string[];
}

export const MOCK_APPLICANTS: ApplicantDetail[] = [
  {
    id: 'app-01',
    gang_id: 'gang-late-night-talks',
    applicant_id: 'user-cand-1',
    status: 'PENDING',
    anonymous_alias: 'Applicant #A217',
    anonymous_avatar_id: 'avatar-1',
    ai_compatibility_score: 92,
    ai_score: 92,
    ai_summary: 'High overlap in Late Night conversations, gaming, and movie tastes.',
    tags: ['Movies', 'Gaming', 'Memes'],
    age: 20,
    academic_year: '3rd Year',
    department: 'CSE',
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 2).toISOString(),
    ai_strengths: [
      'Shared interest in movies & gaming',
      'High conversational responsiveness',
      'Aligned campus schedule',
    ],
    answers: DEFAULT_VIBE_QUESTIONS.map((q, idx) => ({
      question: q,
      answer:
        idx === 0
          ? 'Watching movies/series'
          : idx === 1
          ? 'Comedy'
          : idx === 2
          ? 'Gaming'
          : idx === 3
          ? 'Funny'
          : idx === 4
          ? 'Gaming, building indie games, and midnight Discord calls.'
          : idx === 5
          ? 'Chill people who do not take life too seriously and love deep talks.'
          : idx === 6
          ? 'Everything from campus tea to sci-fi theories and anime.'
          : idx === 7
          ? 'A crew that hangs out at the cafeteria, studies together before exams, and goes on spontaneous late-night walks.'
          : idx === 8
          ? 'Talk things out calmly and crack a joke to ease tension.'
          : 'I want to meet genuine friends on campus outside my classroom!',
    })),
  },
  {
    id: 'app-02',
    gang_id: 'gang-late-night-talks',
    applicant_id: 'user-cand-2',
    status: 'PENDING',
    anonymous_alias: 'Applicant #A218',
    anonymous_avatar_id: 'avatar-2',
    ai_compatibility_score: 87,
    ai_score: 87,
    ai_summary: 'Passionate about travel, acoustic music, and college life.',
    tags: ['Music', 'Travel', 'Books'],
    age: 19,
    academic_year: '2nd Year',
    department: 'ECE',
    created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 5).toISOString(),
    ai_strengths: ['Great emotional quotient', 'Deep reader and traveler'],
    answers: DEFAULT_VIBE_QUESTIONS.map((q, idx) => ({
      question: q,
      answer:
        idx === 0
          ? 'Chill at hostel'
          : idx === 1
          ? 'Drama'
          : idx === 2
          ? 'Reading'
          : idx === 3
          ? 'Calm'
          : 'Reading novels, playing guitar, and exploring nature.',
    })),
  },
  {
    id: 'app-03',
    gang_id: 'gang-late-night-talks',
    applicant_id: 'user-cand-3',
    status: 'SHORTLISTED',
    anonymous_alias: 'Candidate #A07',
    anonymous_avatar_id: 'avatar-3',
    ai_compatibility_score: 92,
    ai_score: 92,
    ai_summary: 'Loves late night movies and long chats.',
    tags: ['Movies', 'Gaming', 'Music'],
    age: 21,
    academic_year: '4th Year',
    department: 'MECH',
    created_at: new Date(Date.now() - 3600000 * 8).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 8).toISOString(),
    ai_strengths: ['Outgoing and social', 'Extensive knowledge of films'],
    answers: [],
  },
  {
    id: 'app-04',
    gang_id: 'gang-late-night-talks',
    applicant_id: 'user-cand-4',
    status: 'SHORTLISTED',
    anonymous_alias: 'Candidate #A03',
    anonymous_avatar_id: 'avatar-4',
    ai_compatibility_score: 88,
    ai_score: 88,
    ai_summary: 'Enjoys deep conversations and calm hangouts.',
    tags: ['Reading', 'Chill', 'Music'],
    age: 20,
    academic_year: '3rd Year',
    department: 'CSE',
    created_at: new Date(Date.now() - 3600000 * 10).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 10).toISOString(),
    ai_strengths: ['Calm presence', 'Compassionate listener'],
    answers: [],
  },
  {
    id: 'app-05',
    gang_id: 'gang-late-night-talks',
    applicant_id: 'user-cand-5',
    status: 'SHORTLISTED',
    anonymous_alias: 'Candidate #A11',
    anonymous_avatar_id: 'avatar-5',
    ai_compatibility_score: 76,
    ai_score: 76,
    ai_summary: 'Likes tech, games and random late night talks.',
    tags: ['Coding', 'Gaming', 'Chill'],
    age: 20,
    academic_year: '3rd Year',
    department: 'CSE',
    created_at: new Date(Date.now() - 3600000 * 14).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 14).toISOString(),
    ai_strengths: ['Hackathon enthusiast', 'Gamer'],
    answers: [],
  },
  {
    id: 'app-06',
    gang_id: 'gang-late-night-talks',
    applicant_id: 'user-cand-6',
    status: 'SHORTLISTED',
    anonymous_alias: 'Candidate #A05',
    anonymous_avatar_id: 'avatar-1',
    ai_compatibility_score: 72,
    ai_score: 72,
    ai_summary: 'Travels often and loves capturing moments.',
    tags: ['Travel', 'Photography', 'Music'],
    age: 22,
    academic_year: '4th Year',
    department: 'CIVIL',
    created_at: new Date(Date.now() - 3600000 * 18).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 18).toISOString(),
    ai_strengths: ['Visual artist', 'Adventurous'],
    answers: [],
  },
];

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
  currentAnswers: {
    q1: 'Watching movies/series',
    q2: 'Comedy',
    q3: 'Gaming',
    q4: 'Funny',
    q5: 'Chill, curious, and a good listener who loves campus discussions.',
    q6: 'People who are passionate, warm, and love spending time with friends.',
    q7: 'Movies, tech breakthroughs, personal experiences, and aspirations.',
    q8: 'A close circle of friends that eats together, chills at late hours, and supports each other during exam weeks.',
    q9: 'Take a step back, hear all viewpoints, and resolve things with open dialogue.',
    q10: 'The vibe matches my interests and I want to find genuine friends at RGUKT Nuzvid.',
  },
  myApplications: [],
  creatorApplicants: MOCK_APPLICANTS,
  selectedApplicant: MOCK_APPLICANTS[0],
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

    // Check completeness
    const answeredCount = Object.keys(answers).length;
    if (answeredCount < 10) {
      const err = `Please answer all 10 questions. (${answeredCount}/10 completed)`;
      set({ isLoading: false, error: err });
      return { success: false, error: err };
    }

    const calculatedAiScore = Math.floor(82 + Math.random() * 15); // e.g. 82% to 97%
    const alias = `Applicant #A${Math.floor(100 + Math.random() * 900)}`;

    const newApp: GangApplication = {
      id: `app-${Date.now()}`,
      gang_id: gangId,
      applicant_id: applicantId,
      status: 'PENDING',
      anonymous_alias: alias,
      anonymous_avatar_id: `avatar-${Math.floor(1 + Math.random() * 5)}`,
      ai_compatibility_score: calculatedAiScore,
      ai_summary: 'Strong match on campus culture, shared weekend vibes, and movie tastes.',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    if (!isSupabaseConfigured()) {
      set((state) => ({
        myApplications: [newApp, ...state.myApplications],
        isLoading: false,
      }));
      return { success: true, applicationId: newApp.id };
    }

    try {
      // Formatted answers array for atomic RPC submission
      const formattedAnswers = Object.entries(answers).map(([qId, ansVal], index) => {
        const qNum = index + 1;
        const isMcq = qNum <= 4;
        const isShort = qNum >= 5 && qNum <= 7;
        return {
          question_id: qId,
          question_number: qNum,
          question_type: isMcq ? 'MCQ' : isShort ? 'SHORT_ANSWER' : 'LONG_ANSWER',
          selected_option_id: isMcq ? (ansVal || null) : null,
          text_answer: isMcq ? null : (ansVal || null),
        };
      });

      // Atomic RPC transaction (enforces capacity check, 10-question distribution, journey lock, atomic rollback)
      const { data: rpcData, error: rpcError } = await supabase.rpc('fn_submit_vibe_check', {
        p_applicant_id: applicantId,
        p_gang_id: gangId,
        p_alias: alias,
        p_avatar_id: newApp.anonymous_avatar_id,
        p_answers: formattedAnswers,
      });

      if (rpcError || !rpcData?.application_id) {
        const errorMsg = rpcError?.message || rpcData?.reason || 'Vibe check submission failed server validation.';
        set({ isLoading: false, error: errorMsg });
        return { success: false, error: errorMsg };
      }

      const createdApp: GangApplication = {
        ...newApp,
        id: rpcData.application_id,
        status: 'SUBMITTED',
      };
      set((state) => ({
        myApplications: [createdApp, ...state.myApplications],
        isLoading: false,
      }));
      return { success: true, applicationId: rpcData.application_id };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to submit vibe check';
      set({ isLoading: false, error: msg });
      return { success: false, error: msg };
    }
  },

  fetchMyApplications: async (userId: string) => {
    set({ isLoading: true });
    if (!isSupabaseConfigured()) {
      set({ isLoading: false });
      return;
    }

    try {
      const { data, error } = await supabase
        .from('gang_applications')
        .select('*, gang:gangs(*)')
        .eq('applicant_id', userId)
        .order('created_at', { ascending: false });

      if (!error && data) {
        set({ myApplications: data as GangApplication[], isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch {
      set({ isLoading: false });
    }
  },

  fetchCreatorApplicants: async (gangId: string) => {
    set({ isLoading: true });
    if (!isSupabaseConfigured()) {
      set({ creatorApplicants: MOCK_APPLICANTS, isLoading: false });
      return;
    }

    try {
      const { data, error } = await supabase
        .from('gang_applications')
        .select('*')
        .eq('gang_id', gangId)
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        const mapped = data.map((d) => ({
          ...d,
          ai_score: d.ai_compatibility_score || 85,
          tags: ['Movies', 'Gaming', 'Chill'],
          answers: [],
          ai_strengths: ['Campus compatibility', 'Active student'],
        }));
        set({ creatorApplicants: mapped as ApplicantDetail[], isLoading: false });
      } else {
        set({ creatorApplicants: MOCK_APPLICANTS, isLoading: false });
      }
    } catch {
      set({ creatorApplicants: MOCK_APPLICANTS, isLoading: false });
    }
  },

  fetchApplicantDetail: async (applicationId: string) => {
    const found = get().creatorApplicants.find((a) => a.id === applicationId);
    if (found) {
      set({ selectedApplicant: found });
      return found;
    }
    return MOCK_APPLICANTS[0];
  },

  shortlistApplicant: async (applicationId: string) => {
    set((state) => ({
      creatorApplicants: state.creatorApplicants.map((a) =>
        a.id === applicationId ? { ...a, status: 'SHORTLISTED' as ApplicationStatus } : a
      ),
    }));

    if (isSupabaseConfigured()) {
      await supabase
        .from('gang_applications')
        .update({ status: 'SHORTLISTED' })
        .eq('id', applicationId);
    }
    return true;
  },

  acceptApplicant: async (applicationId: string) => {
    set((state) => ({
      creatorApplicants: state.creatorApplicants.map((a) =>
        a.id === applicationId ? { ...a, status: 'ACCEPTED' as ApplicationStatus } : a
      ),
    }));

    if (isSupabaseConfigured()) {
      await supabase
        .from('gang_applications')
        .update({ status: 'ACCEPTED' })
        .eq('id', applicationId);
    }
    return true;
  },

  rejectApplicant: async (applicationId: string) => {
    set((state) => ({
      creatorApplicants: state.creatorApplicants.map((a) =>
        a.id === applicationId ? { ...a, status: 'REJECTED' as ApplicationStatus } : a
      ),
    }));

    if (isSupabaseConfigured()) {
      await supabase
        .from('gang_applications')
        .update({ status: 'REJECTED' })
        .eq('id', applicationId);
    }
    return true;
  },
}));
