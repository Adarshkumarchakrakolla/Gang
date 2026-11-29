# GANG — Screen Implementation Tracker & Button Action Matrix (Finalized)

This document tracks all 42 supplied reference designs and defines the exact navigation destination or backend action for every single interactive element.
Every email reference has been updated to strictly enforce `@rguktn.ac.in`.

---

## 1. Screen Inventory (All 42 Reference Mockups Mapped)

| # | Reference Image | Screen Name | Module | Role | Status | Description & Key UI Elements |
|---|---|---|---|---|---|---|
| 1 | `file_00000000b3f08211a38991d0b44bbd5a.webp` | Splash / App Loading | A. Auth / System | All | **Implemented & Verified** | Retro pixel sunset, palm tree logo, 4 friends on beach, pixel progress bar with "LOADING..." |
| 2 | `file_0000000015cc8211a6ed4e2a2f2f3445.webp` | Onboarding Carousel 1: Expand Circle | A. Onboarding | Guest | **Implemented & Verified** | Pixel friend group, "EXPAND YOUR CIRCLE", 3-dot pagination (dot 1 active), "NEXT →", "SKIP" |
| 3 | `file_0000000071188211908f5e36ed89b350.webp` | Onboarding Carousel 2: Gang Check First | A. Onboarding | Guest | **Implemented & Verified** | Pixel chat bubbles, "GANG CHECK FIRST", anonymous chat preview, dot 2 active, "NEXT →" |
| 4 | `file_00000000e9e88211a6db191ac6e2ff1f.webp` | Onboarding Carousel 3: Mutual Approval | A. Onboarding | Guest | **Implemented & Verified** | Pixel handshake with checkmarks, "MUTUAL APPROVAL", dot 3 active, yellow CTA "GET STARTED →" |
| 5 | `file_0000000022088211a8726b846bb66234.webp` | University Verification | A. Auth | Guest | **Implemented & Verified** | Campus email input (`yourname@rguktn.ac.in`), "VERIFY EMAIL →", campus building illustration |
| 6 | `file_00000000b4a48211a6970487bfd76ae7.webp` | Verify Your Email (OTP) | A. Auth | Guest | **Implemented & Verified** | Pixel envelope, 6 separate digit input boxes, "Resend Code in 48s", sent to `@rguktn.ac.in`, "VERIFY →" |
| 7 | `file_00000000c4e8821199da17fe22e8ac41.webp` | Complete Your Profile | A. Auth / B. Profile | New User | **Implemented & Verified** | 3-step progress, avatar upload, auto-assigned VIBE ID (`GANG#4827`), display name, bio, interests, "CREATE ACCOUNT →" |
| 8 | `file_000000004f5882119c4f101ab3ee25b2.webp` | Main Dashboard / Home | C. Discovery | Student | **Implemented & Verified** | Greeting, VIBE ID badge, notification bell, action grid, recommended match cards (% Match rings), category filters, bottom nav |
| 9 | `file_000000005bc08211b4a90c89367b1cbb.webp` | Discover Gangs | C. Discovery | Student | **Implemented & Verified** | Search bar with placeholder, interest filter pills, gang cards showing spots (6/8), verified badge, interest tags, match %, "Request →" CTA |
| 10 | `file_000000005f7482118f806ee7db6b01d6.webp` | Gang Details | C. Discovery | Student | **Implemented & Verified** | Header banner illustration, stats row (Members, RGUKT Nuzvid Verified, Age Range 19-22, Private By Approval), About Gang text, 8 member avatar slots with (+) spots left, shared interests, "Request to Join →" |
| 11 | `file_00000000fab48211a2b9f353046eb7af.webp` | Vibe Check Answering Form | D. Vibe Check | Applicant | **Implemented & Verified** | Gang summary header, 10 Questions breakdown (4 MCQs, 3 Short, 3 Long), questions with char counter (0/50, 0/200), pagination dots, "Submit Vibe Check →" |
| 12 | `file_0000000092888211bcda9d93343df3a9.webp` | Vibe Check Questionnaire (List View) | D. Vibe Check | Applicant | **Implemented & Verified** | 10-question progress (1/10), active MCQ question card with radio choices, previous/next buttons, full accordion list Q1-Q10 with type pills |
| 13 | `file_0000000088488211ba4eb2d2716615fb.webp` | Vibe Check Submitted (Reviewing) | D. Vibe Check / E. Applications | Applicant | **Implemented & Verified** | Pixel clipboard confirmation, step workflow bar (Vibe Check Submitted → Gang Review → Anonymous Vibe Check → Mutual Approval), "Review in Progress...", push alert toggle |
| 14 | `file_00000000c9048211ac4b50576a8a9d50.webp` | Vibe Check Submitted (Rule 2 Active) | D. Vibe Check / E. Applications | Applicant | **Implemented & Verified** | Blue alert banner: "You already have an active application. You can't explore or apply to other gangs until this request is decided", status bar, "View Application Status →" |
| 15 | `file_00000000e1388211aef16332208bbd14.webp` | Vibe Check Submitted (Success Variant) | D. Vibe Check / E. Applications | Applicant | **Implemented & Verified** | Confirmed screen with 3-step timeline (Review & Match → Mutual Approval → Get Notified), "Note: You can be part of only one gang at a time", "Back to Discover" |
| 16 | `file_0000000058d08211a79280461025f556.webp` | My Applications (Empty State) | E. Applications | Applicant | **Implemented & Verified** | Tabs: Pending (0) & History (0), illustrated magnifying glass & checklist, "No Pending Applications!", action suggestions, "Discover Gangs" & "Create a Gang" buttons |
| 17 | `file_0000000034cc82119a3e86c3fe146899.webp` | Create Your Own Gang | F. Gang Creation | Creator | **Implemented & Verified** | Hero banner, creator capabilities checklist, Gang Name *, Description * (0/120), Select Interests (up to 5), "One User = One Gang" rule banner, "Create Gang →" |
| 18 | `file_0000000087c082118c76d5781b7247ba.webp` | Set Gang Preferences | F. Gang Creation | Creator | **Implemented & Verified** | Gang size selector (8-10 Members, default 8), Vibe Check structure preview (4 MCQs, 3 Short, 3 Long), Rules & Limits explanation, "Create Gang →" |
| 19 | `file_00000000e3b4821199eab4ee8053bfab.webp` | Vibe Check Questionnaire Editor | F. Gang Creation | Creator | **Implemented & Verified** | Distribution summary banner (4 MCQs, 3 Short, 3 Long), tabs (Questionnaire / Preview), list of 10 configurable questions with "Edit" actions, "Preview Questionnaire", "Save & Continue →" |
| 20 | `file_000000009864821192894d645f36d943.webp` | Gang Created Successfully | F. Gang Creation | Creator | **Implemented & Verified** | Megaphone illustration, "You are Admin" badge, Vibe Check Configured summary, What Happens Next timeline, stats row (8-10 Members, Reveal on Approval), "View Applications →", "Edit Gang / Questions" |
| 21 | `file_00000000aad482118ef0eb58a1b54289.webp` | Applications Received (Empty State) | E. Applications | Creator | **Implemented & Verified** | Tabs: Received (0) & Shortlisted (0), empty clipboard illustration, "No Applications Yet!", tips to attract applicants, "Share Gang Link", "Edit Gang Details" |
| 22 | `file_00000000c36c8211bf1673c61e9ca6d3.webp` | Gang Applications Dashboard | E. Applications | Creator | **Implemented & Verified** | Stats summary (12 Applications, 5 Pending, 4 Shortlisted, 3 Rejected), tabs, applicant cards with pixel avatar, anonymous alias (#A07), tags, quote snippet, Vibe Match ring %, "Filter / Sort", "Shortlist Candidates" |
| 23 | `file_0000000000788211a2c355674888bda7.webp` | Gang Review (Pending Applications) | E. Applications | Creator | **Implemented & Verified** | Gang banner, 2 spots left badge, tabs (Pending 3, Reviewed 5, Members 6), applicant cards with campus (`RGUKT Nuzvid`), age, tags, AI Match score pill, chevron navigation |
| 24 | `file_00000000f6bc8211a61d80962fc25c2e.webp` | Applicant Details & AI Breakdown | E. Applications | Creator | **Implemented & Verified** | Candidate profile card, AI Compatibility Score (92%), tabs: "Vibe Check Answers" & "AI Score Breakdown", expandable accordions (MCQ, Short, Long), "Accept" (green check) & "Reject" (red cross) |
| 25 | `file_000000005c048211a8b89d296d4ca929.webp` | Shortlisted Members | E. Applications | Creator | **Implemented & Verified** | Workflow progress bar, Shortlisted Participants (4) list with "Start Chat", "Move to Mutual Approval →" |
| 26 | `file_000000001f18821191fc7bbbede248c4.webp` | Anonymous Vibe Check (Group Chat) | G. Anonymous Room | Shared | **Implemented & Verified** | Masked avatars, generated aliases (`User_A3`, `User_M7`), message bubbles with timestamps, input field with emoji & send icon, bottom progress bar (Chat → Mutual Approval → Join Gang) |
| 27 | `file_0000000088b08211b16a008dc707b5d4.webp` | Mutual Approval | H. Mutual Approval | Shared | **Implemented & Verified** | Split decision cards: Applicant Decision ([Yes, Join] / [No, Withdraw]) vs. Gang Decision (Votes: 5 Yes, 1 No, "Majority Approved", 70% threshold check), celebration banner, "Enter Gang →" |
| 28 | `file_00000000cb7c821192c6cb81a88a99ea.webp` | Welcome to Your Gang! | I. Identity Reveal | Member | **Implemented & Verified** | Celebration confetti, gang summary card, stats (8 Members, Active Group, Verified), What's Next guide, "Go to Gang →" |
| 29 | `file_0000000073e882119c12c11c22887cc7.webp` | Revealed Identities (8 Members Grid) | I. Identity Reveal | Member | **Implemented & Verified** | Temporary Gang vanishing timer, 8 member grid with real photos, real names, academic branch & year, creator crown badge, "Exchange Contacts →" |
| 30 | `file_00000000420c82119f82b006ace1e7c7.webp` | Meet Your Gang in Real! | J. Meetup & Consent | Member | **Implemented & Verified** | Countdown timer (24h vanish duration backend-configured), action guide, "Meet Your Gang →" |
| 31 | `file_00000000663c8211a95c73990fd239f0.webp` | Plan Your Meet-up! | J. Meetup & Consent | Member | **Implemented & Verified** | Countdown timer, action tiles (Share Contacts via WhatsApp, Plan Meet-up, Choose Spot), editable Meet-up Plan card (Time & Location: `RGUKT Cafeteria`), "Back to Dashboard →" |
| 32 | `file_000000000cd88211a4c92a48622f35c4.webp` | Gang Expired / Vanished | K. Lifecycle | Member | **Implemented & Verified** | Pixel hourglass, "This Gang Has Vanished!", "One User = One Gang" rule banner, "But the Vibe Continues!", next steps explanation |
| 33 | `file_000000009e588211b0d9fee96e55ebec.webp` | My Profile | B. Profile | User | **Implemented & Verified** | Profile photo with edit pencil, tag `@A01`, "Identity Hidden (i)" pill, bio quote card, interest chips with (+), stats (8 Gangs, 12 Matches, 95% Match), "Edit Profile" button, gear icon |
| 34 | `file_000000004c3882119fb4f59e0b6c5f7d.webp` | Edit Profile | B. Profile | User | **Implemented & Verified** | Profile photo with camera overlay, About Me textarea (63/120 chars), interest tags with delete (x), "+ Add Interest" dashed button, "Save Changes" |
| 35 | `file_00000000f2208211a35ef48f5c24279d.webp` | Settings Screen | Settings | User | **Implemented & Verified** | Wooden signpost illustration, menu list: Notifications, Appearance, Privacy & Security, Language, "Log Out" button |
| 36 | `file_000000000cd88211b9507a38cd466f20.webp` | Privacy & Security | Settings | User | **Implemented & Verified** | Pixel shield lock illustration, Change Password, Two-Step Verification toggle, Account Visibility, Download My Data, Delete Account (red action) |
| 37 | `file_0000000055b0821191110b748b81e2b7.webp` | Change Password | Settings | User | **Implemented & Verified** | Current password, new password, confirm password, password strength rules info card, "Update Password" button |
| 38 | `file_00000000b5f48211b28a740cff90f1ca.webp` | About GANG | Settings | User | **Implemented & Verified** | Flag with "G" logo, What is GANG, Our Mission, How It Works step journey, Terms & Policies link |
| 39 | `file_00000000c50c8211b719240df2e0f91e.webp` | Help & Support | Settings | User | **Implemented & Verified** | Pixel headset illustration, search bar, FAQ, Raise a Query, Report a Problem, Send Feedback, support contact card |
| 40 | `file_00000000e2008211938b6f82a0b3f9cf.webp` | Notifications List | Notifications | User | **Implemented & Verified** | Filter tabs (All, Gang, Matches, Updates), notification cards with unread yellow dots, timestamps, bottom sunset friends illustration |
| 41 | `file_00000000721482118ea1a827a1289c17.webp` | Notifications (Empty State) | Notifications | User | **Implemented & Verified** | Pixel bell illustration, "No Notifications Yet!", notification types preview, "Refresh" button |
| 42 | `file_000000002b7c82118783e613828f4f5b.webp` | Loading States Component Suite | System States | All | **Implemented & Verified** | 6 reusable animated loading layouts: Finding Gangs, Submitting Vibe Check, Calculating Compatibility (72%), Loading Applications, Sending Message, Uploading Photo (80%) |

---

## 2. Exhaustive Button Action Matrix (All 42 Screens)

| Screen # | Reference Image | Button / Interactive Element | Type | Navigation Destination / Backend Action |
|---|---|---|---|---|
| **1** | `b3f0...` | Progress Bar Auto-Complete | Auto Nav | Navigates to `/onboarding/step1` or `/home` if session exists |
| **2** | `15cc...` | "NEXT →" | Nav | Advances carousel to `/onboarding/step2` |
| **2** | `15cc...` | "SKIP" | Nav | Navigates directly to `/auth/verify-email` |
| **3** | `7118...` | "NEXT →" | Nav | Advances carousel to `/onboarding/step3` |
| **3** | `7118...` | "SKIP" | Nav | Navigates directly to `/auth/verify-email` |
| **4** | `e9e8...` | "GET STARTED →" | Nav | Navigates to `/auth/verify-email` |
| **5** | `2208...` | Back Arrow (`←`) | Nav | Navigates back to Onboarding Carousel |
| **5** | `2208...` | Email Input | Input | Validates strict `@rguktn.ac.in` domain |
| **5** | `2208...` | "VERIFY EMAIL →" | Mutation | Calls `supabase.auth.signInWithOtp({ email })` for `@rguktn.ac.in` → Navigates to `/auth/verify-otp` |
| **6** | `b4a4...` | Back Arrow (`←`) | Nav | Returns to `/auth/verify-email` |
| **6** | `b4a4...` | 6 Digit OTP Inputs | Input | Auto-focuses next digit box |
| **6** | `b4a4...` | "Resend Code in 48s" | Action | Trigger timer reset & resends OTP email via Supabase Auth |
| **6** | `b4a4...` | "VERIFY →" | Mutation | Calls `supabase.auth.verifyOtp({ token, type: 'email' })` → Navigates to `/auth/complete-profile` |
| **7** | `c4e8...` | Back Arrow (`←`) | Nav | Returns to `/auth/verify-otp` |
| **7** | `c4e8...` | Avatar Camera Icon | Action | Opens Expo ImagePicker → Uploads to Supabase Storage `avatars` bucket |
| **7** | `c4e8...` | Display Name Input | Input | Sets `display_name` |
| **7** | `c4e8...` | Short Bio Input | Input | Enforces max 100 characters counter |
| **7** | `c4e8...` | Interest Tag Chips | Toggle | Toggles selected interests (minimum 3 required) |
| **7** | `c4e8...` | "CREATE ACCOUNT →" | Mutation | Upserts profile in `profiles` table (server generates immutable VIBE ID) → Navigates to `/home` |
| **8** | `4f58...` | Notification Bell (Header) | Nav | Navigates to `/notifications` |
| **8** | `4f58...` | "Discover Gangs" Action Card | Nav | Navigates to `/discover` |
| **8** | `4f58...` | "Create Gang" Action Card | Nav / Check | Checks active membership/application; if eligible navigates to `/gang/create` |
| **8** | `4f58...` | "Quick Join" Action Card | Action | Finds top AI-matched open gang → Navigates to `/gang/[id]` |
| **8** | `4f58...` | "Saved Gangs" Action Card | Nav | Opens saved gangs drawer / tab |
| **8** | `4f58...` | Tailored Gang Card (Horizontal) | Nav | Navigates to `/gang/[id]` |
| **8** | `4f58...` | Category Filter Pills | Filter | Filters "Interesting Gangs" feed by tag |
| **8** | `4f58...` | "See All →" Link | Nav | Navigates to `/discover` with selected filter |
| **8** | `4f58...` | Bottom Nav (Home, Discover, Chats, My Gangs, Profile) | Nav | Tab switching across main app sections |
| **9** | `5bc0...` | Search Gangs Input | Input | Debounced search filtering gang names & tags |
| **9** | `5bc0...` | Interest Filter Pills | Filter | Toggles active interest tags |
| **9** | `5bc0...` | Gang Card "Request →" Button | Nav / Check | Opens `/gang/[id]` or directly opens Vibe Check modal |
| **10** | `5f74...` | Back Arrow (`←`) | Nav | Returns to `/discover` |
| **10** | `5f74...` | Overflow Menu (`•••`) | Action | Opens modal: Share Gang, Report Gang |
| **10** | `5f74...` | "Request to Join →" Button | Nav / Check | Checks Rule 1 & Rule 2; if clear navigates to `/vibe-check/[gangId]` |
| **11** | `fab4...` | Back Arrow (`←`) | Nav | Confirms exit without saving draft → Returns to `/gang/[id]` |
| **11** | `fab4...` | Question Options & Inputs | Input | Validates MCQ selection, Short Answer length, Long Answer length |
| **11** | `fab4...` | "Submit Vibe Check →" Button | Mutation | Calls `fn_submit_vibe_check()` (atomic lock Rule 2) → Navigates to `/vibe-check/submitted` |
| **12** | `9288...` | Accordion Question Items | Toggle | Expands/collapses specific question for editing |
| **12** | `9288...` | "Previous" / "Next Question →" | Nav | Steps through question list |
| **13** | `8848...` | Back Arrow (`←`) | Nav | Navigates back to `/home` |
| **13** | `8848...` | "Notify Me" Switch | Toggle | Updates notification preference for application updates |
| **13** | `8848...` | "Explore More Gangs →" | Nav | Navigates to `/discover` (shows active application banner) |
| **14** | `c904...` | "View Application Status →" | Nav | Navigates to `/applications/status` |
| **14** | `c904...` | "Back to Home" Button | Nav | Returns to `/home` |
| **15** | `e138...` | "Back to Discover" Button | Nav | Returns to `/discover` |
| **16** | `58d0...` | Tabs (Pending / History) | Tab | Switches between pending and past application lists |
| **16** | `58d0...` | "Discover Gangs" Button | Nav | Navigates to `/discover` |
| **16** | `58d0...` | "Create a Gang" Button | Nav | Navigates to `/gang/create` |
| **17** | `34cc...` | Back Arrow (`←`) | Nav | Returns to `/home` |
| **17** | `34cc...` | Gang Name & Description Inputs | Input | Validates name length & 120 character bio |
| **17** | `34cc...` | Interest Tag Chips | Toggle | Multi-select up to 5 interests |
| **17** | `34cc...` | "Create Gang →" Button | Nav / State | Saves draft details → Navigates to `/gang/create/preferences` |
| **18** | `87c0...` | Back Arrow (`←`) | Nav | Returns to `/gang/create` |
| **18** | `87c0...` | Gang Size Dropdown | Select | Selects capacity: 8, 9, or 10 Members (default 8) |
| **18** | `87c0...` | "Create Gang →" Button | Nav | Navigates to `/gang/create/questionnaire` |
| **19** | `e3b4...` | Back Arrow (`←`) | Nav | Returns to `/gang/create/preferences` |
| **19** | `e3b4...` | Tabs (Questionnaire / Preview) | Tab | Toggles between editor and applicant-facing preview |
| **19** | `e3b4...` | "Edit" Button on Questions | Action | Opens modal to edit question wording or MCQ options |
| **19** | `e3b4...` | "Preview Questionnaire" | Action | Switches to Preview tab |
| **19** | `e3b4...` | "Save & Continue →" | Mutation | Calls `fn_create_gang_atomic()` → Navigates to `/gang/create/success` |
| **20** | `9864...` | Back Arrow (`←`) | Nav | Navigates to `/home` |
| **20** | `9864...` | "View Applications →" | Nav | Navigates to `/gang/admin/applications` |
| **20** | `9864...` | "Edit Gang / Questions" | Nav | Navigates to `/gang/admin/settings` |
| **21** | `aad4...` | "Share Gang Link" Button | Action | Triggers native OS share sheet with gang invite URL |
| **21** | `aad4...` | "Edit Gang Details" Button | Nav | Navigates to `/gang/admin/settings` |
| **22** | `c36c...` | Tabs (Applications, Shortlisted, Rejected) | Tab | Filters candidates by review status |
| **22** | `c36c...` | Candidate Card | Nav | Navigates to `/gang/admin/candidate/[id]` |
| **22** | `c36c...` | "Filter / Sort" Button | Action | Opens bottom sheet for sorting by AI Match %, date |
| **22** | `c36c...` | "Shortlist Candidates" | Nav | Navigates to `/gang/admin/shortlisted` |
| **23** | `0078...` | Tabs (Pending, Reviewed, Members) | Tab | Toggles application lifecycle buckets |
| **23** | `0078...` | Applicant Card Chevron (`>`) | Nav | Navigates to `/gang/admin/candidate/[id]` |
| **24** | `f6bc...` | Tabs (Vibe Check Answers / AI Score Breakdown) | Tab | Toggles between raw applicant answers and explainable scoring |
| **24** | `f6bc...` | Expandable Accordions (MCQ, Short, Long) | Toggle | Reveals individual questions and applicant answers |
| **24** | `f6bc...` | "✓ Accept" Button | Mutation | Updates application to `SHORTLISTED` → Navigates to `/gang/admin/shortlisted` |
| **24** | `f6bc...` | "✗ Reject" Button | Mutation | Updates application to `REJECTED` (releases Rule 2 lock) |
| **25** | `5c04...` | Candidate Card "Start Chat" Button | Action | Focuses applicant within the shared anonymous room |
| **25** | `5c04...` | "Move to Mutual Approval →" | Mutation | Advances gang from `CHAT_ACTIVE` to `VOTING_PENDING` → Navigates to `/gang/mutual-approval` |
| **26** | `1f18...` | Back Arrow (`←`) | Nav | Returns to `/home` or gang dashboard |
| **26** | `1f18...` | Emoji Icon | Action | Opens emoji picker palette |
| **26** | `1f18...` | Message Input Field | Input | Typing input with anti-harassment/contact filter |
| **26** | `1f18...` | Send Button (Paper Airplane) | Mutation | Inserts message into `chat_messages` via Supabase Realtime |
| **27** | `88b0...` | "Yes, Join" Button (Applicant) | Mutation | Inserts `decision = 'APPROVE'` in `approval_records` |
| **27** | `88b0...` | "No, Withdraw" Button (Applicant) | Mutation | Withdraws application and exits gang |
| **27** | `88b0...` | "Enter Gang →" Button | Nav / Check | Evaluates mutual threshold (70% + applicant) via `fn_finalize_mutual_approval_atomic()` → Navigates to `/gang/welcome` |
| **28** | `cb7c...` | "Go to Gang →" Button | Nav | Navigates to `/gang/revealed` |
| **29** | `73e8...` | Back Arrow (`←`) | Nav | Returns to `/home` |
| **29** | `73e8...` | Member Card | Action | Opens member verified info modal |
| **29** | `73e8...` | "Exchange Contacts →" Button | Nav | Navigates to `/gang/meetup` |
| **30** | `420c...` | Large Countdown Timer Box | Display | Live countdown timer bound to `gangs.expires_at` (24h vanish window) |
| **30** | `420c...` | "Meet Your Gang →" Button | Nav | Navigates to `/gang/meetup` |
| **31** | `663c...` | "Share Contacts" Action Tile | Action | Opens contact sharing consent modal (WhatsApp / Instagram opt-in) |
| **31** | `663c...` | "Plan Meet-up" Action Tile | Action | Opens date/time scheduling modal |
| **31** | `663c...` | "Choose a Meet-up Spot" Tile | Action | Opens campus location picker (`RGUKT Cafeteria`) |
| **31** | `663c...` | Edit Pencil on Meet-up Plan | Action | Edits location and time |
| **31** | `663c...` | "Back to Dashboard →" Button | Nav | Returns to `/home` |
| **32** | `0cd8...` | Hourglass Graphic | Display | Indicates gang has expired |
| **32** | `0cd8...` | Next Steps Action Link | Nav | Returns to `/home` with user membership unlocked |
| **33** | `9e58...` | Settings Gear Icon | Nav | Navigates to `/settings` |
| **33** | `9e58...` | Avatar Edit Pencil | Nav | Navigates to `/profile/edit` |
| **33** | `9e58...` | "Identity Hidden (i)" Pill | Action | Opens modal explaining anonymity rules and privacy |
| **33** | `9e58...` | "(+) Add" Interest Tag | Nav | Navigates to `/profile/edit` |
| **33** | `9e58...` | "Edit Profile" Button | Nav | Navigates to `/profile/edit` |
| **34** | `4c38...` | Camera Overlay Icon | Action | Launches photo picker for profile picture update |
| **34** | `4c38...` | About Me Textarea | Input | Updates bio text (max 120 chars) |
| **34** | `4c38...` | Interest Tag Delete (`x`) | Action | Removes selected interest |
| **34** | `4c38...` | "+ Add Interest" Dashed Button | Action | Opens interest selector chip picker |
| **34** | `4c38...` | "Save Changes" Button | Mutation | Updates `profiles` table → Returns to `/profile` |
| **35** | `f220...` | Menu List Items (Notifications, Appearance, Privacy, Language) | Nav | Navigates to respective settings sub-screens |
| **35** | `f220...` | "Log Out" Button | Mutation | Calls `supabase.auth.signOut()` → Navigates to `/auth/verify-email` |
| **36** | `0cd8...` | "Change Password" Row | Nav | Navigates to `/settings/change-password` |
| **36** | `0cd8...` | "Two-Step Verification" Switch | Toggle | Updates `two_step_enabled` in profile |
| **36** | `0cd8...` | "Account Visibility" Row | Action | Opens visibility picker (Public, Campus Only, Private) |
| **36** | `0cd8...` | "Download My Data" Row | Action | Generates and exports JSON data package |
| **36** | `0cd8...` | "Delete Account" Row | Action | Opens re-auth confirmation dialog → Executes `fn_delete_account_atomic()` |
| **37** | `55b0...` | Password Eye Visibility Toggles | Toggle | Toggles secure entry on inputs |
| **37** | `55b0...` | "Update Password" Button | Mutation | Calls `supabase.auth.updateUser({ password })` |
| **38** | `b5f4...` | "Terms & Policies" Row | Nav | Opens in-app modal displaying community guidelines and privacy notice |
| **39** | `c50c...` | Search Help Input | Input | Filters FAQs and help articles |
| **39** | `c50c...` | Help Tiles (FAQs, Query, Problem, Feedback) | Nav / Action | Opens ticket form or FAQ list |
| **39** | `c50c...` | Support Email Banner (`support@gang.app`) | Action | Launches native mailto client |
| **40** | `e200...` | Filter Pills (All, Gang, Matches, Updates) | Filter | Filters notifications list by type |
| **40** | `e200...` | Notification Card | Nav | Routes to target entity (e.g. room, application, or gang details) |
| **41** | `7214...` | "Refresh" Button | Action | Refetches notification feed |
| **42** | `2b7c...` | 6 Reusable Loading Views | State | Displayed dynamically during async operations; cancels/retries on timeout |
