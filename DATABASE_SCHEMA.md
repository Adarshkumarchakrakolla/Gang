# GANG — Database Schema Architecture (Finalized & Hardened Specification)

This document specifies the PostgreSQL relational schema, integrity constraints, centralized journey locking, row-locking transactions, triggers, and Supabase Row Level Security (RLS) policies for GANG.

All migrations are modularized in `supabase/migrations/`:
- `01_core_schema.sql`: Core tables, indexes, check constraints.
- `02_atomic_functions.sql`: Atomic RPC functions, concurrency locks, journey triggers.
- `03_rls_policies.sql`: Strict Row Level Security and least-privilege view.
- `04_client_schema_alignment.sql`: Realtime publication, grants, and client helper functions.

---

## 1. Relational Schema & Tables

### 1.1 `profiles`
Verified university student profiles. Strictly enforces `@rguktn.ac.in` domain.
```sql
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    vibe_id TEXT UNIQUE NOT NULL, -- e.g. 'GANG#4827' (immutable, system-generated)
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

-- Trigger to prevent ANY client alteration of vibe_id or university_email
CREATE OR REPLACE FUNCTION fn_protect_vibe_id()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.vibe_id <> OLD.vibe_id THEN
        RAISE EXCEPTION 'VIBE ID is immutable and cannot be modified.';
    END IF;
    IF NEW.university_email <> OLD.university_email THEN
        RAISE EXCEPTION 'University email is permanent and cannot be modified.';
    END IF;
    NEW.updated_at := now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_protect_vibe_id
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION fn_protect_vibe_id();
```

### 1.2 `gangs`
Temporary social groups. Capacity strictly 8 to 10 (default 8). Expiry is 24 hours after identity reveal.
```sql
CREATE TABLE public.gangs (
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
    vanish_duration_seconds INT NOT NULL DEFAULT 86400, -- 24 hours after identity reveal (backend configurable)
    revealed_at TIMESTAMPTZ, -- Set when mutual approval succeeds
    expires_at TIMESTAMPTZ,  -- Set to (revealed_at + vanish_duration_seconds)
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_gangs_active_discovery ON public.gangs (status, university_name, created_at DESC)
WHERE status = 'ACTIVE';
```

### 1.3 `gang_members`
Active and past memberships. Enforces Rule 1 & Rule 5: User can belong to ONLY ONE active gang across the system.
```sql
CREATE TABLE public.gang_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    gang_id UUID NOT NULL REFERENCES public.gangs(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    role TEXT NOT NULL DEFAULT 'MEMBER' CHECK (role IN ('CREATOR', 'ADMIN', 'MEMBER')),
    membership_status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (membership_status IN ('ACTIVE', 'LEFT', 'EXPELLED', 'EXPIRED')),
    joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    left_at TIMESTAMPTZ,
    UNIQUE (gang_id, user_id)
);

-- Partial index strictly enforcing ONE active gang membership per user
CREATE UNIQUE INDEX idx_user_single_active_gang 
ON public.gang_members (user_id) 
WHERE membership_status = 'ACTIVE';
```

### 1.4 `user_gang_journey_locks` (Centralized Concurrency Strategy)
Guarantees database engine-level atomic mutual exclusion across creating, applying, and active membership.
```sql
CREATE TABLE public.user_gang_journey_locks (
    user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    lock_type TEXT NOT NULL CHECK (lock_type IN ('ACTIVE_MEMBERSHIP', 'CREATOR_MEMBERSHIP', 'PENDING_APPLICATION')),
    reference_id UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

### 1.5 `gang_applications`
Join applications. Enforces Rule 2 & Rule 3: Single pending application per user across all gangs.
```sql
CREATE TABLE public.gang_applications (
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

CREATE UNIQUE INDEX idx_user_single_pending_application
ON public.gang_applications (applicant_id)
WHERE status IN ('SUBMITTED', 'PENDING', 'AI_ASSESSED', 'SHORTLISTED', 'CHAT_ACTIVE', 'VOTING_PENDING');
```

### 1.6 `vibe_check_templates`, `questions`, `options`, `answers`
Fixed 10-question distribution (4 MCQ, 3 Short Answer, 3 Long Answer).
```sql
CREATE TABLE public.vibe_check_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    gang_id UUID NOT NULL UNIQUE REFERENCES public.gangs(id) ON DELETE CASCADE,
    title TEXT NOT NULL DEFAULT 'Vibe Check Questionnaire',
    version INT NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.vibe_check_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_id UUID NOT NULL REFERENCES public.vibe_check_templates(id) ON DELETE CASCADE,
    question_number INT NOT NULL CHECK (question_number BETWEEN 1 AND 10),
    question_type TEXT NOT NULL CHECK (
        (question_number BETWEEN 1 AND 4 AND question_type = 'MCQ') OR
        (question_number BETWEEN 5 AND 7 AND question_type = 'SHORT_ANSWER') OR
        (question_number BETWEEN 8 AND 10 AND question_type = 'LONG_ANSWER')
    ),
    question_text TEXT NOT NULL,
    max_characters INT DEFAULT 120,
    is_required BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (template_id, question_number)
);

CREATE TABLE public.vibe_check_options (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id UUID NOT NULL REFERENCES public.vibe_check_questions(id) ON DELETE CASCADE,
    option_index INT NOT NULL CHECK (option_index BETWEEN 1 AND 6),
    option_text TEXT NOT NULL,
    is_preferred BOOLEAN DEFAULT false,
    UNIQUE (question_id, option_index)
);

CREATE TABLE public.vibe_check_answers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id UUID NOT NULL REFERENCES public.gang_applications(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES public.vibe_check_questions(id) ON DELETE CASCADE,
    selected_option_id UUID REFERENCES public.vibe_check_options(id),
    text_answer TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (application_id, question_id)
);
```

### 1.7 `anonymous_chat_rooms` & `chat_messages`
**Mandatory rule 2**: Exactly ONE shared room per gang for the entire confirmed gang and candidates.
```sql
CREATE TABLE public.anonymous_chat_rooms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    gang_id UUID NOT NULL UNIQUE REFERENCES public.gangs(id) ON DELETE CASCADE,
    name TEXT NOT NULL DEFAULT 'Anonymous Vibe Check Room',
    status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'READ_ONLY', 'CLOSED')),
    started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.anonymous_room_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    room_id UUID NOT NULL REFERENCES public.anonymous_chat_rooms(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    alias TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('CREATOR', 'MEMBER', 'APPLICANT')),
    joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (room_id, user_id)
);

CREATE TABLE public.chat_messages (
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

CREATE INDEX idx_chat_messages_room ON public.chat_messages (room_id, created_at ASC);
```

### 1.8 `approval_records`, `contact_sharing_consents`, `meetup_plans`
```sql
CREATE TABLE public.approval_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    gang_id UUID NOT NULL REFERENCES public.gangs(id) ON DELETE CASCADE,
    application_id UUID NOT NULL REFERENCES public.gang_applications(id) ON DELETE CASCADE,
    voter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    voter_type TEXT NOT NULL CHECK (voter_type IN ('APPLICANT', 'GANG_MEMBER', 'CREATOR')),
    decision TEXT NOT NULL CHECK (decision IN ('APPROVE', 'REJECT')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (application_id, voter_id)
);

CREATE TABLE public.contact_sharing_consents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    gang_id UUID NOT NULL REFERENCES public.gangs(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    share_phone BOOLEAN NOT NULL DEFAULT false,
    phone_number TEXT,
    consented_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (gang_id, user_id)
);

CREATE TABLE public.meetup_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    gang_id UUID NOT NULL UNIQUE REFERENCES public.gangs(id) ON DELETE CASCADE,
    meetup_time TIMESTAMPTZ NOT NULL,
    location_name TEXT NOT NULL DEFAULT 'RGUKT Central Cafeteria (Beside SAC)',
    notes TEXT,
    created_by UUID NOT NULL REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

---

## 2. Row-Level Locked Procedures & Concurrency Control

### 2.1 Gang Creation (`fn_create_gang_atomic`)
- Enforces capacity 8 to 10 (default 8).
- Locks creator with `user_gang_journey_locks` (`CREATOR_MEMBERSHIP`).
- Initializes questionnaire and ONE shared anonymous chat room.
- Creator is enrolled as Member #1.

### 2.2 Atomic Vibe Check Submission (`fn_submit_vibe_check`)
- Locks target gang row with `FOR UPDATE`.
- Checks gang status and capacity ceiling.
- Verifies applicant does not have an active journey in `user_gang_journey_locks`.
- Validates the exact 10-question distribution (4 MCQ, 3 Short Answer, 3 Long Answer).
- Inserts `gang_applications` with status `'SUBMITTED'`.
- Bulk inserts answers into `vibe_check_answers`.
- Enrolls applicant in the ONE shared anonymous chat room.
- Atomic rollback on any failure.

### 2.3 Mutual Approval & 24h Vanish Arming (`fn_finalize_mutual_approval_atomic`)
- Locks application and gang rows with `FOR UPDATE`.
- Checks capacity ceiling (`member_count < capacity`).
- Verifies applicant explicit approval (`voter_id = applicant_id AND decision = 'APPROVE'`).
- Calculates gang approval percentage:
  - Denominator = total active confirmed gang members (`membership_status = 'ACTIVE'`).
  - Numerator = active gang members who voted `'APPROVE'` (`voter_id <> applicant_id`).
  - Non-votes count as non-approvals.
  - Threshold = 70.0%.
- If approved:
  - Promotes applicant to `'ACCEPTED'` and inserts into `gang_members`.
  - Promotes journey lock to `'ACTIVE_MEMBERSHIP'`.
  - Increments `member_count`.
  - If `member_count >= capacity`:
    - Status set to `'REVEALED'`.
    - 24-hour vanish countdown armed (`expires_at = now() + 24 hours`).
    - Remaining pending applications auto-expired with `'EXPIRED_FULL'`.
    - Journey locks of expired applicants released.

---

## 3. Row Level Security (RLS) & Zero-Leakage Architecture

### 3.1 Profile Privacy
- Direct `SELECT` on `public.profiles` is strictly restricted to `auth.uid() = id`.
- Insecure `USING (true)` policy is completely eliminated.
- Other members cannot read email addresses, phone numbers, or 2FA settings from raw table queries.
- A dedicated restricted view `public.revealed_gang_profiles` with `security_invoker = false` provides peer discovery only for confirmed members of revealed gangs, exposing solely:
  `display_name`, `bio`, `avatar_url`, `academic_year`, `department`, `interests`, and `university_name`.

### 3.2 Chat & Messaging Privacy
- Anonymous chat room membership is strictly checked via `public.fn_is_room_member(room_id, auth.uid())`.
- Only enrolled members can read or post messages.
- Messages carry pseudonymous alias and avatar; no real profile records are exposed in the room.

### 3.3 Contact Sharing Consents
- Direct access restricted to `auth.uid() = user_id`.
- Peer phone numbers visible ONLY if:
  1. Both users are active members of the same gang.
  2. The gang has reached the `'REVEALED'` stage.
  3. BOTH members have explicitly set `share_phone = true` (mutual opt-in).
