# GANG — Find Your Circle

> **Campus Social Discovery Platform for RGUKT Nuzvid**  
> Form genuine, small social circles based on shared interests, compatibility, and mutual approval.

---

## 🌴 Project Overview

**GANG** is a mobile application built for Android using **React Native**, **Expo SDK 58**, **TypeScript**, and **Supabase**. The platform enables students to discover small groups ("Gangs"), apply via a fun "Vibe Check" questionnaire, interact anonymously in a single shared room, decide on mutual approval, and reveal identities to coordinate real-world campus meetups.

---

## 🎨 Visual Identity & Design System

The application strictly adheres to the visual design language established in `design_references/`:
- **Palette**: Warm cream background (`#FFF8F0`), golden-orange / yellow accents (`#FFCC00`, `#FF5500`), pure retro contrast (`#121212`).
- **Typography & Borders**: Bold neo-brutalist 2.5px solid black borders, retro shadow offsets (`4px, 4px`), pixel-art accents.
- **Branding**: Palm trees, sunset gradients, and playful retro badges.

---

## 🏗️ Architecture & Core Business Rules

1. **Strict Campus Verification**: Strictly and exclusively accepts institutional email addresses ending in `@rguktn.ac.in`. Backend triggers and RLS strictly reject non-matching domains.
2. **Gang Capacity**: Configurable between **8 and 10 members** (default: 8). The creator is registered as **Member #1** and counts toward total capacity.
3. **Single Shared Anonymous Room**: All shortlisted and approved members interact within **one shared anonymous room** per gang. No fractured or individual applicant chats.
4. **Configurable Gang Expiry**: Default 24 hours. The countdown clock is **armed only after mutual approval and identity reveal**, never before.
5. **Mutual Approval**: Identity reveal requires **≥ 70% approval** from participating gang members **AND** an explicit **"Yes, Join"** from the applicant.
6. **One-Gang-at-a-Time**: A user may only participate in one active journey (pending application, active membership, or ongoing meetup) at any given time.
7. **Zero-Knowledge Anonymity**: Real names, contact details, and avatars remain cryptographically and RLS-protected until the mutual reveal threshold is satisfied.

---

## 📦 Tech Stack & Environment

| Layer | Technology | Version / Status |
| :--- | :--- | :--- |
| **Mobile Runtime** | React Native / Expo | Expo SDK 58 (`0.88.1` / React `19.3.0`) |
| **Language** | TypeScript | `~6.0.3` (Strict mode) |
| **Navigation** | Expo Router | `v58` File-based Routing |
| **Backend / DB** | Supabase | PostgreSQL 15+ with Row Level Security |
| **State & Forms** | Zustand & React Hook Form | Zod validation schemas |
| **Icons & Media** | `@expo/vector-icons`, `expo-image` | MaterialIcons & Ionicons |
| **Node.js** | Node.js Runtime | `v24.16.0` (npm `11.13.0`) |
| **Android Tools** | Android SDK | `platform-tools` (v34/35), AVD `Medium_Phone_API_36.1` |

---

## 📁 Project Directory Structure

```
Gang/
├── app/                           # Expo Router File-Based Navigation
│   ├── (auth)/                    # Authentication Flow
│   │   ├── _layout.tsx
│   │   ├── welcome.tsx            # Welcome & Campus Introduction
│   │   ├── verify-email.tsx       # @rguktn.ac.in Institutional Email Form
│   │   ├── verify-otp.tsx         # 6-Digit Email Verification Code
│   │   └── complete-profile.tsx   # Initial Display Name & Avatar Setup
│   ├── (tabs)/                    # Main Navigation Tabs
│   │   ├── _layout.tsx
│   │   ├── index.tsx              # Home / Active Gang Dashboard
│   │   ├── discover.tsx           # Discover Nearby Campus Gangs
│   │   ├── chats.tsx              # Gang Rooms & Chat Hub
│   │   ├── my-gangs.tsx           # Joined & Created Gangs
│   │   └── profile.tsx            # Student Profile & Settings Entry
│   ├── gang/                      # Gang Management & Details
│   │   ├── _layout.tsx
│   │   ├── [id].tsx               # Gang Preview & Vibe Check Questionnaire
│   │   └── create.tsx             # Create New Gang (Capacity 8–10)
│   ├── applications/              # Gang Applications Management
│   │   ├── _layout.tsx
│   │   └── index.tsx              # Review Incoming Vibe Checks
│   ├── chat/                      # Real-Time Chat Rooms
│   │   ├── _layout.tsx
│   │   └── [id].tsx               # Anonymous / Revealed Gang Room
│   ├── profile/                   # User Profile
│   │   ├── _layout.tsx
│   │   └── edit.tsx               # Edit Bio, Interests & Contact Info
│   ├── settings/                  # Application Settings
│   │   ├── _layout.tsx
│   │   ├── index.tsx              # Notification & Preference Settings
│   │   └── privacy.tsx            # Campus Privacy & Safety Center
│   ├── _layout.tsx                # Root App Layout & Theme Provider
│   └── index.tsx                  # Root Routing Entry Point
├── assets/                        # App Icons, Splash Screens & Artwork
├── constants/
│   └── theme.ts                   # Neo-brutalist / Retro Design Tokens
├── lib/
│   └── supabase.ts                # Supabase Client with Expo SecureStore
├── design_references/             # 42 Source Mockup Images (Untouched Source of Truth)
├── project docs/                  # Original Project Documentation PDFs
├── BUSINESS_RULES.md              # 11 Core Business Rules & Invariants
├── DATABASE_SCHEMA.md             # PostgreSQL DDL, Triggers & RLS Policies
├── SCREEN_IMPLEMENTATION_TRACKER.md # 42-Screen Route & Button Action Matrix
├── DEVELOPMENT_PROGRESS.md        # Phase Status and Audit Trail
├── .env.example                   # Environment Variable Template
├── app.json                       # Expo Application Configuration
├── tsconfig.json                  # TypeScript Compiler Configuration
└── package.json                   # Dependency Manifest
```

---

## 🚀 Getting Started

### 1. Prerequisites

- **Node.js**: `v20.x` or `v24.x`
- **npm**: `v10.x` or `v11.x`
- **Git**: Installed
- **Expo Go** app installed on your physical Android phone (or an Android emulator configured in Android Studio).

### 2. Configure Environment Variables

Duplicate the template environment file:

```bash
cp .env.example .env
```

Open `.env` and fill in your Supabase project credentials:

```ini
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

> **Security Notice**: Never commit `.env` or put service-role keys into the mobile client. Only the anonymous client key (`EXPO_PUBLIC_SUPABASE_ANON_KEY`) is permitted.

### 3. Start the Development Server

```bash
npm start
```

This launches the Expo CLI Metro bundler. From the terminal:
- Press `a` to open on a running Android emulator or connected device via ADB.
- Scan the displayed QR code using the **Expo Go** application on your physical Android smartphone.

### 4. Running on Android Emulator

Ensure your Android emulator is booted:

```bash
# List available AVDs
emulator -list-avds

# Launch emulator (e.g., Medium_Phone_API_36.1)
emulator -avd Medium_Phone_API_36.1
```

Once running, run:

```bash
npm run android
```

---

## 🧪 Verification & Code Quality

Run all verification tools locally to guarantee strict compliance and type safety:

```bash
# 1. TypeScript Strict Typecheck
npx tsc --noEmit

# 2. ESLint Flat Config Code Quality Check
npm run lint

# 3. Expo Project Health Check
npx expo-doctor
```

---

## 🔒 Security & Campus Verification Guarantee

- **Domain Restriction**: Only `@rguktn.ac.in` addresses pass client and database level constraints.
- **No Mock Credentials**: All backend communication uses real Supabase Auth and RLS-enforced queries.
- **Row Level Security**: Non-approved users can never query member identities, contact numbers, or profile handles.
