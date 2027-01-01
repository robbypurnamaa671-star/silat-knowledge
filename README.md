# Silat Knowledge

An offline-first Android app that works as a Pencak Silat learning library and a personal training companion. It covers history, philosophy, principles, vocabulary, stances, footwork, techniques, styles and traditions, competition rules, safety, a glossary, and solo training tools.

No account, no backend, no cloud, no paid or AI APIs, no analytics. All personal data stays on the device. The Android build does not request the INTERNET permission.

## Stack

- React 19 + TypeScript, Vite 8, Tailwind CSS 4
- react-router (HashRouter, so routes work from Capacitor's local server)
- lucide-react icons
- Capacitor 8: `@capacitor/app` (Android back button), `@capacitor/splash-screen`, `@capacitor/haptics` (timer vibration), `@capacitor/filesystem` + `@capacitor/share` (backup export), core `SystemBars` (status bar style and safe areas)
- IndexedDB for structured data, localStorage for settings
- Charts and diagrams are hand-written SVG. No chart, state, form or UI library, and no TanStack.

Capacitor 8 is used on purpose: Capacitor 9's CLI needs Node 24+, and 8 is the line the other apps in this project use.

## Run and build

```bash
npm install
npm run dev            # browser preview at http://localhost:5173
npm test               # 27 unit tests (Vitest): content integrity, timer engine, search, progress/streaks/milestones, stats, validation, IndexedDB store, backup
npm run lint
npm run build          # type-check + production bundle in dist/
npm run android:sync   # build, then copy into the Android project
npm run android:open   # open in Android Studio
```

In Android Studio: wait for Gradle sync, then **Run** on a phone or emulator, or **Build > Generate Signed App Bundle / APK** for Google Play. Needs JDK 21 and Android SDK 36 (Capacitor 8 defaults: minSdk 24, target/compile 36).

Whenever you change web code or content, run `npm run android:sync` again before building in Android Studio.

Icon and splash sources are the PNGs in `resources/` (the previous SVGs are kept in `resources/old/`). After replacing them, run `npx @capacitor/assets generate --android`. The full-screen opening artwork is `public/splash.webp`, shown by `index.html` and faded out by `src/splash.ts` (Android 12+ only allows an icon in the system splash).

### End-to-end test

```bash
npm run build && npx vite preview --port 4173 &
node scripts/smoke-test.mjs http://localhost:4173/ ./screenshots
```

82 checks in a phone-sized Chrome window: onboarding, every bottom-nav tab, every dashboard quick action, every More menu item, lessons and completion (and undo), stance diagrams, favorites without duplicates, collections, notes (validation, create, link, edit, delete, undo), technique filters (category, difficulty, search, empty state), stances and footwork tabs, glossary search with spelling variants, global search with filters, notes in search and suggestions, session builder validation, running a session (countdown, pause, auto-advance, reps step, completion, saving with notes), an interrupted timer resumed after a reload and saved as partial, history chart from stored data, templates, milestones, JSON backup export, invalid backup rejection, clear all, restore, safety copies, persistence across reload, dark theme, no horizontal overflow at 320/412/768 px, no external requests and no console errors.

## Features

Bottom navigation: **Home, Learn, Techniques, Training, More**. More holds Silat Styles, History and Culture, Philosophy, Competition Rules, Glossary, Favorites, Personal Notes, Learning Progress, Safety Guide, Settings, plus Sources and Training history.

- **Home**: greeting (optional name), daily tip, continue learning, quick actions (Explore Techniques, Learn Silat Basics, Browse Silat History, Start Training, Open Glossary, View Favorites), featured technique, learning progress ring and streak, weekly training vs. goal with a 7-day chart, recently viewed, saved favorites, recommendations, recommended categories.
- **Learn**: Silat Fundamentals path in three parts (Introduction 8 lessons, Basic principles 11, Vocabulary 13). Each lesson has an explanation, important concepts, practical notes, common beginner mistakes, related lessons, sources and a review date. Also links to stances, footwork, history and culture, philosophy, styles, competition and safety.
- **Techniques**: tabs for Techniques (defensive, hand, leg, sweeps and takedown concepts, forms; 26 pages), Stances (7) and Footwork (8). Search, category and difficulty filters. Each page has category, description, purpose, difficulty, principles, safety considerations, common mistakes, practice notes, related content, a practice-mode label and a diagram or a clearly labelled "no illustration" placeholder. 15 schematic SVG diagrams for stances, steps, patterns and distance.
- **Training**: custom sessions (name, category, exercises with time or reps, sets, rest interval, difficulty, notes; reorder; duplicate), three starter templates, an exercise library of 34 solo exercises in 10 training categories, a guided session runner and a simple interval timer (countdown, rest, round counter, start/pause, reset, skip, sound and vibration alerts, last-3-seconds beeps, screen kept awake where supported), history with 7-day, 30-day and 6-month charts, frequency, most practised exercises, editable entry notes and delete with undo.
- **Styles** (12 profiles), **History & Culture** (5), **Philosophy** (11 values + 4 training-tradition pages), **Competition** (10), **Safety** (9).
- **Glossary**: 51 terms with alternative spellings, short and detailed definitions, category, related terms and links to lessons. A–Z or by category, instant search, saved-terms filter.
- **Favorites and collections**: star any page or term; custom collections; search saved content.
- **Personal notes**: learning notes and training observations, linked to a lesson, technique, term, session or training entry.
- **Learning progress**: overall and per-category completion, in-progress and completed lists, recently viewed, learning streak (current and best) and 10 milestones.
- **Search**: across all content, glossary and personal notes; word-start matching, hyphen/accent-insensitive ("kuda kuda" finds "Kuda-kuda"), suggestions, category filters with counts, recent searches, popular topics, recently viewed and tag-based recommendations.
- **Settings**: name, system/light/dark theme, timer sound and vibration with a test button, weekly training goal (1–6), JSON backup export and restore, automatic safety copies before restore or clear, clear all data.

## Content principles

- 159 content pages, 51 glossary terms and 15 references in `src/content/`, separate from the UI. Each item has id, kind, category, title, summary, sections, difficulty, tags, related ids, optional diagram/image, scope label, practice mode, source ids and a last-reviewed date. A unit test checks that every related id, source, category, diagram and tip link resolves.
- Every page is labelled **General explanation**, **School / style specific**, **Competition rules** or **History & culture**.
- Style profiles give founders and dates only where sources agree (for example Perisai Diri, 2 July 1955, Surabaya; Tapak Suci, 31 July 1963, Yogyakarta; PSHT, 1922, Madiun) and say when an origin rests on oral tradition (Cimande, Merpati Putih's earlier lineage). They state that the listed traditions and organizations do not share one lineage or technical system.
- No school's jurus, pledges or rituals are reproduced or invented.
- Competition pages name PERSILAT and IPSI, note the 2022 PERSILAT rules revision, give only long-standing general concepts, and tell users to check the edition used by their event.
- Sweeps, takedowns and locks are "Educational reference only" or "Supervised partner practice only". No medical advice. Milestones are explicitly not ranks, belts or certifications. Training copy encourages moderate sessions and rest days.

## Data and storage

- IndexedDB database `silat-knowledge`: one object store per collection (`progress`, `favorites`, `notes`, `collections`, `sessions`, `logs`, `activity`) plus `snapshots` (5 safety copies) and `meta`. Upgrades only add stores, so updates never drop data. A localStorage fallback keeps the app usable if IndexedDB is unavailable.
- Every record is validated on load and on restore (`src/lib/validate.ts`); damaged records are skipped and counted.
- The running timer is stored in localStorage with wall-clock timestamps, so it stays correct in the background and can be resumed, saved as partial or discarded after the app is closed.
- Android Auto Backup is left on (it includes the WebView's IndexedDB).

## Project layout

```
src/content/      bundled educational content, glossary, sources, tips (no UI code)
src/lib/          types, IndexedDB, store, validation/backup, search, progress, stats, timer engine, alerts
src/components/   UI kit, diagrams, chart, shared bits
src/pages/        screens
src/test/         Vitest unit tests
scripts/          end-to-end smoke test (Playwright + Chrome)
android/          Capacitor Android project
resources/        icon and splash sources
```
