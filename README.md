# FocusStep — Adaptive Learning & Skill Development Platform

**FocusStep** is an offline-first, positive-reinforcement web application designed to help students with ADHD and learning disabilities practise **working memory**, **attention**, and **pattern recognition** alongside a calm step-by-step **Task Helper** and dedicated **Parent** and **Therapist** dashboards.

> **Educational Practice Notice:** FocusStep is an educational practice tool, not a medical diagnosis or treatment application. It has not been clinically validated or tested with children, and game performance does not diagnose, measure, or treat ADHD or learning disabilities.

---

## Table of Contents
1. [Technology Stack & Architecture](#1-technology-stack--architecture)
2. [Learning Games, 12 Levels & Shared Reward Logic](#2-learning-games-12-levels--shared-reward-logic)
3. [FocusStep Task Helper](#3-focusstep-task-helper)
4. [User Roles & Demonstration Credentials](#4-user-roles--demonstration-credentials)
5. [Local Data Storage & Offline Functionality](#5-local-data-storage--offline-functionality)
6. [Installation & Running Locally](#6-installation--running-locally)
7. [Current Prototype Limitations](#7-current-prototype-limitations)

---

## 1. Technology Stack & Architecture

### Technology Stack
| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React 18 (`react`, `react-dom`) | Component UI, role-based views, reactive state |
| **Build Tool** | Vite 6 (`@vitejs/plugin-react`) | Fast dev server and static production bundling (`base: './'`) |
| **Styling** | Tailwind CSS v4 (`@tailwindcss/vite`) | Calm pastel palette, responsive mobile/tablet/desktop layouts |
| **Charts** | Recharts 2 (`recharts`) | Skill-wise mastery, comfort/accuracy, and progress-over-time charts |
| **Icons** | Lucide React (`lucide-react`) | Consistent, accessible UI icons |
| **Offline Persistence** | IndexedDB (`focusstep_offline_db`) + `localStorage` | Local persistence for accounts, progress, sessions, notes, and tasks |
| **Offline Audio** | Browser Web Audio API (`soundService.js`) | Synthesized gentle chimes with global mute control (zero audio file/network dependency) |
| **Tests** | Node built-in test runner (`node --test`) | Automated tests for game engines, rewards, auth, and therapist aggregations |

### Modular Directory Structure
Game logic and reward calculations live in pure JavaScript modules under `src/engines/`, decoupled from React UI components:

```text
focusstep/
├── public/
│   ├── manifest.webmanifest          # App metadata for standalone/offline install
│   └── sw.js                         # Service Worker (v2: network-first HTML, cache-first assets)
├── src/
│   ├── constants/
│   │   ├── badges.js                 # 12 collectible achievement badges & unlock rules
│   │   ├── levels.js                 # 12-level difficulty specs per game (MEMORY/FOCUS/PATTERN_LEVELS)
│   │   ├── ranks.js                  # 6 achievement ranks & star thresholds (0–108 stars)
│   │   └── theme.js                  # Pastel design tokens, games, skills, shapes & objects
│   ├── data/
│   │   └── seedData.js               # Realistic demo accounts, sessions, notes & task plans
│   ├── engines/                      # Pure JS logic (zero React/DOM dependencies)
│   │   ├── focusGameEngine.js        # Focus Quest level generator & tap evaluator
│   │   ├── memoryGameEngine.js       # Memory Challenge sequence generator & recall evaluator
│   │   ├── patternGameEngine.js      # Pattern Quest sequence generator & clue evaluator
│   │   ├── rewardEngine.js           # Unified stars, level unlocks, 6 ranks, 12 badges & suggestions
│   │   └── taskBreakdownEngine.js    # Offline rule-based task-to-steps splitter & templates
│   ├── services/
│   │   ├── authService.js            # Adapter-backed PIN auth & role route authorization
│   │   ├── soundService.js           # Offline Web Audio synthesizer + mute toggle
│   │   └── therapistService.js       # Therapist aggregations (progress over time, star/badge history)
│   ├── storage/
│   │   └── storageService.js         # Adapter-backed IndexedDB + LocalStorage persistence
│   ├── context/
│   │   └── AppContext.jsx            # Global app state, hash routing & persistence orchestration
│   ├── components/
│   │   ├── common/                   # Navbar, RoleGuard, RankProgressCard, BadgeGrid, SkillCharts, etc.
│   │   └── games/                    # MemoryGameView, FocusGameView, PatternGameView, VisualToken
│   └── pages/
│       ├── LoginPage.jsx             # Role selection, profile picker, PIN pad & demo quick-fill
│       ├── ChildDashboard.jsx        # Student home, Continue Learning, 3 game cards, rewards
│       ├── GamePlayPage.jsx          # 12-level selector -> active game -> positive celebration
│       ├── TaskHelperPage.jsx        # Task input, step breakdown, 1-step-at-a-time runner & timer
│       ├── ParentDashboard.jsx       # Child summary, skill progress, level grid, history & suggestions
│       └── TherapistDashboard.jsx    # Assigned students, charts, level controls & private/shared notes
└── tests/
    └── engines.test.mjs              # Node unit & integration tests
```

---

## 2. Learning Games, 12 Levels & Shared Reward Logic

All three games share a single progression and reward pipeline (`rewardEngine.js`), never display game-over screens, never deduct earned stars, and never award negative scores.

### Game 1: Memory Challenge (`working_memory`)
- **Objective:** Observe a sequence of friendly objects, numbers, coloured shapes, or mixed items, hide the sequence, and reproduce it in the exact left-to-right order.
- **12 Progressive Levels:**
  - Levels `1–2`: 2–3 friendly objects (`3` rounds)
  - Level `3`: 3 numbers (`3` rounds)
  - Level `4`: 3 coloured shapes (`3` rounds)
  - Levels `5–7`: 4 items across objects, numbers, and shapes (`3–4` rounds)
  - Levels `8–10`: 5 items across objects, numbers, and shapes (`4` rounds)
  - Levels `11–12`: 6–7 mixed objects, numbers, and shapes (`4` rounds)
- **Supportive UX:** Pre-round instruction screen, pauseable observe timer, **See Sequence Again**, slot removal, **Undo Last**, and side-by-side **Your Order vs. Target Order** comparison.

### Game 2: Focus Quest (`attention`)
- **Objective:** Calmly scan a grid of visual tokens and tap all targets matching the round's instruction.
- **12 Progressive Levels:**
  - Level `1`: Single object target in 6 tiles
  - Level `2`: Shape-category matching (e.g., *"Find all the Circles"* across varied colours)
  - Level `3`: Colour-category matching (e.g., *"Find all the Yellow shapes"* across varied shapes)
  - Levels `4–6`: 9–12 tiles with same-colour, same-shape, and similar object distractors
  - Levels `7–12`: 12–20 tiles with 4–6 targets and dual-feature conjunction distractors
- **Supportive UX:** Zero compulsory time pressure; includes an **Optional Pace Timer** (count-up only, off by default) and gentle guidance on non-target taps.

### Game 3: Pattern Quest (`pattern_recognition`)
- **Objective:** Identify the repeating or growing rule in a sequence of shapes, colours, and symbols to fill in the next or missing middle element.
- **12 Progressive Levels:**
  - Levels `1–2`: Alternating `ABAB` sequences (shapes and objects)
  - Levels `3–4`: `ABCABC` and `AAB` sequences
  - Levels `5–7`: Missing middle element (`AB_MISSING`, `ABC_MISSING`) and colour-cycle rules
  - Levels `8–12`: `ABBA` mirror, `AABB` twin, dual-attribute (shape + colour), growing-count, and multi-rule missing-element puzzles
- **Supportive UX:** Activity instructions, per-round prompts, and **Pattern Rule** explanations on both exploratory hints and correct answers.

### Shared Star, Unlock, Rank & Badge Rules
- **Stars (`1–3` per level, max `36` per game, `108` total):**
  - Completing a level always awards at least **1 Star** for effort.
  - Accuracy `>= 65%` awards **2 Stars** and **unlocks the next level (`Level L + 1`)**.
  - Accuracy `>= 85%` awards **3 Stars**.
  - Total stars equal the sum of `bestStars` across all `36` levels; replaying a level never reduces `bestStars`.
- **6 Shared Achievement Ranks:**
  1. **Beginner** (`0–9` stars)
  2. **Explorer** (`10–24` stars)
  3. **Learner** (`25–44` stars)
  4. **Achiever** (`45–69` stars)
  5. **Champion** (`70–89` stars)
  6. **Master** (`90–108` stars)
- **12 Collectible Badges:**
  - *First Step*, *Memory Explorer*, *Focus Finder*, *Pattern Detective*, *Challenge Explorer*, *Super Observer*, *Puzzle Master*, *Progress Builder*, *Consistency Star*, *Dedicated Learner*, *Learning Champion*, and *FocusStep Champion*.

---

## 3. FocusStep Task Helper

Located at `#/child/task-helper`, the Task Helper works 100% offline with zero external AI API calls:
- **Offline Breakdown Engine (`taskBreakdownEngine.js`):** Accepts any custom task (e.g., *"Complete mathematics homework"*) and splits comma/semicolon/`then`-separated phrases or matches rule-based study/chore templates, alongside 4 quick predefined templates.
- **One-Step-At-A-Time Runner:** Displays one focused step at a time with an **Overall Task Progress** bar, step navigation dots, and encouraging feedback after every completed step.
- **Calm Countdown Timer:** Supports `2`, `5`, `10`, and `15` minute durations with **Start Timer**, **Pause**, **Resume**, and **Reset**.
- **Local History:** Saves both in-progress plans and **Completed Task History** locally.

---

## 4. User Roles & Demonstration Credentials

FocusStep provides three separate role experiences enforced by `RoleGuard` and hash routes (`#/child`, `#/parent`, `#/therapist`):

| Role | Name | 4-Digit PIN | Capabilities |
| :--- | :--- | :--- | :--- |
| **Child** | Leo | `1234` | Play all 3 games, view unlocked levels, earn shared stars/ranks/badges, use Task Helper |
| **Child** | Maya | `2345` | Same child experience (seeded at `25` stars, *Learner* rank) |
| **Child** | Sam | `3456` | Same child experience (seeded at `4` stars, *Beginner* rank) |
| **Parent** | Elena (Leo’s Mom) | `4321` | View linked child's profile, stars, rank, skill charts, 1–12 levels, badges, activity history, shared guidance tips, and suggested next practice |
| **Therapist** | Dr. Priya Nair | `9999` | Switch across assigned children (Leo, Maya, Sam), view skill & progress-over-time charts, filter sessions, view star/badge history, assign recommended levels, toggle level locks, and manage private/shared session notes |

---

## 5. Local Data Storage & Offline Functionality

- **Dual Local Persistence (`storageService.js`):**
  - Primary asynchronous store: **IndexedDB** (`focusstep_offline_db`, object store `app_state`, key `root_state`).
  - Synchronous boot & mirror store: **`localStorage`** (`focusstep_state_v1` for app data, `focusstep_auth_session_v1` for auth session state).
- **Offline Caching (`public/sw.js` & `public/manifest.webmanifest`):**
  - Production builds register `./sw.js` (`focusstep-offline-v2`), using a network-first strategy for HTML navigation (with offline fallback to cached `./index.html`) and cache-first for static hashed assets.
  - Zero external CDN, font, or API calls are made at runtime.

---

## 6. Installation & Running Locally

### Prerequisites
- **Node.js** (v18+ recommended; verified with Node `v26.13.1` and npm `11.20.0`)

### Commands
```powershell
# 1. Navigate to the project folder
cd C:\Users\gagan\.gemini\antigravity\scratch\focusstep

# 2. Install dependencies
npm install

# 3. Run automated engine, reward, auth, and therapist unit tests
npm run test:engines

# 4. Run development server (hot reload)
npm run dev

# 5. Build and preview the production bundle (enables Service Worker)
npm run build
npm run preview
```

Then open the local URL printed by Vite (e.g., `http://localhost:4173/`). Use **Reset Demo Storage** on the login page anytime to restore the initial sample dataset.

---

## 7. Current Prototype Limitations

1. **Client-Side PIN Authentication Only:** PINs are stored in local client state and visible on the demo login page; there is no cryptographic hashing, brute-force lockout, or server-verified session token yet.
2. **Single-Device Local Persistence:** Progress, tasks, and notes live in the browser's `IndexedDB` and `localStorage` on one device and do not synchronize across devices.
3. **Unbounded Snapshot Storage:** All state is persisted as a single `root_state` JSON snapshot; long-term session growth is not yet paginated or archived.
4. **JavaScript Bundle Size:** Production JS bundle (`~773 kB`) is currently a single chunk because Recharts and role dashboards are statically imported.
5. **No Clinical Validation:** FocusStep is a student-support educational prototype and has not been clinically validated or evaluated with human participants.
