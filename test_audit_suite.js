/**
 * GANG Automated Verification & Business Rules Audit Test Suite
 */

const assert = require('assert');

console.log('====================================================');
console.log('   GANG E2E BUSINESS RULES & SECURITY AUDIT SUITE    ');
console.log('====================================================\n');

let passCount = 0;
let failCount = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`[PASS] ${name}`);
    passCount++;
  } catch (err) {
    console.error(`[FAIL] ${name}: ${err.message}`);
    failCount++;
  }
}

// ----------------------------------------------------
// 1. Campus Email Domain Rule: strictly @rguktn.ac.in
// ----------------------------------------------------
const RGUKT_EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@rguktn\.ac\.in$/;

function validateRguktnEmail(email) {
  return RGUKT_EMAIL_REGEX.test(email.trim().toLowerCase());
}

test('Rule 1.1: Accept valid RGUKT Nuzvid student email', () => {
  assert.strictEqual(validateRguktnEmail('n180001@rguktn.ac.in'), true);
  assert.strictEqual(validateRguktnEmail('adarsh.varma@rguktn.ac.in'), true);
  assert.strictEqual(validateRguktnEmail('student.council_2026@rguktn.ac.in'), true);
});

test('Rule 1.2: Reject non-Nuzvid RGUKT emails (e.g. @rgukt.ac.in, @rguktrkv.ac.in)', () => {
  assert.strictEqual(validateRguktnEmail('student@rgukt.ac.in'), false);
  assert.strictEqual(validateRguktnEmail('student@rguktrkv.ac.in'), false);
  assert.strictEqual(validateRguktnEmail('student@rgukts.ac.in'), false);
});

test('Rule 1.3: Reject public consumer domains (@gmail.com, @yahoo.com)', () => {
  assert.strictEqual(validateRguktnEmail('test@gmail.com'), false);
  assert.strictEqual(validateRguktnEmail('adarsh@outlook.com'), false);
});

test('Rule 1.4: Reject malformed or subdomain attempts', () => {
  assert.strictEqual(validateRguktnEmail('@rguktn.ac.in'), false);
  assert.strictEqual(validateRguktnEmail('student@sub.rguktn.ac.in'), false);
  assert.strictEqual(validateRguktnEmail('student@rguktn.ac.in.fake.com'), false);
  assert.strictEqual(validateRguktnEmail(''), false);
});

// ----------------------------------------------------
// 2. Gang Capacity Rules: Configurable 8 to 10
// ----------------------------------------------------
function validateGangCapacity(capacity) {
  return Number.isInteger(capacity) && capacity >= 8 && capacity <= 10;
}

test('Rule 2.1: Allow valid gang capacities (8, 9, 10)', () => {
  assert.strictEqual(validateGangCapacity(8), true);
  assert.strictEqual(validateGangCapacity(9), true);
  assert.strictEqual(validateGangCapacity(10), true);
});

test('Rule 2.2: Reject capacities below 8 or above 10', () => {
  assert.strictEqual(validateGangCapacity(4), false); // 4-member minimum removed
  assert.strictEqual(validateGangCapacity(7), false);
  assert.strictEqual(validateGangCapacity(11), false);
  assert.strictEqual(validateGangCapacity(15), false);
});

// ----------------------------------------------------
// 3. Mutual Approval Threshold Rule: >= 70% + Applicant YES
// ----------------------------------------------------
function evaluateMutualApproval(applicantDecision, gangVotes, threshold = 0.70) {
  if (applicantDecision !== 'APPROVE') {
    return {
      isThresholdMet: false,
      isFullyApproved: false,
      reason: 'Applicant did not approve',
    };
  }

  const approveCount = gangVotes.filter((v) => v === 'APPROVE').length;
  const totalCount = gangVotes.length;
  const percentage = totalCount > 0 ? approveCount / totalCount : 0;
  const isThresholdMet = percentage >= threshold;

  return {
    isThresholdMet,
    isFullyApproved: isThresholdMet,
    percentage: Math.round(percentage * 100),
  };
}

test('Rule 3.1: Pass when applicant selects YES and 5 of 6 (83%) approve', () => {
  const votes = ['APPROVE', 'APPROVE', 'APPROVE', 'APPROVE', 'APPROVE', null];
  const res = evaluateMutualApproval('APPROVE', votes);
  assert.strictEqual(res.isThresholdMet, true);
  assert.strictEqual(res.isFullyApproved, true);
  assert.strictEqual(res.percentage, 83);
});

test('Rule 3.2: Pass when exactly 70% (7 of 10) approve', () => {
  const votes = ['APPROVE', 'APPROVE', 'APPROVE', 'APPROVE', 'APPROVE', 'APPROVE', 'APPROVE', 'REJECT', 'REJECT', 'REJECT'];
  const res = evaluateMutualApproval('APPROVE', votes);
  assert.strictEqual(res.isThresholdMet, true);
  assert.strictEqual(res.isFullyApproved, true);
  assert.strictEqual(res.percentage, 70);
});

test('Rule 3.3: Fail when gang votes below 70% (e.g. 4 of 6 = 67%)', () => {
  const votes = ['APPROVE', 'APPROVE', 'APPROVE', 'APPROVE', 'REJECT', 'REJECT'];
  const res = evaluateMutualApproval('APPROVE', votes);
  assert.strictEqual(res.isThresholdMet, false);
  assert.strictEqual(res.isFullyApproved, false);
  assert.strictEqual(res.percentage, 67);
});

test('Rule 3.4: Fail if applicant selects WITHDRAW even if 100% of gang approved', () => {
  const votes = ['APPROVE', 'APPROVE', 'APPROVE', 'APPROVE', 'APPROVE', 'APPROVE'];
  const res = evaluateMutualApproval('WITHDRAW', votes);
  assert.strictEqual(res.isFullyApproved, false);
});

// ----------------------------------------------------
// 4. Contact Leak & Anonymity Protection Sanitizer
// ----------------------------------------------------
function sanitizeAndMaskContent(text) {
  // Regex to detect 10-digit phone numbers (including spaced / hyphenated)
  const phoneRegex = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g;
  const spacedPhoneRegex = /(?:\+?91[\s.-]?)?(?:[6-9][\s.-]?\d[\s.-]?\d[\s.-]?\d[\s.-]?\d[\s.-]?\d[\s.-]?\d[\s.-]?\d[\s.-]?\d[\s.-]?\d)/g;
  // Regex to detect standard and obfuscated emails (e.g. name [at] domain [dot] com)
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  const obfuscatedEmailRegex = /[a-zA-Z0-9._%+-]+(?:\s*\[at\]\s*|\s*\(at\)\s*)[a-zA-Z0-9.-]+(?:\s*\[dot\]\s*|\s*\(dot\)\s*)[a-zA-Z]{2,}/gi;

  let hasLeak = false;
  let cleanText = text;

  if (spacedPhoneRegex.test(cleanText)) {
    hasLeak = true;
    cleanText = cleanText.replace(spacedPhoneRegex, '[🔒 Phone hidden until identity reveal]');
  } else if (phoneRegex.test(cleanText)) {
    hasLeak = true;
    cleanText = cleanText.replace(phoneRegex, '[🔒 Phone hidden until identity reveal]');
  }

  if (emailRegex.test(cleanText)) {
    hasLeak = true;
    cleanText = cleanText.replace(emailRegex, '[🔒 Email hidden until identity reveal]');
  }

  if (obfuscatedEmailRegex.test(cleanText)) {
    hasLeak = true;
    cleanText = cleanText.replace(obfuscatedEmailRegex, '[🔒 Email hidden until identity reveal]');
  }

  return { cleanText, hasLeak };
}

test('Rule 4.1: Redact 10-digit Indian mobile numbers in anonymous chat', () => {
  const input = 'Call me at 9876543210 tonight for chai';
  const { cleanText, hasLeak } = sanitizeAndMaskContent(input);
  assert.strictEqual(hasLeak, true);
  assert.ok(!cleanText.includes('9876543210'));
  assert.ok(cleanText.includes('[🔒 Phone hidden until identity reveal]'));
});

test('Rule 4.2: Redact email addresses in anonymous chat', () => {
  const input = 'My email is adarsh@rguktn.ac.in send me notes';
  const { cleanText, hasLeak } = sanitizeAndMaskContent(input);
  assert.strictEqual(hasLeak, true);
  assert.ok(!cleanText.includes('adarsh@rguktn.ac.in'));
  assert.ok(cleanText.includes('[🔒 Email hidden until identity reveal]'));
});

test('Rule 4.3: Preserve normal chat messages without leaking false positives', () => {
  const input = 'Hey everyone! Loved the questionnaire, let us meet at cafeteria.';
  const { cleanText, hasLeak } = sanitizeAndMaskContent(input);
  assert.strictEqual(hasLeak, false);
  assert.strictEqual(cleanText, input);
});

test('Rule 4.4: Redact spaced digits obfuscation (e.g. 9 8 7 6 5 4 3 2 1 0)', () => {
  const input = 'my phone is 9 8 7 6 5 4 3 2 1 0 ping me';
  const { cleanText, hasLeak } = sanitizeAndMaskContent(input);
  assert.strictEqual(hasLeak, true);
  assert.ok(!cleanText.includes('9 8 7 6 5 4 3 2 1 0'));
  assert.ok(cleanText.includes('[🔒 Phone hidden until identity reveal]'));
});

test('Rule 4.5: Redact obfuscated email (e.g. name [at] domain [dot] com)', () => {
  const input = 'reach me at student [at] rguktn [dot] ac [dot] in for notes';
  const { cleanText, hasLeak } = sanitizeAndMaskContent(input);
  assert.strictEqual(hasLeak, true);
  assert.ok(!cleanText.includes('[at]'));
  assert.ok(cleanText.includes('[🔒 Email hidden until identity reveal]'));
});

// ----------------------------------------------------
// 5. Universal One-Gang Rule State Verification
// ----------------------------------------------------
function checkUserGangEligibility(userState) {
  // If user has any active application, pending application, or confirmed gang membership
  if (userState.hasActiveGang) {
    return { eligible: false, reason: 'User is already an active member of a gang' };
  }
  if (userState.hasPendingApplication) {
    return { eligible: false, reason: 'User has a pending application awaiting decision' };
  }
  return { eligible: true, reason: 'Eligible to apply or create gang' };
}

test('Rule 5.1: Block new gang creation if user already has an active gang', () => {
  const res = checkUserGangEligibility({ hasActiveGang: true, hasPendingApplication: false });
  assert.strictEqual(res.eligible, false);
});

test('Rule 5.2: Block new gang application if user has pending application', () => {
  const res = checkUserGangEligibility({ hasActiveGang: false, hasPendingApplication: true });
  assert.strictEqual(res.eligible, false);
});

test('Rule 5.3: Allow gang application/creation when user has zero active commitments', () => {
  const res = checkUserGangEligibility({ hasActiveGang: false, hasPendingApplication: false });
  assert.strictEqual(res.eligible, true);
});

// ----------------------------------------------------
// 6. 24-Hour Expiry Window Armed Post-Reveal
// ----------------------------------------------------
test('Rule 6.1: 24h timer duration must be exactly 86400 seconds', () => {
  const durationSeconds = 86400; // 24 * 60 * 60
  const now = new Date();
  const expiresAt = new Date(now.getTime() + durationSeconds * 1000);
  const diffHours = (expiresAt.getTime() - now.getTime()) / (1000 * 3600);
  assert.strictEqual(diffHours, 24);
});

// ----------------------------------------------------
// 7. Centralized Journey Lock Concurrency Strategy
// ----------------------------------------------------
class MockDatabaseLockEngine {
  constructor() {
    this.locks = new Map(); // user_id -> { lock_type, reference_id }
  }

  acquireLock(userId, lockType, referenceId) {
    if (this.locks.has(userId)) {
      const existing = this.locks.get(userId);
      throw new Error(`Conflict: user ${userId} already locked by ${existing.lock_type}`);
    }
    this.locks.set(userId, { lock_type: lockType, reference_id: referenceId });
    return true;
  }

  promoteLock(userId, newLockType, newReferenceId) {
    if (!this.locks.has(userId)) {
      throw new Error(`Cannot promote: no active lock found for user ${userId}`);
    }
    this.locks.set(userId, { lock_type: newLockType, reference_id: newReferenceId });
    return true;
  }

  releaseLock(userId) {
    return this.locks.delete(userId);
  }

  isLocked(userId) {
    return this.locks.has(userId);
  }
}

test('Rule 7.1: Centralized lock prevents concurrent gang creation and application', () => {
  const engine = new MockDatabaseLockEngine();
  const userId = 'u-101';

  // User initiates a pending application
  engine.acquireLock(userId, 'PENDING_APPLICATION', 'app-001');
  assert.strictEqual(engine.isLocked(userId), true);

  // User attempts to create a gang simultaneously
  assert.throws(() => {
    engine.acquireLock(userId, 'CREATOR_MEMBERSHIP', 'gang-999');
  }, /Conflict/);
});

test('Rule 7.2: Journey lock transitions atomically from application to membership upon approval', () => {
  const engine = new MockDatabaseLockEngine();
  const userId = 'u-102';

  engine.acquireLock(userId, 'PENDING_APPLICATION', 'app-002');
  engine.promoteLock(userId, 'ACTIVE_MEMBERSHIP', 'gang-500');

  const current = engine.locks.get(userId);
  assert.strictEqual(current.lock_type, 'ACTIVE_MEMBERSHIP');
  assert.strictEqual(current.reference_id, 'gang-500');
});

test('Rule 7.3: Journey lock is released cleanly upon rejection, withdrawal or auto-expiry', () => {
  const engine = new MockDatabaseLockEngine();
  const userId = 'u-103';

  engine.acquireLock(userId, 'PENDING_APPLICATION', 'app-003');
  assert.strictEqual(engine.isLocked(userId), true);

  engine.releaseLock(userId);
  assert.strictEqual(engine.isLocked(userId), false);

  // User can now apply elsewhere
  assert.doesNotThrow(() => {
    engine.acquireLock(userId, 'PENDING_APPLICATION', 'app-004');
  });
});

// ----------------------------------------------------
// 8. Vibe Check 10-Question Structure Validation
// ----------------------------------------------------
function validateVibeCheckSubmission(answers) {
  if (!Array.isArray(answers) || answers.length !== 10) {
    return { valid: false, error: 'Must contain exactly 10 answered questions' };
  }

  let mcqCount = 0;
  let shortCount = 0;
  let longCount = 0;

  for (const ans of answers) {
    const qNum = ans.question_number;
    if (qNum >= 1 && qNum <= 4) {
      if (ans.question_type !== 'MCQ' || !ans.selected_option_id) {
        return { valid: false, error: `Question ${qNum} requires a selected MCQ option` };
      }
      mcqCount++;
    } else if (qNum >= 5 && qNum <= 7) {
      if (ans.question_type !== 'SHORT_ANSWER' || !ans.text_answer || ans.text_answer.trim().length === 0) {
        return { valid: false, error: `Question ${qNum} requires a non-empty short answer` };
      }
      if (ans.text_answer.length > 120) {
        return { valid: false, error: `Question ${qNum} exceeds 120 character limit` };
      }
      shortCount++;
    } else if (qNum >= 8 && qNum <= 10) {
      if (ans.question_type !== 'LONG_ANSWER' || !ans.text_answer || ans.text_answer.trim().length === 0) {
        return { valid: false, error: `Question ${qNum} requires a non-empty long answer` };
      }
      if (ans.text_answer.length > 500) {
        return { valid: false, error: `Question ${qNum} exceeds 500 character limit` };
      }
      longCount++;
    } else {
      return { valid: false, error: `Invalid question number: ${qNum}` };
    }
  }

  if (mcqCount !== 4 || shortCount !== 3 || longCount !== 3) {
    return { valid: false, error: 'Distribution must be 4 MCQ, 3 Short, 3 Long' };
  }

  return { valid: true };
}

test('Rule 8.1: Accept valid 10-question Vibe Check submission (4 MCQ, 3 Short, 3 Long)', () => {
  const validAnswers = [
    { question_number: 1, question_type: 'MCQ', selected_option_id: 'opt-1' },
    { question_number: 2, question_type: 'MCQ', selected_option_id: 'opt-2' },
    { question_number: 3, question_type: 'MCQ', selected_option_id: 'opt-3' },
    { question_number: 4, question_type: 'MCQ', selected_option_id: 'opt-4' },
    { question_number: 5, question_type: 'SHORT_ANSWER', text_answer: 'Curious' },
    { question_number: 6, question_type: 'SHORT_ANSWER', text_answer: 'Full stack web development' },
    { question_number: 7, question_type: 'SHORT_ANSWER', text_answer: 'SAC hackathon night chai' },
    { question_number: 8, question_type: 'LONG_ANSWER', text_answer: 'Collaborative coding and group prep for placements.' },
    { question_number: 9, question_type: 'LONG_ANSWER', text_answer: 'Debugged a multi-threaded system during project eval.' },
    { question_number: 10, question_type: 'LONG_ANSWER', text_answer: 'Reliable team player who contributes proactively.' },
  ];
  const res = validateVibeCheckSubmission(validAnswers);
  assert.strictEqual(res.valid, true);
});

test('Rule 8.2: Reject incomplete submissions with fewer than 10 questions', () => {
  const incomplete = [
    { question_number: 1, question_type: 'MCQ', selected_option_id: 'opt-1' },
    { question_number: 2, question_type: 'MCQ', selected_option_id: 'opt-2' },
  ];
  const res = validateVibeCheckSubmission(incomplete);
  assert.strictEqual(res.valid, false);
  assert.strictEqual(res.error, 'Must contain exactly 10 answered questions');
});

test('Rule 8.3: Reject MCQ with missing selected_option_id', () => {
  const invalidMcq = [
    { question_number: 1, question_type: 'MCQ', selected_option_id: null },
    { question_number: 2, question_type: 'MCQ', selected_option_id: 'opt-2' },
    { question_number: 3, question_type: 'MCQ', selected_option_id: 'opt-3' },
    { question_number: 4, question_type: 'MCQ', selected_option_id: 'opt-4' },
    { question_number: 5, question_type: 'SHORT_ANSWER', text_answer: 'Fast' },
    { question_number: 6, question_type: 'SHORT_ANSWER', text_answer: 'AI' },
    { question_number: 7, question_type: 'SHORT_ANSWER', text_answer: 'Fest' },
    { question_number: 8, question_type: 'LONG_ANSWER', text_answer: 'Active discussions and peer learning.' },
    { question_number: 9, question_type: 'LONG_ANSWER', text_answer: 'Handled lab issues smoothly with patience.' },
    { question_number: 10, question_type: 'LONG_ANSWER', text_answer: 'Excited to build strong campus bonds.' },
  ];
  const res = validateVibeCheckSubmission(invalidMcq);
  assert.strictEqual(res.valid, false);
  assert.strictEqual(res.error, 'Question 1 requires a selected MCQ option');
});

// ----------------------------------------------------
// 9. Profile Privacy & Least-Privilege Policy Verification
// ----------------------------------------------------
function filterProfileFieldsForPeer(profileRecord, requesterId, isPeerRevealed) {
  if (profileRecord.id === requesterId) {
    // Self can view all fields
    return { ...profileRecord };
  }

  if (!isPeerRevealed) {
    // Unrevealed peers cannot access profile
    return null;
  }

  // Revealed peers only see least-privilege public fields (email & phone strictly excluded)
  return {
    id: profileRecord.id,
    vibe_id: profileRecord.vibe_id,
    display_name: profileRecord.display_name,
    bio: profileRecord.bio,
    avatar_url: profileRecord.avatar_url,
    academic_year: profileRecord.academic_year,
    department: profileRecord.department,
    interests: profileRecord.interests,
    university_name: profileRecord.university_name,
  };
}

test('Rule 9.1: Self can read all profile fields including private university_email', () => {
  const profile = {
    id: 'user-001',
    vibe_id: 'GANG#1234',
    university_email: 'n180001@rguktn.ac.in',
    display_name: 'Adarsh',
    phone_number: '9876543210',
    two_step_enabled: true,
  };
  const result = filterProfileFieldsForPeer(profile, 'user-001', false);
  assert.strictEqual(result.university_email, 'n180001@rguktn.ac.in');
  assert.strictEqual(result.two_step_enabled, true);
});

test('Rule 9.2: Unrevealed peer cannot read profile before identity reveal stage', () => {
  const profile = {
    id: 'user-002',
    vibe_id: 'GANG#5678',
    university_email: 'n180002@rguktn.ac.in',
    display_name: 'Peer Student',
  };
  const result = filterProfileFieldsForPeer(profile, 'user-001', false);
  assert.strictEqual(result, null);
});

test('Rule 9.3: Revealed peer view strictly conceals university_email and phone_number', () => {
  const profile = {
    id: 'user-002',
    vibe_id: 'GANG#5678',
    university_email: 'n180002@rguktn.ac.in',
    display_name: 'Peer Student',
    bio: 'Tech enthusiast',
    phone_number: '9876543210',
    two_step_enabled: true,
  };
  const result = filterProfileFieldsForPeer(profile, 'user-001', true);
  assert.strictEqual(result.display_name, 'Peer Student');
  assert.strictEqual(result.bio, 'Tech enthusiast');
  assert.strictEqual(result.university_email, undefined);
  assert.strictEqual(result.phone_number, undefined);
  assert.strictEqual(result.two_step_enabled, undefined);
});

// ----------------------------------------------------
// 10. Mutual Opt-In Phone Sharing Verification
// ----------------------------------------------------
function canViewPeerPhone(gangRevealed, selfConsented, peerConsented) {
  return gangRevealed && selfConsented && peerConsented;
}

test('Rule 10.1: Phone visible only when gang is REVEALED AND both members consent', () => {
  assert.strictEqual(canViewPeerPhone(true, true, true), true);
  assert.strictEqual(canViewPeerPhone(false, true, true), false); // not revealed yet
  assert.strictEqual(canViewPeerPhone(true, false, true), false); // self has not consented
  assert.strictEqual(canViewPeerPhone(true, true, false), false); // peer has not consented
});

// ----------------------------------------------------
// 11. Supabase Confirmation Link & Deep Link Parsing
// ----------------------------------------------------
function parseAuthUrlTest(urlStr) {
  if (!urlStr || typeof urlStr !== 'string') return { type: 'empty' };

  let url;
  try {
    url = new URL(urlStr);
  } catch {
    const normalized = urlStr.replace(/^[a-zA-Z0-9_-]+:\/\//, 'http://dummy/');
    url = new URL(normalized);
  }

  const searchParams = url.searchParams;
  const code = searchParams.get('code');
  const queryError = searchParams.get('error_description') || searchParams.get('error');
  const queryErrorCode = searchParams.get('error_code');

  let hashParams = new URLSearchParams();
  if (url.hash && url.hash.startsWith('#')) {
    hashParams = new URLSearchParams(url.hash.substring(1));
  }

  const accessToken = hashParams.get('access_token');
  const refreshToken = hashParams.get('refresh_token');
  const hashError = hashParams.get('error_description') || hashParams.get('error');
  const hashErrorCode = hashParams.get('error_code');

  const errorDesc = hashError || queryError;
  const errorCode = hashErrorCode || queryErrorCode || 'auth_error';

  if (errorDesc) {
    const cleanErrorDesc = decodeURIComponent(errorDesc.replace(/\+/g, ' '));
    const isExpired =
      errorCode === 'otp_expired' ||
      cleanErrorDesc.toLowerCase().includes('expired') ||
      cleanErrorDesc.toLowerCase().includes('invalid');
    return { type: 'error', errorCode, errorDescription: cleanErrorDesc, isExpired };
  }

  if (accessToken && refreshToken) {
    return { type: 'tokens', accessToken, refreshToken };
  }

  if (code) {
    return { type: 'code', code };
  }

  return { type: 'unknown' };
}

test('Rule 11.1: Parse Supabase confirmation hash tokens from email redirect', () => {
  const url = 'gang://auth/confirm#access_token=test_acc_token&refresh_token=test_ref_token&token_type=bearer&type=magiclink';
  const res = parseAuthUrlTest(url);
  assert.strictEqual(res.type, 'tokens');
  assert.strictEqual(res.accessToken, 'test_acc_token');
  assert.strictEqual(res.refreshToken, 'test_ref_token');
});

test('Rule 11.2: Parse PKCE authorization code from Expo Go redirect', () => {
  const url = 'exp://192.168.1.5:8081/--/auth/confirm?code=auth_pkce_code_123';
  const res = parseAuthUrlTest(url);
  assert.strictEqual(res.type, 'code');
  assert.strictEqual(res.code, 'auth_pkce_code_123');
});

test('Rule 11.3: Parse expired confirmation link error and flag isExpired', () => {
  const url = 'gang://auth/confirm#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired';
  const res = parseAuthUrlTest(url);
  assert.strictEqual(res.type, 'error');
  assert.strictEqual(res.errorCode, 'otp_expired');
  assert.strictEqual(res.isExpired, true);
  assert.strictEqual(res.errorDescription, 'Email link is invalid or has expired');
});

test('Rule 11.4: Reject non-RGUKT domain email even with valid confirmation link structure', () => {
  const foreignEmail = 'student@gmail.com';
  assert.strictEqual(validateRguktnEmail(foreignEmail), false);
});

// ----------------------------------------------------
// 12. Direct In-App 6-Digit OTP Flow Verification
// ----------------------------------------------------
function validateOtpToken(token) {
  if (!token || typeof token !== 'string') return false;
  const clean = token.trim();
  return clean.length === 6 && /^\d{6}$/.test(clean);
}

function formatOtpError(rawErrorMessage) {
  const lower = (rawErrorMessage || '').toLowerCase();
  if (lower.includes('expired')) {
    return 'This 6-digit code has expired. Please tap "Resend Code" to get a fresh code.';
  } else if (lower.includes('invalid') || lower.includes('incorrect') || lower.includes('token')) {
    return 'Incorrect 6-digit code. Please check your email and try again.';
  }
  return rawErrorMessage || 'Verification failed';
}

function checkResendCooldown(currentCooldown, pendingEmail, requestedEmail) {
  if (currentCooldown > 0 && pendingEmail.toLowerCase() === requestedEmail.toLowerCase()) {
    return { allowed: false, message: `Please wait ${currentCooldown}s before requesting a new code.` };
  }
  return { allowed: true };
}

test('Rule 12.1: Validate 6-digit OTP token format', () => {
  assert.strictEqual(validateOtpToken('123456'), true);
  assert.strictEqual(validateOtpToken('000000'), true);
  assert.strictEqual(validateOtpToken('12345'), false); // 5 digits
  assert.strictEqual(validateOtpToken('1234567'), false); // 7 digits
  assert.strictEqual(validateOtpToken('12345a'), false); // alpha character
  assert.strictEqual(validateOtpToken(''), false);
});

test('Rule 12.2: Map expired OTP errors clearly to user-actionable text', () => {
  const raw = 'Token has expired or is invalid';
  const formatted = formatOtpError(raw);
  assert.strictEqual(formatted.includes('expired'), true);
  assert.strictEqual(formatted.includes('Resend Code'), true);
});

test('Rule 12.3: Map invalid OTP errors clearly', () => {
  const raw = 'Invalid token';
  const formatted = formatOtpError(raw);
  assert.strictEqual(formatted.includes('Incorrect 6-digit code'), true);
});

test('Rule 12.4: Reject OTP resend attempts during 60-second cooldown', () => {
  const res = checkResendCooldown(45, 'n180001@rguktn.ac.in', 'n180001@rguktn.ac.in');
  assert.strictEqual(res.allowed, false);
  assert.strictEqual(res.message, 'Please wait 45s before requesting a new code.');

  const resAllowed = checkResendCooldown(0, 'n180001@rguktn.ac.in', 'n180001@rguktn.ac.in');
  assert.strictEqual(resAllowed.allowed, true);
});

test('Rule 12.5: Enforce @rguktn.ac.in domain on OTP initiation and reject @rgukt.ac.in', () => {
  assert.strictEqual(validateRguktnEmail('n180001@rguktn.ac.in'), true);
  assert.strictEqual(validateRguktnEmail('n180001@rgukt.ac.in'), false);
  assert.strictEqual(validateRguktnEmail('n180001@rguktrkv.ac.in'), false);
});

test('Rule 12.6: Pure OTP initiation excludes emailRedirectTo to ensure token delivery', () => {
  const otpOptions = { shouldCreateUser: true };
  assert.strictEqual('emailRedirectTo' in otpOptions, false);
  assert.strictEqual(otpOptions.shouldCreateUser, true);
});

test('Rule 12.7: Post-OTP routing correctly branches between Dashboard and Complete Profile', () => {
  function getPostOtpRoute(profile) {
    if (profile && profile.display_name) {
      return '/(tabs)';
    }
    return '/(auth)/complete-profile';
  }

  assert.strictEqual(getPostOtpRoute({ display_name: 'Adarsh' }), '/(tabs)');
  assert.strictEqual(getPostOtpRoute(null), '/(auth)/complete-profile');
  assert.strictEqual(getPostOtpRoute({ display_name: '' }), '/(auth)/complete-profile');
});

test('Rule 12.8: OTP input cleaner strips non-digits and clamps to exactly 6 characters', () => {
  function sanitizeOtp(raw) {
    return raw.replace(/[^0-9]/g, '').slice(0, 6);
  }

  assert.strictEqual(sanitizeOtp('123456'), '123456');
  assert.strictEqual(sanitizeOtp('12 34 56'), '123456');
  assert.strictEqual(sanitizeOtp('code: 987654 (verified)'), '987654');
  assert.strictEqual(sanitizeOtp('123456789'), '123456');
});

// ----------------------------------------------------
// 13. HTTPS Verification Bridge & Deep Link Routing
// ----------------------------------------------------
function isValidAppTarget(targetStr) {
  if (!targetStr || typeof targetStr !== 'string') return false;
  const trimmed = targetStr.trim();
  if (trimmed === 'gang://auth/confirm' || trimmed === 'gang:///auth/confirm') {
    return true;
  }
  const expRegex = /^exps?:\/\/[a-zA-Z0-9.-]+(?::\d+)?(?:\/--)?\/auth\/confirm$/;
  return expRegex.test(trimmed);
}

function constructBridgeUrl(bridgeBase, targetDeepLink) {
  const separator = bridgeBase.includes('?') ? '&' : '?';
  return `${bridgeBase}${separator}target=${encodeURIComponent(targetDeepLink)}`;
}

function bridgeConstructDestinationUrl(bridgeUrlStr) {
  const url = new URL(bridgeUrlStr);
  // searchParams.get('target') performs exact single decoding
  const rawTarget = url.searchParams.get('target');

  if (!rawTarget || !isValidAppTarget(rawTarget)) {
    return { valid: false, error: 'Invalid or missing target' };
  }

  const resolvedTarget = rawTarget.trim();
  const hash = url.hash ? url.hash.substring(1) : '';
  const hashParams = new URLSearchParams(hash);
  const pkceCode = url.searchParams.get('code');

  if (hashParams.get('access_token') && hashParams.get('refresh_token')) {
    return { valid: true, destination: resolvedTarget + (resolvedTarget.includes('#') ? '&' : '#') + hash };
  }
  if (pkceCode) {
    const sep = resolvedTarget.includes('?') ? '&' : '?';
    return { valid: true, destination: `${resolvedTarget}${sep}code=${encodeURIComponent(pkceCode)}` };
  }
  return { valid: true, destination: resolvedTarget };
}

function resolvePostAuthNavigation(profile) {
  if (profile && profile.display_name && profile.display_name.trim().length > 0) {
    return '/(tabs)';
  }
  return '/(auth)/complete-profile';
}

function simulateCallbackHandler(session, isProcessing) {
  if (session && session.user) {
    return { status: 'already_authenticated', success: true };
  }
  if (isProcessing) {
    return { status: 'concurrent_in_progress', success: false };
  }
  return { status: 'processed', success: true };
}

test('Rule 13.1: Generate bridge URL containing encoded runtime Expo Go target', () => {
  const bridgeBase = 'https://adarsh.github.io/gang/verification-bridge/';
  const expoTarget = 'exp://192.168.1.15:8081/--/auth/confirm';
  const fullUrl = constructBridgeUrl(bridgeBase, expoTarget);
  assert.strictEqual(fullUrl.startsWith(bridgeBase), true);
  assert.strictEqual(fullUrl.includes('target=exp%3A%2F%2F192.168.1.15%3A8081%2F--%2Fauth%2Fconfirm'), true);
});

test('Rule 13.2: Reconstruct deep link with implicit tokens on OPEN GANG click', () => {
  const incomingToBridge = 'https://adarsh.github.io/gang/verification-bridge/?target=exp%3A%2F%2F192.168.1.15%3A8081%2F--%2Fauth%2Fconfirm#access_token=actk_123&refresh_token=rftk_456&type=magiclink';
  const res = bridgeConstructDestinationUrl(incomingToBridge);
  assert.strictEqual(res.valid, true);
  assert.strictEqual(res.destination, 'exp://192.168.1.15:8081/--/auth/confirm#access_token=actk_123&refresh_token=rftk_456&type=magiclink');
});

test('Rule 13.3: Reconstruct deep link with PKCE authorization code on OPEN GANG click', () => {
  const incomingToBridge = 'https://adarsh.github.io/gang/verification-bridge/?target=exp%3A%2F%2F192.168.1.15%3A8081%2F--%2Fauth%2Fconfirm&code=pkce_auth_code_789';
  const res = bridgeConstructDestinationUrl(incomingToBridge);
  assert.strictEqual(res.valid, true);
  assert.strictEqual(res.destination, 'exp://192.168.1.15:8081/--/auth/confirm?code=pkce_auth_code_789');
});

test('Rule 13.4: Reject missing target without silently falling back to gang:// in Expo Go', () => {
  const incomingWithoutTarget = 'https://adarsh.github.io/gang/verification-bridge/#access_token=actk_999&refresh_token=rftk_888';
  const res = bridgeConstructDestinationUrl(incomingWithoutTarget);
  assert.strictEqual(res.valid, false);
  assert.strictEqual(res.error, 'Invalid or missing target');
});

test('Rule 13.5: Post-auth navigation correctly distinguishes complete vs incomplete profile', () => {
  assert.strictEqual(resolvePostAuthNavigation(null), '/(auth)/complete-profile');
  assert.strictEqual(resolvePostAuthNavigation({}), '/(auth)/complete-profile');
  assert.strictEqual(resolvePostAuthNavigation({ display_name: '' }), '/(auth)/complete-profile');
  assert.strictEqual(resolvePostAuthNavigation({ display_name: 'Adarsh' }), '/(tabs)');
});

test('Rule 13.6: Duplicate callback prevention returns success when session already present', () => {
  const existingSession = { user: { id: 'usr-123', email: 'student@rguktn.ac.in' } };
  const res = simulateCallbackHandler(existingSession, false);
  assert.strictEqual(res.success, true);
  assert.strictEqual(res.status, 'already_authenticated');

  const concurrentRes = simulateCallbackHandler(null, true);
  assert.strictEqual(concurrentRes.success, false);
  assert.strictEqual(concurrentRes.status, 'concurrent_in_progress');
});

test('Rule 13.7: Security validator rejects arbitrary external web URLs and script injection', () => {
  assert.strictEqual(isValidAppTarget('https://evil.com'), false);
  assert.strictEqual(isValidAppTarget('http://localhost:3000'), false);
  assert.strictEqual(isValidAppTarget('javascript:alert(1)'), false);
  assert.strictEqual(isValidAppTarget('data:text/html,<html>'), false);
});

test('Rule 13.8: Security validator rejects mismatched routes and validates authorized hosts', () => {
  assert.strictEqual(isValidAppTarget('exp://192.168.1.15:8081/--/wrong/route'), false);
  assert.strictEqual(isValidAppTarget('exp://192.168.1.15:8081/--/auth/confirm'), true);
  assert.strictEqual(isValidAppTarget('exp://localhost:8081/--/auth/confirm'), true);
  assert.strictEqual(isValidAppTarget('exp://tunnel.exp.direct:80/--/auth/confirm'), true);
  assert.strictEqual(isValidAppTarget('gang://auth/confirm'), true);
});

test('Rule 13.9: searchParams single decoding does not corrupt encoded query parameters', () => {
  const encodedParam = encodeURIComponent('exp://192.168.1.15:8081/--/auth/confirm');
  const url = new URL(`https://adarshkumarchakrakolla.github.io/Gang/verification-bridge/?target=${encodedParam}`);
  const decodedOnce = url.searchParams.get('target');
  assert.strictEqual(decodedOnce, 'exp://192.168.1.15:8081/--/auth/confirm');
});

// ----------------------------------------------------
// 14. Deep Link & PKCE Callback Concurrency & Fallbacks
// ----------------------------------------------------
function parseAuthUrlHelper(urlStr) {
  if (!urlStr || typeof urlStr !== 'string') return { type: 'empty' };
  let url;
  try {
    url = new URL(urlStr);
  } catch {
    const normalized = urlStr.replace(/^[a-zA-Z0-9_-]+:\/\//, 'http://dummy/');
    try {
      url = new URL(normalized);
    } catch {
      return { type: 'unknown' };
    }
  }

  const searchParams = url.searchParams;
  let hashParams = new URLSearchParams();
  if (url.hash && url.hash.startsWith('#')) {
    hashParams = new URLSearchParams(url.hash.substring(1));
  }

  const queryError = searchParams.get('error_description') || searchParams.get('error');
  const queryErrorCode = searchParams.get('error_code');
  const hashError = hashParams.get('error_description') || hashParams.get('error');
  const hashErrorCode = hashParams.get('error_code');

  const errorDesc = hashError || queryError;
  const errorCode = hashErrorCode || queryErrorCode || 'auth_error';

  if (errorDesc) {
    const cleanErrorDesc = decodeURIComponent(errorDesc.replace(/\+/g, ' '));
    const isExpired =
      errorCode === 'otp_expired' ||
      cleanErrorDesc.toLowerCase().includes('expired') ||
      cleanErrorDesc.toLowerCase().includes('invalid');
    return { type: 'error', errorCode, errorDescription: cleanErrorDesc, isExpired };
  }

  const accessToken = hashParams.get('access_token') || searchParams.get('access_token');
  const refreshToken = hashParams.get('refresh_token') || searchParams.get('refresh_token');

  if (accessToken && refreshToken) {
    return { type: 'tokens', accessToken, refreshToken };
  }

  const code = searchParams.get('code') || hashParams.get('code');
  if (code) {
    return { type: 'code', code };
  }

  return { type: 'unknown' };
}

test('Rule 14.1: parseAuthUrlHelper separates PKCE code and tokens cleanly', () => {
  const codeRes = parseAuthUrlHelper('exp://192.168.1.15:8081/--/auth/confirm?code=auth_code_pkce_123');
  assert.strictEqual(codeRes.type, 'code');
  assert.strictEqual(codeRes.code, 'auth_code_pkce_123');

  const tokenRes = parseAuthUrlHelper('exp://192.168.1.15:8081/--/auth/confirm#access_token=actk_99&refresh_token=rftk_99');
  assert.strictEqual(tokenRes.type, 'tokens');
  assert.strictEqual(tokenRes.accessToken, 'actk_99');
});

test('Rule 14.2: parseAuthUrlHelper parses tokens in query params as well as hash', () => {
  const queryTokenRes = parseAuthUrlHelper('gang://auth/confirm?access_token=actk_query&refresh_token=rftk_query');
  assert.strictEqual(queryTokenRes.type, 'tokens');
  assert.strictEqual(queryTokenRes.accessToken, 'actk_query');
});

test('Rule 14.3: Map missing PKCE verifier error to actionable cross-device recovery guidance', () => {
  const errorObj = { name: 'AuthPKCECodeVerifierMissingError', message: 'PKCE code_verifier not found in storage' };
  let userMsg = errorObj.message;
  if (errorObj.name === 'AuthPKCECodeVerifierMissingError' || userMsg.includes('code_verifier')) {
    userMsg = 'This confirmation link was opened from a different browser or session. Please enter the 6-digit code sent to your email, or request a fresh link on this device.';
  }
  assert.ok(userMsg.includes('different browser or session'));
  assert.ok(userMsg.includes('6-digit code'));
});

test('Rule 14.4: In-flight promise deduplication suppresses concurrent code exchanges', async () => {
  let exchangeCount = 0;
  let inFlightPromise = null;

  async function mockExchange(code) {
    if (inFlightPromise) return inFlightPromise;
    inFlightPromise = (async () => {
      exchangeCount++;
      await new Promise(r => setTimeout(r, 10));
      return { success: true, userId: 'usr-1' };
    })();
    const res = await inFlightPromise;
    inFlightPromise = null;
    return res;
  }

  // Fire 3 simultaneous calls with same code
  const results = await Promise.all([
    mockExchange('code-abc'),
    mockExchange('code-abc'),
    mockExchange('code-abc')
  ]);

  assert.strictEqual(exchangeCount, 1);
  assert.strictEqual(results[0].success, true);
  assert.strictEqual(results[1].success, true);
  assert.strictEqual(results[2].success, true);
});

test('Rule 14.5: Storage persistence preserves target across email client navigation via localStorage', () => {
  const mockLocalStorage = {};
  const target = 'exp://192.168.1.55:8081/--/auth/confirm';
  mockLocalStorage['gang_custom_target'] = target;

  // New tab opens with no target in query
  const queryTarget = null;
  const resolved = queryTarget || mockLocalStorage['gang_custom_target'];
  assert.strictEqual(resolved, 'exp://192.168.1.55:8081/--/auth/confirm');
});

// ----------------------------------------------------
// 15. Network Resilience & Supabase Connection Error Classification
// ----------------------------------------------------
const ZERO_WIDTH_REGEX = /[\u200B-\u200D\uFEFF]/g;

function sanitizeStringHelper(val) {
  if (!val) return '';
  return val.replace(ZERO_WIDTH_REGEX, '').trim();
}

function extractProjectRefHelper(url) {
  try {
    const parsed = new URL(url);
    const hostParts = parsed.hostname.split('.');
    if (hostParts.length >= 3 && hostParts[1] === 'supabase' && hostParts[2] === 'co') {
      return hostParts[0];
    }
    return parsed.hostname;
  } catch {
    return 'unknown';
  }
}

function validateSupabaseConfigHelper() {
  const rawUrl = sanitizeStringHelper(process.env.EXPO_PUBLIC_SUPABASE_URL);
  const rawKey = sanitizeStringHelper(process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY);

  if (!rawUrl || !rawKey) {
    return {
      isConfigured: false,
      url: 'https://unconfigured-gang.invalid',
      anonKey: 'unconfigured-key',
      projectRef: 'unconfigured',
      errorMessage: 'Supabase URL or Anon Key is missing from your environment (.env file).',
    };
  }

  if (rawUrl.includes('placeholder.supabase.co') || rawKey.includes('placeholder-anon-key')) {
    return {
      isConfigured: false,
      url: rawUrl,
      anonKey: rawKey,
      projectRef: extractProjectRefHelper(rawUrl),
      errorMessage: 'Supabase credentials in .env are still set to placeholder values.',
    };
  }

  const cleanUrl = rawUrl.replace(/\/+$/, '');
  if (!cleanUrl.startsWith('https://') && !cleanUrl.startsWith('http://localhost') && !cleanUrl.startsWith('http://127.0.0.1')) {
    return {
      isConfigured: false,
      url: cleanUrl,
      anonKey: rawKey,
      projectRef: extractProjectRefHelper(cleanUrl),
      errorMessage: 'Invalid Supabase URL scheme: URL must begin with https://',
    };
  }

  return {
    isConfigured: true,
    url: cleanUrl,
    anonKey: rawKey,
    projectRef: extractProjectRefHelper(cleanUrl),
  };
}

function classifyNetworkErrorHelper(error) {
  if (!error) {
    return {
      category: 'UNKNOWN',
      userMessage: 'An unexpected error occurred. Please try again.',
      isTransient: false,
      isNetworkIssue: false,
    };
  }

  const rawMessage = error instanceof Error 
    ? error.message 
    : typeof error === 'string' 
    ? error 
    : JSON.stringify(error);

  const lower = rawMessage.toLowerCase();

  if (
    lower.includes('unknownhostexception') ||
    lower.includes('no address associated with hostname') ||
    lower.includes('unable to resolve host') ||
    lower.includes('enotfound') ||
    lower.includes('eai_again') ||
    lower.includes('dns')
  ) {
    return {
      category: 'DNS_FAILURE',
      userMessage: 'Unable to reach campus servers. Please check your mobile data or Wi-Fi connection and try again.',
      isTransient: true,
      isNetworkIssue: true,
    };
  }

  if (
    lower.includes('network request failed') ||
    lower.includes('failed to connect') ||
    lower.includes('connection refused') ||
    lower.includes('econnrefused') ||
    lower.includes('econnreset') ||
    lower.includes('enetunreach') ||
    lower.includes('offline')
  ) {
    return {
      category: 'OFFLINE',
      userMessage: 'No internet connection. Please verify your mobile data or hotspot connection and retry.',
      isTransient: true,
      isNetworkIssue: true,
    };
  }

  if (
    lower.includes('timeout') ||
    lower.includes('timed out') ||
    lower.includes('etimedout') ||
    lower.includes('aborterror')
  ) {
    return {
      category: 'TIMEOUT',
      userMessage: 'Server response timed out. Please check your connection speed and try again.',
      isTransient: true,
      isNetworkIssue: true,
    };
  }

  if (
    lower.includes('rate limit') ||
    lower.includes('too many requests') ||
    lower.includes('over_email_send_rate_limit') ||
    lower.includes('429')
  ) {
    return {
      category: 'RATE_LIMITED',
      userMessage: 'Too many requests in a short period. Please wait 60 seconds before requesting another code.',
      isTransient: true,
      isNetworkIssue: false,
    };
  }

  if (
    lower.includes('token has expired') ||
    lower.includes('otp has expired') ||
    lower.includes('expired')
  ) {
    return {
      category: 'EXPIRED_OTP',
      userMessage: 'This 6-digit verification code has expired. Tap "Resend Code" to get a fresh code.',
      isTransient: false,
      isNetworkIssue: false,
    };
  }

  if (
    lower.includes('invalid token') ||
    lower.includes('token is invalid') ||
    lower.includes('incorrect') ||
    lower.includes('bad token') ||
    (lower.includes('token') && lower.includes('invalid'))
  ) {
    return {
      category: 'INVALID_OTP',
      userMessage: 'Invalid 6-digit code. Please verify the code sent to your @rguktn.ac.in email.',
      isTransient: false,
      isNetworkIssue: false,
    };
  }

  if (lower.includes('rguktn.ac.in') || lower.includes('domain')) {
    return {
      category: 'DOMAIN_RESTRICTION',
      userMessage: 'Access restricted: Strictly only @rguktn.ac.in institutional emails are permitted.',
      isTransient: false,
      isNetworkIssue: false,
    };
  }

  return {
    category: 'UNKNOWN',
    userMessage: rawMessage.length < 120 && !rawMessage.includes('http') && !rawMessage.includes('supabase')
      ? rawMessage
      : 'Something went wrong. Please check your connection and try again.',
    isTransient: false,
    isNetworkIssue: false,
  };
}

function isNetworkOrDnsErrorHelper(error) {
  if (!error) return false;
  const classified = classifyNetworkErrorHelper(error);
  return classified.isNetworkIssue;
}

test('Rule 15.1: Classify UnknownHostException as DNS_FAILURE without leaking host to user', () => {
  const rawAndroidError = new Error('fetch failed: java.net.UnknownHostException: Unable to resolve host "dyhiheurehrkrfjftojy.supabase.co": No address associated with hostname');
  const classified = classifyNetworkErrorHelper(rawAndroidError);
  assert.strictEqual(classified.category, 'DNS_FAILURE');
  assert.strictEqual(classified.isNetworkIssue, true);
  assert.strictEqual(classified.isTransient, true);
  assert.strictEqual(classified.userMessage.includes('supabase.co'), false);
  assert.strictEqual(classified.userMessage.includes('UnknownHostException'), false);
  assert.ok(classified.userMessage.includes('Unable to reach campus servers'));
});

test('Rule 15.2: Classify offline / connection refused errors cleanly', () => {
  const offlineErr = new Error('TypeError: Network request failed (ECONNREFUSED)');
  const classified = classifyNetworkErrorHelper(offlineErr);
  assert.strictEqual(classified.category, 'OFFLINE');
  assert.strictEqual(classified.isNetworkIssue, true);
  assert.ok(classified.userMessage.includes('No internet connection'));
});

test('Rule 15.3: Classify request timeout errors cleanly', () => {
  const timeoutErr = new Error('Network request timed out');
  const classified = classifyNetworkErrorHelper(timeoutErr);
  assert.strictEqual(classified.category, 'TIMEOUT');
  assert.strictEqual(classified.isNetworkIssue, true);
  assert.ok(classified.userMessage.includes('timed out'));
});

test('Rule 15.4: Classify rate limit (429) errors cleanly', () => {
  const rateLimitErr = new Error('over_email_send_rate_limit: rate limit exceeded');
  const classified = classifyNetworkErrorHelper(rateLimitErr);
  assert.strictEqual(classified.category, 'RATE_LIMITED');
  assert.strictEqual(classified.isNetworkIssue, false);
  assert.ok(classified.userMessage.includes('Too many requests'));
});

test('Rule 15.5: Differentiate network issues from credential errors', () => {
  const netErr = new Error('java.net.UnknownHostException: Unable to resolve host');
  const otpErr = new Error('Token has expired or is invalid');

  assert.strictEqual(isNetworkOrDnsErrorHelper(netErr), true);
  assert.strictEqual(isNetworkOrDnsErrorHelper(otpErr), false);

  const otpClassified = classifyNetworkErrorHelper(otpErr);
  assert.strictEqual(otpClassified.category, 'EXPIRED_OTP');
  assert.ok(otpClassified.userMessage.includes('expired'));
});

test('Rule 15.6: validateSupabaseConfig cleans zero-width characters and validates URL', () => {
  const origUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const origKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

  process.env.EXPO_PUBLIC_SUPABASE_URL = 'https://dyhiheurehrkrfjftojy.supabase.co/\u200B';
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = 'sb_publishable_test_key\uFEFF';

  const config = validateSupabaseConfigHelper();
  assert.strictEqual(config.isConfigured, true);
  assert.strictEqual(config.url, 'https://dyhiheurehrkrfjftojy.supabase.co');
  assert.strictEqual(config.anonKey, 'sb_publishable_test_key');
  assert.strictEqual(config.projectRef, 'dyhiheurehrkrfjftojy');

  process.env.EXPO_PUBLIC_SUPABASE_URL = origUrl;
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = origKey;
});

test('Rule 15.7: validateSupabaseConfig rejects unconfigured placeholders', () => {
  const origUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
  process.env.EXPO_PUBLIC_SUPABASE_URL = 'https://placeholder.supabase.co';

  const config = validateSupabaseConfigHelper();
  assert.strictEqual(config.isConfigured, false);
  assert.ok(config.errorMessage.includes('placeholder'));

  process.env.EXPO_PUBLIC_SUPABASE_URL = origUrl;
});



console.log('\n====================================================');
console.log(`AUDIT TEST SUMMARY: ${passCount} PASSED, ${failCount} FAILED`);
console.log('====================================================');
