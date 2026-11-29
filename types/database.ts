export interface Profile {
  id: string;
  vibe_id: string; // e.g. 'GANG#4827'
  university_email: string; // strictly @rguktn.ac.in
  university_name: string; // 'RGUKT Nuzvid'
  display_name: string;
  age?: number;
  academic_year?: string;
  department?: string;
  bio?: string;
  avatar_url?: string;
  interests: string[];
  two_step_enabled: boolean;
  account_visibility: 'PUBLIC' | 'CAMPUS_ONLY' | 'PRIVATE';
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export type GangStatus =
  | 'DRAFT'
  | 'ACTIVE'
  | 'PAUSED'
  | 'FULL'
  | 'REVEALED'
  | 'EXPIRED'
  | 'CLOSED';

export interface Gang {
  id: string;
  creator_id: string;
  name: string;
  description: string;
  interests: string[];
  capacity: number; // 8 to 10
  member_count: number;
  status: GangStatus;
  university_name: string;
  age_range_min: number;
  age_range_max: number;
  approval_threshold_percentage: number; // default 70
  vanish_duration_seconds: number; // default 86400 (24h)
  revealed_at?: string;
  expires_at?: string;
  created_at: string;
  updated_at: string;
}

export type MemberRole = 'CREATOR' | 'MEMBER';
export type MemberStatus = 'ACTIVE' | 'EXITED' | 'REMOVED';

export interface GangMember {
  id: string;
  gang_id: string;
  user_id: string;
  role: MemberRole;
  anonymous_alias: string; // e.g. 'User_A1'
  anonymous_avatar_id: string;
  status: MemberStatus;
  joined_at: string;
  revealed: boolean;
  profile?: Profile;
}

export type ApplicationStatus =
  | 'SUBMITTED'
  | 'PENDING'
  | 'AI_ASSESSED'
  | 'SHORTLISTED'
  | 'CHAT_ACTIVE'
  | 'VOTING_PENDING'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'EXPIRED_FULL'
  | 'WITHDRAWN'
  | 'EXPIRED';

export interface GangApplication {
  id: string;
  gang_id: string;
  applicant_id: string;
  status: ApplicationStatus;
  anonymous_alias: string;
  anonymous_avatar_id: string;
  ai_compatibility_score?: number;
  ai_summary?: string;
  applicant_approved?: boolean;
  applicant_approved_at?: string;
  created_at: string;
  updated_at: string;
  gang?: Gang;
  applicant_profile?: Profile;
}

export interface Message {
  id: string;
  gang_id: string;
  sender_id: string;
  content: string;
  message_type: 'TEXT' | 'VOICE' | 'SYSTEM' | 'EVENT';
  is_anonymous: boolean;
  sender_alias?: string;
  sender_avatar?: string;
  created_at: string;
}

export interface VibeCheckQuestion {
  id: string;
  template_id: string;
  question_number: number;
  question_type: 'MCQ' | 'SHORT_ANSWER' | 'LONG_ANSWER';
  question_text: string;
  max_characters?: number;
  is_required: boolean;
  options?: VibeCheckOption[];
}

export interface VibeCheckOption {
  id: string;
  question_id: string;
  option_index: number;
  option_text: string;
  is_preferred?: boolean;
}

export interface VibeCheckAnswer {
  id?: string;
  application_id?: string;
  question_id: string;
  selected_option_id?: string;
  text_answer?: string;
}

export interface UserGangJourneyLock {
  user_id: string;
  lock_type: 'ACTIVE_MEMBERSHIP' | 'CREATOR_MEMBERSHIP' | 'PENDING_APPLICATION';
  reference_id: string;
  created_at: string;
}

