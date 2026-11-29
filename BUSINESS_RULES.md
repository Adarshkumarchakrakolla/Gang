# GANG — Critical Business Rules Specification (Finalized Architecture)

This document specifies the finalized, production-grade business rules governing GANG — Find Your Circle.
Every rule is enforced strictly at the database/backend layer via PostgreSQL constraints, row-locking transactions, triggers, and Row Level Security (RLS) policies.

---

### RULE 1 — ONE GANG AT A TIME (CREATORS & APPLICANTS)
- **Definition**: A user can actively participate in only ONE gang journey at any time.
  - If a user has an active membership (as Creator or Member) in any gang, they CANNOT create another gang, apply to another gang, or join another gang.
  - If a user has a pending or active application to any gang, they CANNOT create a gang or apply to any other gang.
- **Backend Enforcement**:
  - `gang_members` partial unique index:
    ```sql
    CREATE UNIQUE INDEX idx_user_single_active_membership 
    ON public.gang_members (user_id) 
    WHERE membership_status = 'ACTIVE';
    ```
  - Cross-entity trigger `trg_check_user_gang_eligibility` blocks any gang creation or application submission if an active membership or pending application exists for `auth.uid()`.

---

### RULE 2 — PENDING APPLICATION RESTRICTION
- **Definition**: Once an applicant submits a Vibe Check questionnaire, their account is locked to that gang until the application reaches a terminal state (`REJECTED`, `WITHDRAWN`, `EXPIRED`, `CANCELLED`).
- **Backend Enforcement**:
  - `gang_applications` partial unique index:
    ```sql
    CREATE UNIQUE INDEX idx_user_single_pending_application 
    ON public.gang_applications (applicant_id) 
    WHERE status IN ('SUBMITTED', 'AI_ASSESSED', 'SHORTLISTED', 'CHAT_ACTIVE', 'VOTING_PENDING');
    ```
  - Insertion attempt while an application is non-terminal raises `409 Conflict`.

---

### RULE 3 — ACCEPTED APPLICATION & SHARED ANONYMOUS ROOM PROGRESSION
- **Definition**: Once shortlisted by the creator, the candidate enters **ONE single shared anonymous room** with the entire gang (creator, existing members, and shortlisted candidates). All participants see the exact same conversation stream.
- **Backend Enforcement**:
  - `anonymous_chat_rooms` is unique per gang (`UNIQUE(gang_id)`).
  - Application moves to `CHAT_ACTIVE`.
  - The applicant is added to `anonymous_room_members`.
  - The single pending application lock remains active.

---

### RULE 4 — REJECTED OR WITHDRAWN APPLICATION UNLOCK
- **Definition**: If an application is rejected by the creator, or withdrawn by the applicant, the applicant is instantly unlocked to discover and apply to other gangs or create their own gang.
- **Backend Enforcement**:
  - Terminal statuses: `REJECTED`, `WITHDRAWN`, `EXPIRED`, `CANCELLED`.
  - Because these are excluded from `idx_user_single_pending_application`, the lock is immediately and automatically released.

---

### RULE 5 — CREATOR MEMBERSHIP INCLUDED IN CAPACITY & RESTRICTIONS
- **Definition**: The creator is counted as Member #1 from the instant the gang is created.
- **Backend Enforcement**:
  - `fn_create_gang_atomic()` executes in a transaction:
    1. Creates gang record with `member_count = 1`.
    2. Inserts creator into `gang_members` with `role = 'CREATOR'` and `membership_status = 'ACTIVE'`.
    3. Triggers Rule 1 lock on the creator immediately.
    4. Available spots for applicants = `capacity - member_count` (e.g. 8 - 1 = 7 spots).

---

### RULE 6 — GANG CAPACITY HARD CEILING (8 TO 10 MEMBERS)
- **Definition**: Gang capacity is configurable strictly between 8 and 10 members, defaulting to 8. Capacity cannot be less than 8 or greater than 10 under any circumstance.
- **Backend Enforcement**:
  - Check constraints:
    ```sql
    ALTER TABLE public.gangs 
    ADD CONSTRAINT chk_gang_capacity CHECK (capacity BETWEEN 8 AND 10),
    ADD CONSTRAINT chk_member_count CHECK (member_count <= capacity);
    ```
  - Capacity check with row locking:
    ```sql
    SELECT capacity, member_count FROM public.gangs WHERE id = p_gang_id FOR UPDATE;
    IF member_count >= capacity THEN
        RAISE EXCEPTION 'Gang is at maximum capacity (8-10 members).';
    END IF;
    ```

---

### RULE 7 — SYSTEM-GENERATED IMMUTABLE VIBE ID
- **Definition**: Each user receives a unique, non-guessable, system-generated VIBE ID (e.g., `GANG#4827`) upon account creation. Users can NEVER edit or change their VIBE ID.
- **Backend Enforcement**:
  - Generated exclusively via PostgreSQL trigger on signup.
  - Trigger `trg_protect_vibe_id` raises an exception on any update attempt.
  - Omitted from user-modifiable profile views.

---

### RULE 8 — MANDATORY STRICT UNIVERSITY DOMAIN VALIDATION (`@rguktn.ac.in`)
- **Definition**: Access is strictly restricted to students possessing verified email addresses ending in `@rguktn.ac.in`. No other email addresses (`@rgukt.ac.in`, `@gmail.com`, etc.) are permitted.
- **Backend Enforcement**:
  - Database check constraint on `profiles`:
    ```sql
    CONSTRAINT chk_rguktn_email CHECK (university_email ~* '^[A-Za-z0-9._%+-]+@rguktn\.ac\.in$')
    ```
  - Supabase Auth trigger `fn_validate_signup_email` aborts registration if email does not match `@rguktn.ac.in`.
  - Frontend Zod validation enforces `@rguktn.ac.in` pattern before request dispatch.

---

### RULE 9 — CONFIGURABLE MUTUAL APPROVAL (70% GANG + EXPLICIT APPLICANT)
- **Definition**: Identity reveal is locked behind a two-sided mutual approval condition:
  1. The applicant must explicitly select and submit `APPROVE` (`Yes, Join`).
  2. At least **70% of participating eligible gang members** must cast an `APPROVE` vote.
- **Backend Enforcement**:
  - `approval_records` enforces single vote per member: `UNIQUE (application_id, voter_id)`.
  - Procedure `fn_finalize_mutual_approval_atomic()` tallies votes:
    ```sql
    IF (v_gang_approvals::FLOAT / NULLIF(v_eligible_voters, 0)) * 100 >= 70 AND v_applicant_approved THEN
        -- Mutual approval satisfied: activate membership and start 24h vanish countdown
    END IF;
    ```

---

### RULE 10 — CONFIGURABLE 24-HOUR EXPIRY AFTER IDENTITY REVEAL
- **Definition**: The temporary gang lifecycle expires **24 hours after identity reveal** (satisfaction of mutual approval).
  - The expiry window is backend-configurable via `gangs.vanish_duration_seconds` (default: 86,400s = 24h).
  - The `04:59` mockup display is a visual design reference and test-timer component.
  - `expires_at` is dynamically calculated and set upon mutual approval: `now() + (vanish_duration_seconds || ' seconds')::INTERVAL`.
  - When expired: Gang vanishes from active discovery, chat becomes `READ_ONLY`, and memberships transition to `EXPIRED`, releasing users.

---

### RULE 11 — RESOLUTION OF THE SIX CRITICAL ARCHITECTURAL ISSUES

#### Issue 1: Backend Email Domain Enforcement
- **Fix**: Direct regex check constraint on `profiles.university_email` plus Auth pre-signup trigger rejecting any non-`@rguktn.ac.in` domain at the database level.

#### Issue 2: Post-Reveal Expiry Timing & Atomic State Machine
- **Fix**: The 24-hour countdown does NOT start during discovery or screening. It is explicitly armed upon successful mutual approval inside `fn_finalize_mutual_approval_atomic()`, setting `gangs.expires_at = now() + (gangs.vanish_duration_seconds || ' seconds')::interval` and updating `status = 'REVEALED'`.

#### Issue 3: Concurrent Final-Slot Application Handling
- **Fix**: When a gang hits maximum capacity (e.g. 8/8) via `fn_finalize_mutual_approval_atomic()`, any remaining in-flight applications for that gang are automatically and atomically transitioned to `EXPIRED_FULL` inside the same transaction, notifying applicants and immediately freeing them from Rule 2.

#### Issue 4: Creator Account Deletion & Abandonment Protection
- **Fix**: If a creator initiates account deletion while their gang is `ACTIVE` or `REVEALED`:
  - If other active members exist, admin role is automatically promoted to the longest-tenured member via `fn_handle_creator_departure()`.
  - If no other members exist, the gang is atomically marked `CLOSED`.
  - Cascading deletes are prevented; audit integrity is maintained.

#### Issue 5: AI Engine Decoupling, Sanitization & Manual Fallback
- **Fix**: AI compatibility scoring (0–100) is decoupled from the synchronous application submission transaction.
  - Applicant answers are sanitized to prevent prompt injection.
  - If the AI engine is unreachable or encounters errors, the application remains in `SUBMITTED` state, and the creator is provided full manual answer review without blocking the application.
  - AI scores are strictly advisory; they NEVER trigger automatic rejection.

#### Issue 6: Granular Per-Field Contact Sharing Consent
- **Fix**: `contact_sharing_consents` enforces independent boolean columns for `share_name`, `share_phone` (WhatsApp), and `share_instagram`. Contact info is visible ONLY to fellow gang members where BOTH parties have opted in after mutual approval.
