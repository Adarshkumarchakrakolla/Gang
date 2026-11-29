-- ====================================================================
-- GANG Database Migration 04: Client Schema Alignment & Realtime Configuration
-- RGUKT IIIT Nuzvid (@rguktn.ac.in)
-- ====================================================================

-- 1. Compatibility View for vibe_check_responses -> vibe_check_answers
-- Guarantees backward compatibility for any legacy client queries
CREATE OR REPLACE VIEW public.vibe_check_responses WITH (security_invoker = true) AS
SELECT 
    id,
    application_id,
    question_id,
    selected_option_id,
    text_answer,
    text_answer AS answer_text,
    created_at
FROM public.vibe_check_answers;

GRANT SELECT, INSERT ON public.vibe_check_responses TO authenticated;

-- 2. Client Helper Function: Get Current User Active Journey State
CREATE OR REPLACE FUNCTION public.fn_get_my_active_journey()
RETURNS JSONB AS $$
DECLARE
    v_user_id UUID := auth.uid();
    v_lock RECORD;
    v_gang RECORD;
    v_app RECORD;
BEGIN
    IF v_user_id IS NULL THEN
        RETURN jsonb_build_object('has_active_journey', false, 'reason', 'Not authenticated');
    END IF;

    SELECT * INTO v_lock FROM public.user_gang_journey_locks WHERE user_id = v_user_id;
    IF NOT FOUND THEN
        RETURN jsonb_build_object('has_active_journey', false);
    END IF;

    IF v_lock.lock_type IN ('ACTIVE_MEMBERSHIP', 'CREATOR_MEMBERSHIP') THEN
        SELECT id, name, status, member_count, capacity, expires_at, revealed_at
        INTO v_gang
        FROM public.gangs
        WHERE id = v_lock.reference_id;

        RETURN jsonb_build_object(
            'has_active_journey', true,
            'lock_type', v_lock.lock_type,
            'gang_id', v_lock.reference_id,
            'gang', row_to_json(v_gang)
        );
    ELSIF v_lock.lock_type = 'PENDING_APPLICATION' THEN
        SELECT ga.id, ga.gang_id, ga.status, ga.anonymous_alias, g.name AS gang_name
        INTO v_app
        FROM public.gang_applications ga
        JOIN public.gangs g ON g.id = ga.gang_id
        WHERE ga.id = v_lock.reference_id;

        RETURN jsonb_build_object(
            'has_active_journey', true,
            'lock_type', v_lock.lock_type,
            'application_id', v_lock.reference_id,
            'gang_id', v_app.gang_id,
            'application', row_to_json(v_app)
        );
    END IF;

    RETURN jsonb_build_object('has_active_journey', true, 'lock_type', v_lock.lock_type);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

GRANT EXECUTE ON FUNCTION public.fn_get_my_active_journey() TO authenticated;

-- 3. Grants Configuration for Authenticated & Anon Roles
GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT ON public.gangs TO anon;
GRANT SELECT ON public.vibe_check_templates TO anon;
GRANT SELECT ON public.vibe_check_questions TO anon;
GRANT SELECT ON public.vibe_check_options TO anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON 
    public.profiles, 
    public.gangs, 
    public.gang_members, 
    public.gang_applications, 
    public.vibe_check_answers, 
    public.chat_messages, 
    public.approval_records, 
    public.contact_sharing_consents, 
    public.meetup_plans 
TO authenticated;

GRANT SELECT ON 
    public.vibe_check_templates, 
    public.vibe_check_questions, 
    public.vibe_check_options,
    public.anonymous_chat_rooms, 
    public.anonymous_room_members, 
    public.user_gang_journey_locks
TO authenticated;

-- Strictly deny general client mutations on centralized journey locks (SECURITY DEFINER procedures only)
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.user_gang_journey_locks FROM authenticated, anon;

GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO authenticated;

-- 4. Enable Supabase Realtime for Interactive Features
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
        BEGIN
            ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_messages;
        EXCEPTION WHEN duplicate_object THEN NULL;
        END;

        BEGIN
            ALTER PUBLICATION supabase_realtime ADD TABLE public.gang_applications;
        EXCEPTION WHEN duplicate_object THEN NULL;
        END;

        BEGIN
            ALTER PUBLICATION supabase_realtime ADD TABLE public.gangs;
        EXCEPTION WHEN duplicate_object THEN NULL;
        END;

        BEGIN
            ALTER PUBLICATION supabase_realtime ADD TABLE public.approval_records;
        EXCEPTION WHEN duplicate_object THEN NULL;
        END;

        BEGIN
            ALTER PUBLICATION supabase_realtime ADD TABLE public.anonymous_room_members;
        EXCEPTION WHEN duplicate_object THEN NULL;
        END;
    END IF;
END $$;
