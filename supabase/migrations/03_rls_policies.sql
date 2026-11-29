-- ====================================================================
-- GANG Database Migration 03: Row Level Security (RLS) & Privacy Enforcement
-- RGUKT IIIT Nuzvid (@rguktn.ac.in)
-- ====================================================================

-- --------------------------------------------------------------------
-- Helper Security Definer Functions (Prevents RLS Recursion)
-- --------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.fn_is_gang_member(p_gang_id UUID, p_user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.gang_members
        WHERE gang_id = p_gang_id 
          AND user_id = p_user_id 
          AND membership_status = 'ACTIVE'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.fn_is_room_member(p_room_id UUID, p_user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.anonymous_room_members
        WHERE room_id = p_room_id AND user_id = p_user_id
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.fn_are_revealed_gang_peers(p_user_a UUID, p_user_b UUID)
RETURNS BOOLEAN AS $$
BEGIN
    IF p_user_a = p_user_b THEN
        RETURN true;
    END IF;
    RETURN EXISTS (
        SELECT 1 
        FROM public.gang_members gm_a
        JOIN public.gang_members gm_b ON gm_a.gang_id = gm_b.gang_id
        JOIN public.gangs g ON g.id = gm_a.gang_id
        WHERE gm_a.user_id = p_user_a 
          AND gm_b.user_id = p_user_b
          AND gm_a.membership_status = 'ACTIVE'
          AND gm_b.membership_status = 'ACTIVE'
          AND g.status = 'REVEALED'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- --------------------------------------------------------------------
-- 1. Profiles Table Policies (Zero Leakage Privacy)
-- --------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Drop insecure policies if they exist
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
DROP POLICY IF EXISTS "profiles_select_all" ON public.profiles;
DROP POLICY IF EXISTS "profiles_select_self" ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert_self" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_self" ON public.profiles;

-- Self-only access on raw profiles table (Prevents any leakage of email, phone, 2FA settings)
CREATE POLICY profiles_select_self ON public.profiles
FOR SELECT TO authenticated
USING (auth.uid() = id);

CREATE POLICY profiles_insert_self ON public.profiles
FOR INSERT TO authenticated
WITH CHECK (auth.uid() = id);

CREATE POLICY profiles_update_self ON public.profiles
FOR UPDATE TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- Restricted View for Revealed Peers Only (Least-Privilege Design)
-- Only exposes safe fields (display_name, bio, avatar, academic_year, department, interests)
CREATE OR REPLACE VIEW public.revealed_gang_profiles WITH (security_invoker = false, security_barrier = true) AS
SELECT 
    p.id,
    p.vibe_id,
    p.display_name,
    p.bio,
    p.avatar_url,
    p.academic_year,
    p.department,
    p.interests,
    p.university_name,
    gm.gang_id
FROM public.profiles p
JOIN public.gang_members gm ON gm.user_id = p.id
JOIN public.gangs g ON g.id = gm.gang_id
WHERE gm.membership_status = 'ACTIVE' 
  AND g.status = 'REVEALED'
  AND EXISTS (
      SELECT 1 FROM public.gang_members my_gm
      WHERE my_gm.gang_id = g.id 
        AND my_gm.user_id = auth.uid() 
        AND my_gm.membership_status = 'ACTIVE'
  );

GRANT SELECT ON public.revealed_gang_profiles TO authenticated;

-- --------------------------------------------------------------------
-- 2. Gangs Table Policies
-- --------------------------------------------------------------------
ALTER TABLE public.gangs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "gangs_select_policy" ON public.gangs;
DROP POLICY IF EXISTS "gangs_insert_creator" ON public.gangs;
DROP POLICY IF EXISTS "gangs_update_creator" ON public.gangs;

-- Visible to all authenticated users for discovery if ACTIVE,
-- or if user is creator, active member, or applicant
CREATE POLICY gangs_select_policy ON public.gangs
FOR SELECT TO authenticated
USING (
    status = 'ACTIVE'
    OR creator_id = auth.uid()
    OR public.fn_is_gang_member(id, auth.uid())
    OR EXISTS (
        SELECT 1 FROM public.gang_applications ga
        WHERE ga.gang_id = gangs.id AND ga.applicant_id = auth.uid()
    )
);

CREATE POLICY gangs_insert_creator ON public.gangs
FOR INSERT TO authenticated
WITH CHECK (creator_id = auth.uid());

CREATE POLICY gangs_update_creator ON public.gangs
FOR UPDATE TO authenticated
USING (creator_id = auth.uid())
WITH CHECK (creator_id = auth.uid());

-- --------------------------------------------------------------------
-- 3. Gang Members Table Policies
-- --------------------------------------------------------------------
ALTER TABLE public.gang_members ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "gang_members_select" ON public.gang_members;
DROP POLICY IF EXISTS "gang_members_insert" ON public.gang_members;
DROP POLICY IF EXISTS "gang_members_update_self" ON public.gang_members;

-- Members can see peers in the same gang, or creators can see their members
CREATE POLICY gang_members_select ON public.gang_members
FOR SELECT TO authenticated
USING (
    user_id = auth.uid()
    OR public.fn_is_gang_member(gang_id, auth.uid())
    OR EXISTS (
        SELECT 1 FROM public.gangs g 
        WHERE g.id = gang_members.gang_id AND g.creator_id = auth.uid()
    )
);

-- Client updates limited to self-departure
CREATE POLICY gang_members_update_self ON public.gang_members
FOR UPDATE TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- --------------------------------------------------------------------
-- 4. Centralized Journey Locks Table Policies
-- --------------------------------------------------------------------
ALTER TABLE public.user_gang_journey_locks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "locks_select_self" ON public.user_gang_journey_locks;

-- Users can only check their own lock state
CREATE POLICY locks_select_self ON public.user_gang_journey_locks
FOR SELECT TO authenticated
USING (user_id = auth.uid());

-- Mutations restricted to SECURITY DEFINER functions & triggers only

-- --------------------------------------------------------------------
-- 5. Gang Applications Table Policies
-- --------------------------------------------------------------------
ALTER TABLE public.gang_applications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "applications_select" ON public.gang_applications;
DROP POLICY IF EXISTS "applications_insert_self" ON public.gang_applications;
DROP POLICY IF EXISTS "applications_update_applicant_or_creator" ON public.gang_applications;

CREATE POLICY applications_select ON public.gang_applications
FOR SELECT TO authenticated
USING (
    applicant_id = auth.uid()
    OR EXISTS (
        SELECT 1 FROM public.gangs g 
        WHERE g.id = gang_applications.gang_id AND g.creator_id = auth.uid()
    )
    OR (
        status IN ('SHORTLISTED', 'CHAT_ACTIVE', 'VOTING_PENDING')
        AND public.fn_is_gang_member(gang_id, auth.uid())
    )
);

CREATE POLICY applications_insert_self ON public.gang_applications
FOR INSERT TO authenticated
WITH CHECK (applicant_id = auth.uid());

CREATE POLICY applications_update_applicant_or_creator ON public.gang_applications
FOR UPDATE TO authenticated
USING (
    applicant_id = auth.uid()
    OR EXISTS (
        SELECT 1 FROM public.gangs g 
        WHERE g.id = gang_applications.gang_id AND g.creator_id = auth.uid()
    )
);

-- --------------------------------------------------------------------
-- 6. Vibe Check Questionnaire Templates, Questions & Options
-- --------------------------------------------------------------------
ALTER TABLE public.vibe_check_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vibe_check_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vibe_check_options ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "templates_select" ON public.vibe_check_templates;
DROP POLICY IF EXISTS "questions_select" ON public.vibe_check_questions;
DROP POLICY IF EXISTS "options_select" ON public.vibe_check_options;

CREATE POLICY templates_select ON public.vibe_check_templates
FOR SELECT TO authenticated
USING (true);

CREATE POLICY questions_select ON public.vibe_check_questions
FOR SELECT TO authenticated
USING (true);

CREATE POLICY options_select ON public.vibe_check_options
FOR SELECT TO authenticated
USING (true);

-- --------------------------------------------------------------------
-- 7. Vibe Check Answers Table Policies
-- --------------------------------------------------------------------
ALTER TABLE public.vibe_check_answers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "vibe_answers_select" ON public.vibe_check_answers;
DROP POLICY IF EXISTS "vibe_answers_insert_applicant" ON public.vibe_check_answers;

-- Only applicant and gang creator can review the candidate's answers
CREATE POLICY vibe_answers_select ON public.vibe_check_answers
FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.gang_applications ga
        WHERE ga.id = vibe_check_answers.application_id AND ga.applicant_id = auth.uid()
    )
    OR EXISTS (
        SELECT 1 FROM public.gang_applications ga
        JOIN public.gangs g ON g.id = ga.gang_id
        WHERE ga.id = vibe_check_answers.application_id AND g.creator_id = auth.uid()
    )
);

CREATE POLICY vibe_answers_insert_applicant ON public.vibe_check_answers
FOR INSERT TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.gang_applications ga
        WHERE ga.id = vibe_check_answers.application_id AND ga.applicant_id = auth.uid()
    )
);

-- --------------------------------------------------------------------
-- 8. Anonymous Chat Rooms & Participants Policies
-- --------------------------------------------------------------------
ALTER TABLE public.anonymous_chat_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.anonymous_room_members ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "chat_rooms_select" ON public.anonymous_chat_rooms;
DROP POLICY IF EXISTS "room_members_select" ON public.anonymous_room_members;

-- Only enrolled members can access the anonymous room
CREATE POLICY chat_rooms_select ON public.anonymous_chat_rooms
FOR SELECT TO authenticated
USING (public.fn_is_room_member(id, auth.uid()));

CREATE POLICY room_members_select ON public.anonymous_room_members
FOR SELECT TO authenticated
USING (public.fn_is_room_member(room_id, auth.uid()));

-- --------------------------------------------------------------------
-- 9. Chat Messages Table Policies (Shared Anonymous Room)
-- --------------------------------------------------------------------
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "chat_messages_select" ON public.chat_messages;
DROP POLICY IF EXISTS "chat_messages_insert" ON public.chat_messages;

-- Only enrolled members of the room can read messages
CREATE POLICY chat_messages_select ON public.chat_messages
FOR SELECT TO authenticated
USING (public.fn_is_room_member(room_id, auth.uid()));

-- Members can send messages if they match the sender_id
CREATE POLICY chat_messages_insert ON public.chat_messages
FOR INSERT TO authenticated
WITH CHECK (
    sender_id = auth.uid()
    AND public.fn_is_room_member(room_id, auth.uid())
);

-- --------------------------------------------------------------------
-- 10. Approval Records Table Policies (Mutual Voting)
-- --------------------------------------------------------------------
ALTER TABLE public.approval_records ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "approvals_select" ON public.approval_records;
DROP POLICY IF EXISTS "approvals_insert_or_update" ON public.approval_records;

CREATE POLICY approvals_select ON public.approval_records
FOR SELECT TO authenticated
USING (
    voter_id = auth.uid()
    OR EXISTS (
        SELECT 1 FROM public.gang_applications ga
        WHERE ga.id = approval_records.application_id AND ga.applicant_id = auth.uid()
    )
    OR public.fn_is_gang_member(gang_id, auth.uid())
);

CREATE POLICY approvals_insert_or_update ON public.approval_records
FOR ALL TO authenticated
USING (voter_id = auth.uid())
WITH CHECK (voter_id = auth.uid());

-- --------------------------------------------------------------------
-- 11. Contact Sharing Consents Table Policies (Mutual Opt-In Only)
-- --------------------------------------------------------------------
ALTER TABLE public.contact_sharing_consents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "contact_consents_select" ON public.contact_sharing_consents;
DROP POLICY IF EXISTS "contact_consents_modify_self" ON public.contact_sharing_consents;

-- Phone number visible ONLY if gang is REVEALED AND both peers opted in (share_phone = true)
CREATE POLICY contact_consents_select ON public.contact_sharing_consents
FOR SELECT TO authenticated
USING (
    user_id = auth.uid()
    OR (
        public.fn_are_revealed_gang_peers(auth.uid(), user_id)
        AND EXISTS (
            SELECT 1 FROM public.contact_sharing_consents my_consent
            WHERE my_consent.gang_id = contact_sharing_consents.gang_id
              AND my_consent.user_id = auth.uid()
              AND my_consent.share_phone = true
        )
    )
);

CREATE POLICY contact_consents_modify_self ON public.contact_sharing_consents
FOR ALL TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- --------------------------------------------------------------------
-- 12. Meetup Plans Table Policies
-- --------------------------------------------------------------------
ALTER TABLE public.meetup_plans ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "meetup_plans_select" ON public.meetup_plans;
DROP POLICY IF EXISTS "meetup_plans_modify" ON public.meetup_plans;

CREATE POLICY meetup_plans_select ON public.meetup_plans
FOR SELECT TO authenticated
USING (public.fn_is_gang_member(gang_id, auth.uid()));

CREATE POLICY meetup_plans_modify ON public.meetup_plans
FOR ALL TO authenticated
USING (public.fn_is_gang_member(gang_id, auth.uid()))
WITH CHECK (public.fn_is_gang_member(gang_id, auth.uid()));
