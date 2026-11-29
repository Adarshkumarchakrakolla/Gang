# GANG — Free HTTPS Verification Bridge (GitHub Pages)

This directory contains the lightweight, free HTTPS verification bridge for GANG. It solves the Android Chrome blank-page issue when testing Supabase email confirmation in Expo Go.

---

## 1. Why is this Bridge Needed?

1. **Android Chrome Policy**: Chrome on Android blocks automatic HTTP 302 redirects from external servers to custom URI schemes (`exp://` or `gang://`) unless triggered by an **explicit user gesture** (tapping a button on a web page).
2. **Supabase Default SMTP**: Default confirmation emails point to an HTTPS endpoint (`https://<project-ref>.supabase.co/auth/v1/verify?...`).
3. **The Solution**: 
   - Supabase validates the token and redirects to this HTTPS Bridge page on GitHub Pages.
   - The user sees a neo-brutalist GANG confirmation screen with an **`OPEN GANG →`** button.
   - When the user taps the button, Chrome allows Android to hand off the deep link to Expo Go (`exp://<metro-ip>:8081/--/auth/confirm`) or the standalone app (`gang://auth/confirm`).

---

## 2. How to Publish on GitHub Pages (100% Free, 2 Minutes)

### Option A: From your existing GitHub repository:
1. Push this repository to your GitHub account (e.g. `github.com/<your-username>/gang`).
2. On GitHub, navigate to **Settings** > **Pages** (under the "Code and automation" sidebar).
3. Under **Build and deployment**:
   - **Source**: Select `Deploy from a branch`.
   - **Branch**: Select `main` (or `master`), and folder `/ (root)`.
4. Click **Save**.
5. Within 1–2 minutes, your site will be live at:
   ```text
   https://<your-username>.github.io/gang/verification-bridge/
   ```

### Option B: As a standalone dedicated repository:
1. Create a free new repository on GitHub named `gang-bridge`.
2. Copy `index.html` into the root of `gang-bridge`.
3. Enable GitHub Pages in repository settings.
4. Your URL will be:
   ```text
   https://<your-username>.github.io/gang-bridge/
   ```

---

## 3. Supabase Dashboard Configuration

In your **Supabase Project Dashboard**:
1. Go to **Authentication** > **URL Configuration** > **Redirect URLs**.
2. Add your published GitHub Pages wildcard URL:
   ```text
   https://<your-username>.github.io/**
   ```
   *(Or specifically: `https://<your-username>.github.io/gang/verification-bridge/**`)*
3. Also keep development schemes for safety:
   - `exp://**`
   - `gang://**`
4. Click **Save**.

---

## 4. GANG App Environment Configuration

In your GANG project root `.env` file, specify your bridge URL:

```env
EXPO_PUBLIC_AUTH_BRIDGE_URL=https://<your-username>.github.io/gang/verification-bridge/
```

When configured, GANG automatically appends its runtime Expo Go address as `?target=${encodeURIComponent(Linking.createURL('auth/confirm'))}` whenever sending verification emails.

---

## 5. Security & Privacy Guarantees

- **No Token Storage**: The bridge does NOT store tokens in `localStorage`, cookies, or analytics.
- **Zero Third-Party Requests**: The page contains no external tracking, CDNs, or scripts. Everything is self-contained.
- **Supabase-Validated Only**: The bridge only receives tokens or PKCE codes after Supabase has verified the email token on its server.
- **Memory-Only Processing**: Tokens exist only in the browser's active execution context until the user taps **`OPEN GANG →`**.
