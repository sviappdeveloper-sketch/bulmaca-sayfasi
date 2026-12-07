# AGENTS.md — Bulmaca Sayfası

You are the **implementer** for this repository (Gemini in Google Antigravity, Gemini CLI or Jules). The **architect** is Claude; the owner reviews and merges.
- The plan and design decisions live in `docs/ARCHITECTURE.md`. Read it and this file before every task.
- `CLAUDE.md` is the architect's detailed handoff log (in Turkish). Read it for background; do not edit it.
- Tasks come as GitHub issues labelled `gemini-task`. Each issue has Goal, Context, Steps, Acceptance criteria and a "Do not" list. Follow them exactly.
- The owner does not write code. Your PR is reviewed by Claude before it is merged.

## What this app is
A Turkish newspaper-style puzzle app (crosswords / çengel bulmaca, word wheel and other word games). Android and iOS wrap a single web page in a WebView; it works offline.

## Stack and layout
- `public/index.html` is the whole game, but it is **generated**: never edit it by hand. Edit `tool/oyun-kaynak.html` (game source) and data files in `tool/` (`kelime-bankasi.txt`, `cengeller*.json`), then run `python3 tool/derle.py` and commit both the source and the regenerated `public/index.html`.
- `android/` — Android WebView wrapper (Java, package `com.sviapp.bulmacasayfasi`). The page is copied into `android/app/src/main/assets/www/` at build time.
- `ios/` — iOS wrapper (Swift, XcodeGen `project.yml`).
- `tool/` — build script, puzzle generator, tests, store helpers.

## How to verify your change
- `python3 tool/derle.py` must run cleanly; CI fails if `public/index.html` differs from the generator output.
- `python3 tool/test_oyun.py` (Playwright, Chromium) must pass. If you add a new game or page, add it to this test.

## Branch names that trigger CI (never use these)
- `main` — pushes touching `public/**`, `android/**` or `play-store/surum-notu.txt` build the app and **upload it to Google Play closed testing**.
- `asc-gonder*` — submits to App Store Connect.
- `testflight` — builds iOS for TestFlight.

## Hard rules (apply to every task)
- Do exactly what the GitHub issue asks. No unrelated refactors, renames, reformatting or "improvements".
- Never delete, hide or disable an existing feature unless the issue explicitly says so. The owner has repeatedly lost small details (icons, labels, settings) in past versions; preserve everything you do not need to change.
- Work on a new branch whose name starts with `gemini/` (for example `gemini/12-add-share-button`). Never push to `main` and never use any branch name listed under "Branch names that trigger CI" below.
- One issue = one branch = one pull request. Keep the diff as small as possible.
- Large single-file apps: edit only the lines you need. Never regenerate or rewrite a whole large file.
- Never touch these unless the issue explicitly asks: signing keys and keystores (`*.keystore`, `*.p12`, `*.jks`, `*.enc`), `google-services.json`, `GoogleService-Info.plist`, `firestore.rules` and other Firebase rules, `.github/workflows/**`, `codemagic.yaml`, store metadata (`app-store/`, `play-store/`, `store/`), version numbers / versionCode / build numbers, package name / bundle id.
- Never commit secrets, passwords, tokens or API keys. Never print them in logs or PR text.
- Each app is separate. Never change another app's Firebase project, package name, store settings or files.
- Developer name is always exactly "Svi App Developer". Website sviapp.com, contact iletisim@sviapp.com.
- User-facing text is Turkish unless the issue says otherwise. Keep the existing tone and terminology.
- If the task is unclear, impossible, or conflicts with `docs/ARCHITECTURE.md` or the product requirements below, do not guess: open the PR as a draft and write your question at the top of the PR description.
- Do not edit `CLAUDE.md`, `AGENTS.md`, `GEMINI.md` or `docs/ARCHITECTURE.md`. Those belong to the architect (Claude).

## Pull request format
- Title: `#<issue number>: <short summary>`
- Body: `Closes #<issue number>`, then what changed, which files, how you tested, and anything left undone or risky.
