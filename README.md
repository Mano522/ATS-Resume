# ResumeLens — ATS Resume Scanner (Qwen2.5-VL + 24-Category Dataset)

An ATS Resume Scanner & Analyzer built with Next.js App Router, React, Tailwind CSS, Recharts, React-PDF, local **Ollama `qwen2.5vl:3b`**, and a **2,483-resume, 24-category dataset** (`archive (2)`).

## Firebase Authentication Setup

The app uses Firebase Authentication for email/password registration, sign-in, password reset, and sign-out. Firebase ID tokens are verified on the server for the app's API routes. Resume scan history remains in browser storage and is separated by Firebase user; it is not synchronized to Firebase.

1. In the [Firebase Console](https://console.firebase.google.com/), create a project and register a **Web app**.
2. Open **Authentication → Sign-in method** and enable **Email/Password**. Under **Authentication → Settings → Authorized domains**, ensure `localhost` and your deployed domain are listed.
3. In **Project settings → General → Your apps**, copy the Web app config values for API key, Auth domain, Project ID, and App ID.
4. The server verifies Firebase ID tokens using the project ID and Google's public signing certificates; no service-account private key is needed for this verification.
5. From the repository root, copy `.env.example` to `.env.local`, then fill in the Firebase values:
   ```bash
   cp .env.example .env.local
   ```
   Set `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, and `NEXT_PUBLIC_FIREBASE_APP_ID` from the web app config. Set `FIREBASE_ADMIN_PROJECT_ID` to the same Project ID. The server can also use `NEXT_PUBLIC_FIREBASE_PROJECT_ID` if the server-specific variable is omitted.
6. Restart the Next.js server after changing `.env.local`. Open `/auth`, create an account, sign out, sign in again, and test **Forgot password?**. The protected app APIs require valid Firebase ID tokens and outbound access to Google's public signing certificates.
7. When deploying, add the same variables to the hosting provider's environment settings. Do not upload or commit `.env.local`.

If sign-up is blocked, confirm Email/Password is enabled, the web config and Admin credentials belong to the same Firebase project, and the current host is an authorized domain.

## Netlify Secret Scanning

Secret scanning remains enabled. `netlify.toml` excludes only the Ollama model name and endpoint, the Firebase project ID used for token verification, and the Firebase Web app configuration that Next.js bundles into the browser. The Firebase Web API key must be restricted to Firebase APIs. Never use these excluded variables for credentials, including credentials embedded in the Ollama URL, or add private keys or tokens to the exclusion list.

Keep `.env.example` free of real values. The commented Ollama settings are optional for local development: uncomment them in `.env.local` only to override the app defaults.

## Accuracy

Authentication does not have a meaningful model “accuracy” score: Firebase verifies credentials and issues signed ID tokens, while this app verifies those tokens before serving protected API routes. Resume-scoring accuracy is a separate question; the repository does not provide a labeled holdout test set or measured accuracy result, so no defensible percentage can be claimed from this change.

## Quick Start (Windows)

1. Ensure [Ollama](https://ollama.com/) is installed and `qwen2.5vl:3b` is pulled:
   ```bash
   ollama pull qwen2.5vl:3b
   ```
2. Double-click `start-app.bat` (or run in PowerShell):
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\start-app.ps1
   ```
   Or start manually:
   ```bash
   ollama serve
   npm install
   npm run dev
   ```
3. Complete the Firebase setup above and open [http://localhost:3000](http://localhost:3000). Authentication must be configured before using the protected app.

## Features

- **Text & Vision Resume Scanning (`qwen2.5vl:3b`)**: Upload text-based PDFs, scanned image PDFs (automatic Vision OCR), PNG/JPG/WEBP resume images, or TXT resumes.
- **24-Category Dataset Benchmarking (`archive (2)/Resume/Resume.csv`)**: Automatically classifies resumes across all 24 job categories (`ACCOUNTANT`, `APPAREL`, `ENGINEERING`, `INFORMATION-TECHNOLOGY`, etc.) using TF-IDF & extracted skill profiles from 2,483 resumes, and lets you test real dataset samples in one click.
- **ATS & Line-by-Line Review**: Scores Structure, Readability, Experience, Projects, Skills, and ATS compatibility; highlights line-specific improvements and rewrites.
- **Qwen2.5-VL Career Tools**: Tailored bullet rewrites (`Improve`), grounded Cover Letter generator, resume-specific Interview Prep, PDF report export, and interactive `Ask ResumeLens` chat.

## Regenerating the Dataset Index

```bash
python scripts/build_dataset_index.py --csv "C:\Users\soudr\Downloads\archive (2)\Resume\Resume.csv"
```

## API Routes

All routes below require a Firebase ID token in the `Authorization: Bearer <token>` header.

- `GET /api/health` — Live Ollama `qwen2.5vl:3b` & dataset status
- `GET /api/dashboard` — Dashboard summary
- `GET /api/dataset` — 24 category benchmarks and sample resumes
- `POST /api/analyze` — Multimodal / text resume scanning & Qwen2.5-VL analysis
- `POST /api/chat` — Resume-grounded Qwen2.5-VL Q&A
- `POST /api/cover-letter` — Resume-grounded Qwen2.5-VL cover letter generation

## Verification Commands

```bash
npm run lint
npm run build
```
