# AI-Based Mock Interview System

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Render-46E3B7?logo=render&logoColor=white)](https://ai-based-mock-interview-system-2.onrender.com)

**Live URL:** [https://ai-based-mock-interview-system-2.onrender.com](https://ai-based-mock-interview-system-2.onrender.com)

A full-stack web application that simulates technical mock interviews using AI. Users can create tailored interview sessions based on job role, tech stack/description, and experience level, practice answering questions with webcam and speech-to-text recording, and review AI-generated feedback and ratings.

## Features

- **Authentication:** Secure sign-in and sign-up powered by **Clerk**, protecting all `/main` interview routes via middleware.
- **Custom Mock Interviews:** Create interviews tailored to a job position, job description, and years of experience.
- **AI Question Generation:** Generates technical interview questions in structured JSON format using **Google Gemini** (`gemini-2.5-flash`).
- **Webcam & Speech-to-Text:** Optional live webcam preview (`react-webcam`) and microphone transcription (`react-hook-speech-to-text`) during practice sessions.
- **AI Feedback & Ratings:** Evaluates submitted answers with a rating (0–5), constructive feedback, and an ideal model answer (with a keyword-based heuristic fallback if the model response is unavailable).
- **Persistent History & Results:** Stores interviews and answers in **Neon PostgreSQL** via **Drizzle ORM** so users can revisit past sessions and results.

## Tech Stack

- **Framework:** Next.js 14 (App Router), React 18, TypeScript
- **Styling & UI:** Tailwind CSS, Radix UI, Lucide React, Sonner
- **Authentication:** Clerk (`@clerk/nextjs` v5)
- **AI:** Google Gemini (`@google/generative-ai`)
- **Database:** Neon PostgreSQL (`@neondatabase/serverless`) with Drizzle ORM
- **Media:** `react-webcam`, `react-hook-speech-to-text`
- **Testing:** Vitest

## Prerequisites

- **Node.js** 18+ (20 LTS recommended)
- A **Neon** PostgreSQL database
- A **Clerk** account and application
- A **Google Gemini** API key

## Getting Started

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Ananya123123/AI-based-mock-interview-system.git
   cd AI-based-mock-interview-system
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**

   Create a `.env.local` file in the project root with the following variables:

   ```env
   # Clerk Authentication
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
   CLERK_SECRET_KEY=your_clerk_secret_key

   # Google Gemini AI
   GEMINI_API_KEY=your_gemini_api_key

   # Neon PostgreSQL (Drizzle)
   NEXT_PUBLIC_DRIZZLE_DATABASE=your_neon_postgresql_connection_string

   # Optional
   NEXT_PUBLIC_REQUEST_QUESTIONS=5
   DEBUG_AI_LOGS=false
   ```

   > `.env.local` is ignored by `.gitignore` and must never be committed.

4. **Push the database schema:**
   ```bash
   npm run db:push
   ```

5. **Run the development server:**
   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the production application |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm run db:push` | Push Drizzle schema (`utils/schema.ts`) to PostgreSQL |
| `npm run db:studio` | Open Drizzle Studio to inspect database tables |
| `npm test` | Run unit tests with Vitest |

## Project Structure

```text
├── actions/                  # Server actions (e.g. getInterviews)
├── app/
│   ├── (auth)/               # Clerk sign-in & sign-up routes
│   ├── actions/              # Interview creation server action
│   ├── api/                  # REST API routes (interviews, answers, feedback, debug)
│   ├── generateAnswers/      # Answer generation route handler
│   ├── main/                 # Protected dashboard, interview start & result pages
│   ├── layout.tsx            # Root layout with ClerkProvider & Header
│   └── page.tsx              # Landing page
├── components/
│   ├── landing/              # Landing page UI
│   ├── main/                 # Dashboard & question section components
│   ├── ui/                   # Reusable UI components
│   ├── Header.tsx
│   ├── LoadingOverlay.tsx
│   ├── Recording.tsx         # Speech-to-text recording component
│   └── WebcamComponent.tsx
├── contexts/                 # React context providers
├── lib/                      # Client hooks and shared helpers
├── utils/
│   ├── db.js                 # Neon + Drizzle DB client
│   ├── schema.ts             # mockInterview & answer table definitions
│   ├── GeminiAi.ts           # Gemini question generator
│   ├── parseAIResponse.ts    # Robust AI JSON parser (+ Vitest test)
│   └── chatSession.ts        # Mock chat session helper
├── drizzle.config.ts         # Drizzle Kit configuration
├── middleware.ts             # Clerk route protection for /main(.*)
└── next.config.mjs
```

## Database Schema

Defined in `utils/schema.ts`:

- **`mockInterview`**: `id`, `jsonMockResp`, `jobPosition`, `jobDescription`, `jobExperience`, `createdBy`, `createdAt`, `mockId`
- **`answer`**: `id`, `mockIdRef` (`mockId`), `question`, `correctAns`, `userAnswer` (`answer`), `feedback`, `userEmail`, `rating`, `createdAt`

## Deployment on Render

1. Push the repository to GitHub.
2. In [Render](https://render.com), click **New + → Web Service** and select this repository.
3. Use these settings:
   - **Runtime:** `Node`
   - **Branch:** `main`
   - **Root Directory:** *(leave blank if `package.json` is at the repo root; otherwise `AI-mock-interview`)*
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm run start`
4. Add the required environment variables under **Environment**:
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - `CLERK_SECRET_KEY`
   - `GEMINI_API_KEY`
   - `NEXT_PUBLIC_DRIZZLE_DATABASE`
   - *(Optional)* `NEXT_PUBLIC_REQUEST_QUESTIONS`, `DEBUG_AI_LOGS`
5. Click **Create Web Service**.
6. After deployment, add your Render URL (`https://<your-service>.onrender.com`) to your **Clerk** application's allowed origins / redirect URLs if needed.

> Because Next.js embeds `NEXT_PUBLIC_*` variables at build time, trigger **Manual Deploy → Clear build cache & deploy** whenever you change them on Render.

## Notes

- **Feedback route:** `app/api/feedback/route.ts` calls the Gemini REST endpoint (`gemini-1.5-flash`) with `Authorization: Bearer $GEMINI_API_KEY` and falls back to a local heuristic evaluator if no usable JSON is returned.
- **Camera & microphone permissions:** Require HTTPS in production (provided automatically by Render).
