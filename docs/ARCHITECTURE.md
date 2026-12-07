# Architecture — Bulmaca Sayfası

> Owned by the architect (Claude). Implementers (Gemini / Jules) read this, but do not edit it.
> Detailed history and current state: `CLAUDE.md` (Turkish).

## Purpose
Newspaper-style Turkish puzzles in one offline app, free with ads.

## Platforms and technology
- Web: one generated HTML file (HTML/CSS/vanilla JS).
- Android: Java WebView wrapper, Firebase Crashlytics.
- iOS: Swift WebView wrapper (XcodeGen), Firebase Crashlytics.
- Backend: Firebase (profile / online features).

## Repository layout
- `tool/oyun-kaynak.html` → source of the game UI and logic.
- `tool/kelime-bankasi.txt`, `tool/cengeller*.json` → word bank and pre-generated crosswords.
- `tool/derle.py` → assembles `public/index.html`.
- `public/` → generated web app, `sw.js`, manifest, privacy page.
- `android/`, `ios/` → native wrappers.
- `app-store/`, `play-store/` → store listings and release notes.

## Data and backend
- Firebase project for profiles and online features; web key injected by `derle.py` from `tool/firebase-web-key.txt`.
- JS errors are kept on device (`localStorage bm_hatalar`) and sent to Crashlytics through the native bridge (`logErr`).

## Build and release
- GitHub Actions `apk.yml`: on `main`, regenerates and tests the page, builds APK/AAB and uploads to Play closed testing.
- iOS through `ios-testflight.yml` and `asc-gonder.yml`.
- Version numbers are bumped only in dedicated release changes, by the architect.

## Product requirements (must not regress)
- Crosswords have no empty cells; every letter belongs to at least one word; each clue box holds 1–2 clues.
- The game must work offline.
- All existing games and pages stay available.

## Decisions
- Single generated HTML file instead of a framework: simple, offline, shared by Android, iOS and web.
- Builds run on free GitHub Actions (the repository is public).

## Workflow: architect → implementer
1. The owner tells Claude what they want (in Turkish).
2. Claude updates this file if the design changes and opens small GitHub issues labelled `gemini-task` (in English).
3. The owner asks Jules / Gemini to implement an issue. The implementer works on a `gemini/...` branch and opens a pull request.
4. Claude reviews the PR against the issue, `AGENTS.md` and this file. The owner merges only after review.
5. Merging to `main` may start builds or store uploads (see "Build and release"); version bumps and releases are done deliberately, not inside feature PRs.
