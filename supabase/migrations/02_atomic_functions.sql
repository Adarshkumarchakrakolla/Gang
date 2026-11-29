-- ====================================================================
-- GANG Database Migration 02: Atomic Procedures, Concurrency Control & Triggers
-- RGUKT IIIT Nuzvid (@rguktn.ac.in)
-- ====================================================================

-- 1. Trigger Function: Prevent alteration of immutable profile fields (vibe_id, university_email)
CREATE OR REPLACE FUNCTION public.fn_protect_vibe_id()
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

DROP TRIGGER IF EXISTS trg_protect_vibe_id ON public.profiles;
CREATE TRIGGER trg_protect_vibe_id
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.fn_protect_vibe_id();

-- 2. Centralized Journey Lock Synchronization Trigger
-- Synchronizes user_gang_journey_locks across gang_members and gang_applications
CREATE OR REPLACE FUNCTION public.fn_sync_journey_locks()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_TABLE_NAME = 'gang_members' THEN
        IF (TG_OP = 'INSERT' AND NEW.membership_status = 'ACTIVE') THEN
            -- Reject insert if user already has an active membership or creator role in another gang
            IF EXISTS (
                SELECT 1 FROM public.user_gang_journey_locks 
                WHERE user_id = NEW.user_id 
                  AND lock_type IN ('ACTIVE_MEMBERSHIP', 'CREATOR_MEMBERSHIP')
                  AND reference_id <> NEW.gang_id
            ) THEN
                RAISE EXCEPTION 'User already belongs to an active gang journey.';
            END IF;

            -- Atomically insert or promote pending application lock to active/creator membership
            INSERT INTO public.user_gang_journey_locks (user_id, lock_type, reference_id)
            VALUES (
                NEW.user_id, 
                CASE WHEN NEW.role = 'CREATOR' THEN 'CREATOR_MEMBERSHIP' ELSE 'ACTIVE_MEMBERSHIP' END, 
                NEW.gang_id
            )
            ON CONFLICT (user_id) DO UPDATE
            SET lock_type = EXCLUDED.lock_type, reference_id = EXCLUDED.reference_id
            WHERE user_gang_journey_locks.lock_type = 'PENDING_APPLICATION';

        ELSIF (TG_OP = 'UPDATE') THEN
            IF (NEW.membership_status <> 'ACTIVE' AND OLD.membership_status = 'ACTIVE') THEN
                DELETE FROM public.user_gang_journey_locks 
                WHERE user_id = NEW.user_id AND reference_id = NEW.gang_id;
            ELSIF (NEW.membership_status = 'ACTIVE' AND NEW.role <> OLD.role) THEN
                UPDATE public.user_gang_journey_locks
                SET lock_type = CASE WHEN NEW.role = 'CREATOR' THEN 'CREATOR_MEMBERSHIP' ELSE 'ACTIVE_MEMBERSHIP' END
                WHERE user_id = NEW.user_id AND reference_id = NEW.gang_id;
            END IF;

        ELSIF (TG_OP = 'DELETE' AND OLD.membership_status = 'ACTIVE') THEN
            DELETE FROM public.user_gang_journey_locks 
            WHERE user_id = OLD.user_id AND reference_id = OLD.gang_id;
        END IF;

    ELSIF TG_TABLE_NAME = 'gang_applications' THEN
        IF (TG_OP = 'INSERT' AND NEW.status IN ('SUBMITTED', 'PENDING', 'AI_ASSESSED', 'SHORTLISTED', 'CHAT_ACTIVE', 'VOTING_PENDING')) 
           OR (TG_OP = 'UPDATE' AND NEW.status IN ('SUBMITTED', 'PENDING', 'AI_ASSESSED', 'SHORTLISTED', 'CHAT_ACTIVE', 'VOTING_PENDING') 
               AND OLD.status IN ('REJECTED', 'EXPIRED_FULL', 'WITHDRAWN', 'EXPIRED')) THEN
            -- Throws unique constraint violation on user_gang_journey_locks_pkey if any lock exists
            INSERT INTO public.user_gang_journey_locks (user_id, lock_type, reference_id)
            VALUES (NEW.applicant_id, 'PENDING_APPLICATION', NEW.id);

        ELSIF (TG_OP = 'UPDATE' AND NEW.status IN ('REJECTED', 'EXPIRED_FULL', 'WITHDRAWN', 'EXPIRED') 
               AND OLD.status NOT IN ('REJECTED', 'EXPIRED_FULL', 'WITHDRAWN', 'EXPIRED')) THEN
            DELETE FROM public.user_gang_journey_locks 
            WHERE user_id = NEW.applicant_id AND reference_id = NEW.id;

        ELSIF (TG_OP = 'DELETE' AND OLD.status NOT IN ('REJECTED', 'EXPIRED_FULL', 'WITHDRAWN', 'EXPIRED', 'ACCEPTED')) THEN
            DELETE FROM public.user_gang_journey_locks 
            WHERE user_id = OLD.applicant_id AND reference_id = OLD.id;
        END IF;
    END IF;
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS trg_sync_journey_locks_members ON public.gang_members;
CREATE TRIGGER trg_sync_journey_locks_members
AFTER INSERT OR UPDATE OR DELETE ON public.gang_members
FOR EACH ROW EXECUTE FUNCTION public.fn_sync_journey_locks();

DROP TRIGGER IF EXISTS trg_sync_journey_locks_apps ON public.gang_applications;
CREATE TRIGGER trg_sync_journey_locks_apps
AFTER INSERT OR UPDATE OR DELETE ON public.gang_applications
FOR EACH ROW EXECUTE FUNCTION public.fn_sync_journey_locks();

-- 3. Atomic Gang Creation RPC
CREATE OR REPLACE FUNCTION public.fn_create_gang_atomic(
    p_creator_id UUID,
    p_name TEXT,
    p_description TEXT,
    p_interests TEXT[],
    p_capacity INT DEFAULT 8,
    p_duration_seconds INT DEFAULT 86400,
    p_questions JSONB DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
    v_gang_id UUID;
    v_room_id UUID;
    v_template_id UUID;
    v_q_id UUID;
    v_elem JSONB;
    v_q_num INT;
    v_opt_elem JSONB;
    v_opt_idx INT;
BEGIN
    -- Authorization check
    IF auth.uid() IS NOT NULL AND auth.uid() <> p_creator_id THEN
        RAISE EXCEPTION 'Unauthorized: Creator ID must match authenticated user.';
    END IF;

    -- Validate capacity strictly 8-10 members
    IF p_capacity < 8 OR p_capacity > 10 THEN
        RAISE EXCEPTION 'Gang capacity must be between 8 and 10 members (got %).', p_capacity;
    END IF;

    -- Centralized One-Journey Check on Creator
    IF EXISTS (SELECT 1 FROM public.user_gang_journey_locks WHERE user_id = p_creator_id) THEN
        RAISE EXCEPTION 'User already has an active gang journey or pending application.';
    END IF;

    -- 1. Insert gang (member_count starts at 1 for creator; creator counts as Member #1)
    INSERT INTO public.gangs (
        creator_id, name, description, interests, capacity, member_count,
        status, vanish_duration_seconds
    )
    VALUES (
        p_creator_id, p_name, p_description, p_interests, p_capacity, 1,
        'ACTIVE', p_duration_seconds
    )
    RETURNING id INTO v_gang_id;

    -- 2. Creator added as active member (Trigger will insert CREATOR_MEMBERSHIP lock)
    INSERT INTO public.gang_members (gang_id, user_id, role, membership_status)
    VALUES (v_gang_id, p_creator_id, 'CREATOR', 'ACTIVE');

    -- 3. Create default questionnaire template
    INSERT INTO public.vibe_check_templates (gang_id, title)
    VALUES (v_gang_id, p_name || ' Vibe Check')
    RETURNING id INTO v_template_id;

    -- 4. Seed questions (10 questions: 4 MCQ, 3 Short Answer, 3 Long Answer)
    IF p_questions IS NOT NULL AND jsonb_array_length(p_questions) = 10 THEN
        v_q_num := 1;
        FOR v_elem IN SELECT * FROM jsonb_array_elements(p_questions) LOOP
            INSERT INTO public.vibe_check_questions (
                template_id, gang_id, question_number, question_type, question_text, max_characters, is_required
            )
            VALUES (
                v_template_id,
                v_gang_id,
                v_q_num,
                v_elem->>'question_type',
                v_elem->>'question_text',
                COALESCE((v_elem->>'max_characters')::INT, 120),
                true
            )
            RETURNING id INTO v_q_id;

            -- Insert options if MCQ
            IF v_elem->>'question_type' = 'MCQ' AND v_elem->'options' IS NOT NULL THEN
                v_opt_idx := 1;
                FOR v_opt_elem IN SELECT * FROM jsonb_array_elements(v_elem->'options') LOOP
                    INSERT INTO public.vibe_check_options (question_id, option_index, option_text, is_preferred)
                    VALUES (v_q_id, v_opt_idx, v_opt_elem->>'option_text', COALESCE((v_opt_elem->>'is_preferred')::BOOLEAN, false));
                    v_opt_idx := v_opt_idx + 1;
                END LOOP;
            END IF;

            v_q_num := v_q_num + 1;
        END LOOP;
    ELSE
        -- Seed RGUKT Nuzvid standard 10 questions
        -- 4 MCQs
        INSERT INTO public.vibe_check_questions (template_id, gang_id, question_number, question_type, question_text)
        VALUES (v_template_id, v_gang_id, 1, 'MCQ', 'What is your ideal weekend at RGUKT?') RETURNING id INTO v_q_id;
        INSERT INTO public.vibe_check_options (question_id, option_index, option_text) VALUES 
        (v_q_id, 1, 'SAC Coding / Hackathon marathon'), (v_q_id, 2, 'Cafeteria tea & gossip sessions'), 
        (v_q_id, 3, 'Hostel binge-watching web series'), (v_q_id, 4, 'Exploring Nuzvid outskirts');

        INSERT INTO public.vibe_check_questions (template_id, gang_id, question_number, question_type, question_text)
        VALUES (v_template_id, v_gang_id, 2, 'MCQ', 'How do you handle exam night preparation?') RETURNING id INTO v_q_id;
        INSERT INTO public.vibe_check_options (question_id, option_index, option_text) VALUES 
        (v_q_id, 1, 'Group study in library until 3 AM'), (v_q_id, 2, 'Solo lock-in with black coffee'), 
        (v_q_id, 3, 'Teaching concepts to friends'), (v_q_id, 4, 'Wing it after reviewing slides');

        INSERT INTO public.vibe_check_questions (template_id, gang_id, question_number, question_type, question_text)
        VALUES (v_template_id, v_gang_id, 3, 'MCQ', 'Pick your primary campus energy:') RETURNING id INTO v_q_id;
        INSERT INTO public.vibe_check_options (question_id, option_index, option_text) VALUES 
        (v_q_id, 1, 'Competitive Tech & Startups'), (v_q_id, 2, 'Creative Arts & Music'), 
        (v_q_id, 3, 'Fitness, Sports & Running'), (v_q_id, 4, 'Deep Talks & Chill Hangouts');

        INSERT INTO public.vibe_check_questions (template_id, gang_id, question_number, question_type, question_text)
        VALUES (v_template_id, v_gang_id, 4, 'MCQ', 'Preferred meeting spot on campus:') RETURNING id INTO v_q_id;
        INSERT INTO public.vibe_check_options (question_id, option_index, option_text) VALUES 
        (v_q_id, 1, 'Central Cafeteria beside SAC'), (v_q_id, 2, 'Open Air Theatre (OAT)'), 
        (v_q_id, 3, 'Library Lawn'), (v_q_id, 4, 'Department Courtyard');

        -- 3 Short Answers
        INSERT INTO public.vibe_check_questions (template_id, gang_id, question_number, question_type, question_text, max_characters)
        VALUES 
        (v_template_id, v_gang_id, 5, 'SHORT_ANSWER', 'One word that describes your personality best:', 50),
        (v_template_id, v_gang_id, 6, 'SHORT_ANSWER', 'What current skill or project are you passionate about?', 120),
        (v_template_id, v_gang_id, 7, 'SHORT_ANSWER', 'What is your favorite campus memory so far?', 120);

        -- 3 Long Answers
        INSERT INTO public.vibe_check_questions (template_id, gang_id, question_number, question_type, question_text, max_characters)
        VALUES 
        (v_template_id, v_gang_id, 8, 'LONG_ANSWER', 'What kind of conversations or activities do you want this gang to do together?', 500),
        (v_template_id, v_gang_id, 9, 'LONG_ANSWER', 'Describe a challenging situation you experienced and how you resolved it:', 500),
        (v_template_id, v_gang_id, 10, 'LONG_ANSWER', 'Why do you believe you would be an authentic, supportive circle member?', 500);
    END IF;

    -- 5. Create ONE shared anonymous chat room
    INSERT INTO public.anonymous_chat_rooms (gang_id, name)
    VALUES (v_gang_id, p_name || ' Anonymous Room')
    RETURNING id INTO v_room_id;

    -- 6. Creator added to the anonymous room
    INSERT INTO public.anonymous_room_members (room_id, user_id, alias, role)
    VALUES (v_room_id, p_creator_id, 'Creator (Host)', 'CREATOR');

    RETURN v_gang_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 4. Atomic Vibe Check Submission RPC
CREATE OR REPLACE FUNCTION public.fn_submit_vibe_check(
    p_applicant_id UUID,
    p_gang_id UUID,
    p_alias TEXT,
    p_avatar_id TEXT,
    p_answers JSONB
)
RETURNS JSONB AS $$
DECLARE
    v_gang RECORD;
    v_application_id UUID;
    v_room_id UUID;
    v_elem JSONB;
    v_mcq_count INT := 0;
    v_short_count INT := 0;
    v_long_count INT := 0;
    v_q_num INT;
    v_q_type TEXT;
    v_q_id UUID;
    v_opt_id UUID;
    v_opt_id_str TEXT;
    v_text TEXT;
BEGIN
    -- Authorization check
    IF auth.uid() IS NOT NULL AND auth.uid() <> p_applicant_id THEN
        RAISE EXCEPTION 'Unauthorized: Applicant ID must match authenticated user.';
    END IF;

    -- 1. Row-level lock on target gang
    SELECT * INTO v_gang 
    FROM public.gangs 
    WHERE id = p_gang_id 
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Target gang not found.';
    END IF;

    IF v_gang.status <> 'ACTIVE' THEN
        RAISE EXCEPTION 'Gang is not currently accepting applications (status: %).', v_gang.status;
    END IF;

    -- Capacity check
    IF v_gang.member_count >= v_gang.capacity THEN
        RAISE EXCEPTION 'Gang has already reached maximum capacity of % members.', v_gang.capacity;
    END IF;

    -- Creator cannot apply to their own gang
    IF v_gang.creator_id = p_applicant_id THEN
        RAISE EXCEPTION 'Gang creator cannot apply to their own gang.';
    END IF;

    -- 2. Journey Lock Check: User must not have another active gang or pending application
    IF EXISTS (SELECT 1 FROM public.user_gang_journey_locks WHERE user_id = p_applicant_id) THEN
        RAISE EXCEPTION 'User already has an active gang journey or pending application.';
    END IF;

    -- 3. Validate exactly 10 questions distribution (4 MCQ, 3 Short, 3 Long)
    IF p_answers IS NULL OR jsonb_array_length(p_answers) <> 10 THEN
        RAISE EXCEPTION 'Invalid vibe check submission: must answer exactly 10 questions (got %).', 
            COALESCE(jsonb_array_length(p_answers), 0);
    END IF;

    FOR v_elem IN SELECT * FROM jsonb_array_elements(p_answers) LOOP
        v_q_num := (v_elem->>'question_number')::INT;
        v_q_type := v_elem->>'question_type';
        v_opt_id_str := TRIM(COALESCE(v_elem->>'selected_option_id', ''));
        v_text := TRIM(COALESCE(v_elem->>'text_answer', ''));

        IF v_q_num BETWEEN 1 AND 4 THEN
            IF v_q_type <> 'MCQ' OR length(v_opt_id_str) = 0 THEN
                RAISE EXCEPTION 'Question % must be an MCQ with a valid selected option.', v_q_num;
            END IF;
            v_mcq_count := v_mcq_count + 1;
        ELSIF v_q_num BETWEEN 5 AND 7 THEN
            IF v_q_type <> 'SHORT_ANSWER' OR length(v_text) = 0 THEN
                RAISE EXCEPTION 'Question % must be a non-empty Short Answer response.', v_q_num;
            END IF;
            IF length(v_text) > 120 THEN
                RAISE EXCEPTION 'Question % response exceeds maximum 120 characters.', v_q_num;
            END IF;
            v_short_count := v_short_count + 1;
        ELSIF v_q_num BETWEEN 8 AND 10 THEN
            IF v_q_type <> 'LONG_ANSWER' OR length(v_text) = 0 THEN
                RAISE EXCEPTION 'Question % must be a non-empty Long Answer response.', v_q_num;
            END IF;
            IF length(v_text) > 500 THEN
                RAISE EXCEPTION 'Question % response exceeds maximum 500 characters.', v_q_num;
            END IF;
            v_long_count := v_long_count + 1;
        ELSE
            RAISE EXCEPTION 'Invalid question number: % (must be between 1 and 10).', v_q_num;
        END IF;
    END LOOP;

    IF v_mcq_count <> 4 OR v_short_count <> 3 OR v_long_count <> 3 THEN
        RAISE EXCEPTION 'Submission structure mismatch: expected 4 MCQ, 3 Short, 3 Long (got % MCQ, % Short, % Long).',
            v_mcq_count, v_short_count, v_long_count;
    END IF;

    -- 4. Insert application record (Triggers will insert PENDING_APPLICATION lock)
    INSERT INTO public.gang_applications (
        gang_id, applicant_id, anonymous_alias, anonymous_avatar_id, status
    )
    VALUES (
        p_gang_id, p_applicant_id, p_alias, COALESCE(p_avatar_id, '🎭'), 'SUBMITTED'
    )
    RETURNING id INTO v_application_id;

    -- 5. Bulk insert vibe check answers (resolves actual question & option UUIDs safely)
    FOR v_elem IN SELECT * FROM jsonb_array_elements(p_answers) LOOP
        v_q_num := (v_elem->>'question_number')::INT;
        v_opt_id_str := TRIM(COALESCE(v_elem->>'selected_option_id', ''));
        v_text := NULLIF(TRIM(COALESCE(v_elem->>'text_answer', '')), '');
        v_q_id := NULL;
        v_opt_id := NULL;

        -- Resolve Question UUID from template if non-UUID key provided
        IF (v_elem->>'question_id') ~ '^[0-9a-fA-F-]{36}$' THEN
            v_q_id := (v_elem->>'question_id')::UUID;
        ELSE
            SELECT q.id INTO v_q_id
            FROM public.vibe_check_questions q
            JOIN public.vibe_check_templates t ON t.id = q.template_id
            WHERE t.gang_id = p_gang_id AND q.question_number = v_q_num
            LIMIT 1;
        END IF;

        IF v_q_id IS NULL THEN
            RAISE EXCEPTION 'Could not resolve question % for gang %.', v_q_num, p_gang_id;
        END IF;

        -- Resolve Option UUID if MCQ
        IF v_q_num BETWEEN 1 AND 4 THEN
            IF v_opt_id_str ~ '^[0-9a-fA-F-]{36}$' THEN
                v_opt_id := v_opt_id_str::UUID;
            ELSE
                SELECT id INTO v_opt_id
                FROM public.vibe_check_options
                WHERE question_id = v_q_id 
                  AND (option_index::TEXT = v_opt_id_str OR option_text ILIKE v_opt_id_str)
                LIMIT 1;
            END IF;
        END IF;

        INSERT INTO public.vibe_check_answers (
            application_id, question_id, selected_option_id, text_answer
        )
        VALUES (
            v_application_id, v_q_id, v_opt_id, v_text
        );
    END LOOP;

    -- 6. Enroll applicant in the ONE shared anonymous room
    SELECT id INTO v_room_id FROM public.anonymous_chat_rooms WHERE gang_id = p_gang_id LIMIT 1;
    IF v_room_id IS NOT NULL THEN
        INSERT INTO public.anonymous_room_members (room_id, user_id, alias, role)
        VALUES (v_room_id, p_applicant_id, p_alias, 'APPLICANT')
        ON CONFLICT (room_id, user_id) DO NOTHING;
    END IF;

    RETURN jsonb_build_object(
        'success', true,
        'application_id', v_application_id,
        'gang_id', p_gang_id,
        'status', 'SUBMITTED'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 5. Atomic Mutual Approval & Capacity Enforcement RPC
CREATE OR REPLACE FUNCTION public.fn_finalize_mutual_approval_atomic(
    p_application_id UUID
)
RETURNS JSONB AS $$
DECLARE
    v_gang_id UUID;
    v_app RECORD;
    v_gang RECORD;
    v_applicant_approved BOOLEAN := false;
    v_gang_approvals INT := 0;
    v_total_active_members INT := 0;
    v_approval_percentage NUMERIC := 0.0;
    v_new_member_count INT;
    v_expires_at TIMESTAMPTZ := NULL;
    v_now TIMESTAMPTZ := now();
BEGIN
    -- Read target gang ID to enforce global lock hierarchy: gangs -> gang_applications
    SELECT gang_id INTO v_gang_id
    FROM public.gang_applications
    WHERE id = p_application_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Application % not found.', p_application_id;
    END IF;

    -- 1. Acquire row-level lock on target gang first (prevents deadlocks)
    SELECT * INTO v_gang
    FROM public.gangs
    WHERE id = v_gang_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Associated gang % not found.', v_gang_id;
    END IF;

    -- 2. Acquire row-level lock on application
    SELECT * INTO v_app
    FROM public.gang_applications
    WHERE id = p_application_id
    FOR UPDATE;

    -- Authorization check: Caller must be the applicant or a confirmed active member of the gang
    IF auth.uid() IS NOT NULL AND auth.uid() <> v_app.applicant_id AND NOT public.fn_is_gang_member(v_app.gang_id, auth.uid()) THEN
        RAISE EXCEPTION 'Unauthorized: Only the applicant or gang members may trigger admission finalization.';
    END IF;

    IF v_app.status = 'ACCEPTED' THEN
        RETURN jsonb_build_object('success', true, 'status', 'ACCEPTED', 'message', 'Applicant is already a confirmed member.');
    END IF;

    -- Capacity check under gang row lock
    IF v_gang.member_count >= v_gang.capacity THEN
        UPDATE public.gang_applications 
        SET status = 'EXPIRED_FULL', reviewed_at = v_now 
        WHERE id = p_application_id;
        
        DELETE FROM public.user_gang_journey_locks 
        WHERE user_id = v_app.applicant_id AND reference_id = p_application_id;

        RETURN jsonb_build_object(
            'success', false, 
            'reason', 'Gang has reached full capacity; application expired.'
        );
    END IF;

    -- 3. Verify applicant explicit approval ("Yes, Join")
    SELECT (decision = 'APPROVE') INTO v_applicant_approved
    FROM public.approval_records
    WHERE application_id = p_application_id AND voter_id = v_app.applicant_id;

    IF v_applicant_approved IS NOT TRUE THEN
        RETURN jsonb_build_object(
            'success', false, 
            'reason', 'Applicant must explicitly select Yes, Join (APPROVE) before gang admission can be finalized.'
        );
    END IF;

    -- 4. Calculate gang member approvals
    -- Denominator = total active confirmed gang members (creator + active members)
    SELECT COUNT(*) INTO v_total_active_members
    FROM public.gang_members
    WHERE gang_id = v_app.gang_id AND membership_status = 'ACTIVE';

    IF v_total_active_members = 0 THEN
        RAISE EXCEPTION 'Inconsistent state: gang has zero active members.';
    END IF;

    -- Numerator = count of explicit APPROVE votes by active gang members (excluding applicant)
    SELECT COUNT(*) INTO v_gang_approvals
    FROM public.approval_records ar
    JOIN public.gang_members gm ON gm.user_id = ar.voter_id AND gm.gang_id = v_app.gang_id
    WHERE ar.application_id = p_application_id 
      AND ar.voter_id <> v_app.applicant_id 
      AND ar.decision = 'APPROVE'
      AND gm.membership_status = 'ACTIVE';

    v_approval_percentage := (v_gang_approvals::NUMERIC / v_total_active_members::NUMERIC) * 100.0;

    -- 5. Evaluate against gang's approval threshold (default 70%)
    IF v_approval_percentage < v_gang.approval_threshold_percentage THEN
        RETURN jsonb_build_object(
            'success', false,
            'reason', format('Approval threshold of %s%% not reached (current: %s%% from %s/%s members).',
                v_gang.approval_threshold_percentage, ROUND(v_approval_percentage, 1), v_gang_approvals, v_total_active_members),
            'approval_percentage', v_approval_percentage,
            'required_percentage', v_gang.approval_threshold_percentage
        );
    END IF;

    -- 6. Admission approved! Perform atomic state transitions
    v_new_member_count := v_gang.member_count + 1;

    -- Update application status
    UPDATE public.gang_applications 
    SET status = 'ACCEPTED', reviewed_at = v_now 
    WHERE id = p_application_id;

    -- Insert active gang member (Trigger promotes lock from PENDING_APPLICATION to ACTIVE_MEMBERSHIP)
    INSERT INTO public.gang_members (gang_id, user_id, role, membership_status)
    VALUES (v_app.gang_id, v_app.applicant_id, 'MEMBER', 'ACTIVE');

    -- Promote role in anonymous chat room
    UPDATE public.anonymous_room_members
    SET role = 'MEMBER'
    WHERE user_id = v_app.applicant_id AND room_id IN (
        SELECT id FROM public.anonymous_chat_rooms WHERE gang_id = v_app.gang_id
    );

    -- 7. Check if gang has now reached full capacity
    IF v_new_member_count >= v_gang.capacity THEN
        -- Arm the 24-hour vanish countdown upon full reveal
        v_expires_at := v_now + (v_gang.vanish_duration_seconds || ' seconds')::INTERVAL;
        
        UPDATE public.gangs
        SET member_count = v_new_member_count,
            status = 'REVEALED',
            revealed_at = v_now,
            expires_at = v_expires_at,
            updated_at = v_now
        WHERE id = v_app.gang_id;

        -- Auto-expire all remaining pending applications for this gang
        UPDATE public.gang_applications
        SET status = 'EXPIRED_FULL', reviewed_at = v_now
        WHERE gang_id = v_app.gang_id 
          AND status IN ('SUBMITTED', 'PENDING', 'AI_ASSESSED', 'SHORTLISTED', 'CHAT_ACTIVE', 'VOTING_PENDING');

        -- Release journey locks for those expired applicants
        DELETE FROM public.user_gang_journey_locks
        WHERE reference_id IN (
            SELECT id FROM public.gang_applications 
            WHERE gang_id = v_app.gang_id AND status = 'EXPIRED_FULL'
        );
    ELSE
        UPDATE public.gangs
        SET member_count = v_new_member_count,
            updated_at = v_now
        WHERE id = v_app.gang_id;
    END IF;

    RETURN jsonb_build_object(
        'success', true,
        'status', 'ACCEPTED',
        'gang_id', v_app.gang_id,
        'applicant_id', v_app.applicant_id,
        'member_count', v_new_member_count,
        'capacity', v_gang.capacity,
        'revealed', (v_new_member_count >= v_gang.capacity),
        'expires_at', v_expires_at
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 6. Cast Approval Vote RPC
CREATE OR REPLACE FUNCTION public.fn_cast_approval_vote(
    p_application_id UUID,
    p_voter_id UUID,
    p_decision TEXT
)
RETURNS JSONB AS $$
DECLARE
    v_app RECORD;
    v_voter_type TEXT;
BEGIN
    IF auth.uid() IS NOT NULL AND auth.uid() <> p_voter_id THEN
        RAISE EXCEPTION 'Unauthorized: Voter ID must match authenticated user.';
    END IF;

    IF p_decision NOT IN ('APPROVE', 'REJECT') THEN
        RAISE EXCEPTION 'Decision must be either APPROVE or REJECT.';
    END IF;

    SELECT * INTO v_app FROM public.gang_applications WHERE id = p_application_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Application not found.';
    END IF;

    -- Determine voter type and verify eligibility
    IF v_app.applicant_id = p_voter_id THEN
        v_voter_type := 'APPLICANT';
    ELSIF EXISTS (
        SELECT 1 FROM public.gang_members 
        WHERE gang_id = v_app.gang_id AND user_id = p_voter_id AND role = 'CREATOR' AND membership_status = 'ACTIVE'
    ) THEN
        v_voter_type := 'CREATOR';
    ELSIF EXISTS (
        SELECT 1 FROM public.gang_members 
        WHERE gang_id = v_app.gang_id AND user_id = p_voter_id AND membership_status = 'ACTIVE'
    ) THEN
        v_voter_type := 'GANG_MEMBER';
    ELSE
        RAISE EXCEPTION 'User is not eligible to vote on this application.';
    END IF;

    -- Insert or update approval vote
    INSERT INTO public.approval_records (
        gang_id, application_id, voter_id, voter_type, decision
    )
    VALUES (
        v_app.gang_id, p_application_id, p_voter_id, v_voter_type, p_decision
    )
    ON CONFLICT (application_id, voter_id) DO UPDATE
    SET decision = EXCLUDED.decision, created_at = now();

    -- Attempt automatic finalization if this was an APPROVE vote
    IF p_decision = 'APPROVE' THEN
        RETURN public.fn_finalize_mutual_approval_atomic(p_application_id);
    END IF;

    RETURN jsonb_build_object('success', true, 'voted', p_decision);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 7. Application Withdrawal Procedure
CREATE OR REPLACE FUNCTION public.fn_withdraw_application(
    p_application_id UUID
)
RETURNS JSONB AS $$
DECLARE
    v_app RECORD;
BEGIN
    SELECT * INTO v_app FROM public.gang_applications WHERE id = p_application_id FOR UPDATE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Application not found.';
    END IF;

    -- Authorization check: only applicant can withdraw
    IF auth.uid() IS NOT NULL AND auth.uid() <> v_app.applicant_id THEN
        RAISE EXCEPTION 'Unauthorized: Only the applicant can withdraw this application.';
    END IF;

    IF v_app.status = 'ACCEPTED' THEN
        RAISE EXCEPTION 'Cannot withdraw: Application has already been accepted into gang membership.';
    END IF;

    -- Update status to WITHDRAWN (Trigger automatically deletes lock from user_gang_journey_locks)
    UPDATE public.gang_applications
    SET status = 'WITHDRAWN', reviewed_at = now()
    WHERE id = p_application_id;

    -- Remove applicant from anonymous room
    DELETE FROM public.anonymous_room_members
    WHERE user_id = v_app.applicant_id AND room_id IN (
        SELECT id FROM public.anonymous_chat_rooms WHERE gang_id = v_app.gang_id
    );

    RETURN jsonb_build_object('success', true, 'status', 'WITHDRAWN');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 8. Creator Departure & Admin Transfer Procedure
CREATE OR REPLACE FUNCTION public.fn_handle_creator_departure(
    p_gang_id UUID, 
    p_creator_id UUID
)
RETURNS VOID AS $$
DECLARE
    v_new_admin_id UUID;
BEGIN
    -- Authorization check
    IF auth.uid() IS NOT NULL AND auth.uid() <> p_creator_id THEN
        RAISE EXCEPTION 'Unauthorized: Only the creator can execute creator departure.';
    END IF;

    -- Find oldest active member to transfer admin authority
    SELECT user_id INTO v_new_admin_id
    FROM public.gang_members
    WHERE gang_id = p_gang_id 
      AND user_id <> p_creator_id 
      AND membership_status = 'ACTIVE'
    ORDER BY joined_at ASC
    LIMIT 1;

    IF v_new_admin_id IS NOT NULL THEN
        -- Promote successor
        UPDATE public.gang_members SET role = 'CREATOR' WHERE gang_id = p_gang_id AND user_id = v_new_admin_id;
        UPDATE public.gangs SET creator_id = v_new_admin_id, updated_at = now() WHERE id = p_gang_id;
    ELSE
        -- No remaining members: mark gang closed
        UPDATE public.gangs SET status = 'CLOSED', updated_at = now() WHERE id = p_gang_id;
    END IF;

    -- Mark departing creator as LEFT
    UPDATE public.gang_members 
    SET membership_status = 'LEFT', left_at = now() 
    WHERE gang_id = p_gang_id AND user_id = p_creator_id;

    -- Release creator's journey lock
    DELETE FROM public.user_gang_journey_locks 
    WHERE user_id = p_creator_id AND reference_id = p_gang_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;
