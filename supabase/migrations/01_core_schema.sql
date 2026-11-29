-- ====================================================================
-- GANG Database Migration 01: Core Relational Schema & Constraints
-- RGUKT IIIT Nuzvid (@rguktn.ac.in)
-- ====================================================================

-- Ensure pgcrypto extension is available for UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Profiles Table (Strict @rguktn.ac.in university domain constraint)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    vibe_id TEXT UNIQUE NOT NULL,
    university_email TEXT UNIQUE NOT NULL 
        CONSTRAINT chk_rguktn_domain CHECK (university_email ~* '^[A-Za-z0-9._%+-]+@rguktn\.ac\.in$'),
    university_name TEXT NOT NULL DEFAULT 'RGUKT Nuzvid',
    display_name TEXT NOT NULL CHECK (char_length(display_name) >= 2 AND char_length(display_name) <= 30),
    age INT CHECK (age >= 17 AND age <= 35),
    academic_year TEXT DEFAULT '1st Year',
    department TEXT DEFAULT 'General',
    bio TEXT CHECK (char_length(bio) <= 120),
    avatar_url TEXT,
    interests TEXT[] NOT NULL DEFAULT '{}',
    two_step_enabled BOOLEAN NOT NULL DEFAULT false,
    account_visibility TEXT NOT NULL DEFAULT 'CAMPUS_ONLY' CHECK (account_visibility IN ('PUBLIC', 'CAMPUS_ONLY', 'PRIVATE')),
    is_verified BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Gangs Table (Capacity strictly 8 to 10, default 8; creator is Member #1)
CREATE TABLE IF NOT EXISTS public.gangs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    name TEXT NOT NULL CHECK (char_length(name) >= 3 AND char_length(name) <= 50),
    description TEXT NOT NULL CHECK (char_length(description) <= 120),
    interests TEXT[] NOT NULL CHECK (cardinality(interests) BETWEEN 1 AND 5),
    capacity INT NOT NULL DEFAULT 8 CHECK (capacity BETWEEN 8 AND 10),
    member_count INT NOT NULL DEFAULT 1 CHECK (member_count <= capacity),
    status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('DRAFT', 'ACTIVE', 'PAUSED', 'FULL', 'REVEALED', 'EXPIRED', 'CLOSED')),
    university_name TEXT NOT NULL DEFAULT 'RGUKT Nuzvid',
    age_range_min INT DEFAULT 18,
    age_range_max INT DEFAULT 24,
    approval_threshold_percentage INT NOT NULL DEFAULT 70 CHECK (approval_threshold_percentage BETWEEN 50 AND 100),
    vanish_duration_seconds INT NOT NULL DEFAULT 86400, -- 24 hours post-reveal
    revealed_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Gang Members Table (Active and past memberships)
CREATE TABLE IF NOT EXISTS public.gang_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    gang_id UUID NOT NULL REFERENCES public.gangs(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    role TEXT NOT NULL DEFAULT 'MEMBER' CHECK (role IN ('CREATOR', 'ADMIN', 'MEMBER')),
    membership_status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (membership_status IN ('ACTIVE', 'LEFT', 'EXPELLED', 'EXPIRED')),
    status TEXT GENERATED ALWAYS AS (membership_status) STORED,
    joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    left_at TIMESTAMPTZ,
    UNIQUE (gang_id, user_id)
);

-- Partial index strictly enforcing ONE active gang membership per user
CREATE UNIQUE INDEX IF NOT EXISTS idx_user_single_active_gang 
ON public.gang_members (user_id) 
WHERE membership_status = 'ACTIVE';

-- 4. Centralized Journey Locks Table (Prevents multi-table concurrent race conditions)
CREATE TABLE IF NOT EXISTS public.user_gang_journey_locks (
    user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    lock_type TEXT NOT NULL CHECK (lock_type IN ('ACTIVE_MEMBERSHIP', 'CREATOR_MEMBERSHIP', 'PENDING_APPLICATION')),
    reference_id UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Gang Applications Table
CREATE TABLE IF NOT EXISTS public.gang_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    gang_id UUID NOT NULL REFERENCES public.gangs(id) ON DELETE CASCADE,
    applicant_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'SUBMITTED' CHECK (status IN (
        'SUBMITTED', 'PENDING', 'AI_ASSESSED', 'SHORTLISTED', 'REJECTED', 
        'CHAT_ACTIVE', 'VOTING_PENDING', 'ACCEPTED', 'EXPIRED_FULL', 'WITHDRAWN', 'EXPIRED'
    )),
    anonymous_alias TEXT NOT NULL,
    anonymous_avatar_id TEXT DEFAULT '🎭',
    ai_compatibility_score INT CHECK (ai_compatibility_score BETWEEN 0 AND 100),
    ai_summary TEXT,
    rejection_reason TEXT,
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    reviewed_at TIMESTAMPTZ,
    UNIQUE (gang_id, applicant_id)
);

-- Partial index strictly enforcing ONE active pending application per applicant
CREATE UNIQUE INDEX IF NOT EXISTS idx_user_single_pending_application
ON public.gang_applications (applicant_id)
WHERE status IN ('SUBMITTED', 'PENDING', 'AI_ASSESSED', 'SHORTLISTED', 'CHAT_ACTIVE', 'VOTING_PENDING');

-- 6. Vibe Check Questionnaire Templates, Questions and Options
CREATE TABLE IF NOT EXISTS public.vibe_check_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    gang_id UUID NOT NULL UNIQUE REFERENCES public.gangs(id) ON DELETE CASCADE,
    title TEXT NOT NULL DEFAULT 'Vibe Check Questionnaire',
    version INT NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.vibe_check_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_id UUID NOT NULL REFERENCES public.vibe_check_templates(id) ON DELETE CASCADE,
    gang_id UUID REFERENCES public.gangs(id) ON DELETE CASCADE,
    question_number INT NOT NULL CHECK (question_number BETWEEN 1 AND 10),
    order_index INT GENERATED ALWAYS AS (question_number) STORED,
    question_type TEXT NOT NULL CHECK (
        (question_number BETWEEN 1 AND 4 AND question_type = 'MCQ') OR
        (question_number BETWEEN 5 AND 7 AND question_type = 'SHORT_ANSWER') OR
        (question_number BETWEEN 8 AND 10 AND question_type = 'LONG_ANSWER')
    ),
    question_text TEXT NOT NULL,
    prompt TEXT GENERATED ALWAYS AS (question_text) STORED,
    max_characters INT DEFAULT 120,
    is_required BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (template_id, question_number)
);

CREATE TABLE IF NOT EXISTS public.vibe_check_options (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id UUID NOT NULL REFERENCES public.vibe_check_questions(id) ON DELETE CASCADE,
    option_index INT NOT NULL CHECK (option_index BETWEEN 1 AND 6),
    option_text TEXT NOT NULL,
    is_preferred BOOLEAN DEFAULT false,
    UNIQUE (question_id, option_index)
);

-- 7. Vibe Check Answers Table
CREATE TABLE IF NOT EXISTS public.vibe_check_answers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id UUID NOT NULL REFERENCES public.gang_applications(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES public.vibe_check_questions(id) ON DELETE CASCADE,
    selected_option_id UUID REFERENCES public.vibe_check_options(id),
    text_answer TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (application_id, question_id)
);

-- 8. Anonymous Chat Rooms & Participants (ONE shared room per gang)
CREATE TABLE IF NOT EXISTS public.anonymous_chat_rooms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    gang_id UUID NOT NULL UNIQUE REFERENCES public.gangs(id) ON DELETE CASCADE,
    name TEXT NOT NULL DEFAULT 'Anonymous Vibe Check Room',
    status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'READ_ONLY', 'CLOSED')),
    started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.anonymous_room_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    room_id UUID NOT NULL REFERENCES public.anonymous_chat_rooms(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    alias TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('CREATOR', 'MEMBER', 'APPLICANT')),
    joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (room_id, user_id)
);

-- 9. Chat Messages Table
CREATE TABLE IF NOT EXISTS public.chat_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    room_id UUID NOT NULL REFERENCES public.anonymous_chat_rooms(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    sender_alias TEXT NOT NULL,
    sender_avatar_emoji TEXT NOT NULL DEFAULT '🎭',
    content TEXT NOT NULL CHECK (char_length(content) > 0 AND char_length(content) <= 1000),
    body TEXT GENERATED ALWAYS AS (content) STORED,
    moderation_status TEXT NOT NULL DEFAULT 'APPROVED' CHECK (moderation_status IN ('APPROVED', 'FLAGGED', 'BLOCKED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_chat_messages_room ON public.chat_messages (room_id, created_at ASC);

-- 10. Approval Records Table (Anti-duplicate voting)
CREATE TABLE IF NOT EXISTS public.approval_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    gang_id UUID NOT NULL REFERENCES public.gangs(id) ON DELETE CASCADE,
    application_id UUID NOT NULL REFERENCES public.gang_applications(id) ON DELETE CASCADE,
    voter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    voter_type TEXT NOT NULL CHECK (voter_type IN ('APPLICANT', 'GANG_MEMBER', 'CREATOR')),
    decision TEXT NOT NULL CHECK (decision IN ('APPROVE', 'REJECT')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (application_id, voter_id)
);

-- 11. Contact Sharing Consents Table (Opt-in mutual sharing)
CREATE TABLE IF NOT EXISTS public.contact_sharing_consents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    gang_id UUID NOT NULL REFERENCES public.gangs(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    share_phone BOOLEAN NOT NULL DEFAULT false,
    phone_number TEXT,
    consented_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (gang_id, user_id)
);

-- 12. Meetup Plans Table
CREATE TABLE IF NOT EXISTS public.meetup_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    gang_id UUID NOT NULL UNIQUE REFERENCES public.gangs(id) ON DELETE CASCADE,
    meetup_time TIMESTAMPTZ NOT NULL,
    location_name TEXT NOT NULL DEFAULT 'RGUKT Central Cafeteria (Beside SAC)',
    notes TEXT,
    created_by UUID NOT NULL REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Discovery index for active gangs
CREATE INDEX IF NOT EXISTS idx_gangs_active_discovery 
ON public.gangs (status, university_name, created_at DESC)
WHERE status = 'ACTIVE';
