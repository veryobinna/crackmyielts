# CrackMyIELTS

CrackMyIELTS is an IELTS prep app built with Next.js. The current product scope is intentionally narrow: General Training writing practice with AI scoring, a public access flow, and a dashboard shell for future modules.

This repo is not a full IELTS platform yet. Writing is the only implemented practice module. Reading, Listening, Speaking, and Exam Mode are currently placeholder screens marked as coming soon.

## Current MVP

What works today:

- General Training writing only
- Task 1 letter prompts and Task 2 essay prompts
- timed writing editor with word count
- AI scoring with Gemini
- rubric-based feedback across:
  - Task Response
  - Coherence and Cohesion
  - Lexical Resource
  - Grammatical Range and Accuracy
- corrected version and inline correction highlights
- public access flow at `/demo`
- authenticated dashboard flow with Google sign-in
- dark mode toggle

What is intentionally not implemented yet:

- Academic writing
- Reading
- Listening
- Speaking
- Exam mode
- persistent submission history as part of the live scoring path

## Product Flow

There are two ways to use the app:

1. Public flow
   - start at `/demo`
   - go into the writing selector
   - choose General Training Task 1 or Task 2
   - write and submit without signing in

2. Signed-in flow
   - authenticate with Google
   - access the dashboard at `/app`
   - open the writing practice module

## How Scoring Works

The writing scorer is implemented in [`app/api/writing/score/route.ts`](./app/api/writing/score/route.ts).

The client sends:

- the essay
- exam type
- task type
- the actual prompt context shown to the user

That prompt context matters because Task Response should be evaluated against the exact question, not just against a generic task label.

The backend currently uses a staged scoring flow:

1. validate and normalize the request
2. call Gemini for combined rubric analysis
3. synthesize the final IELTS-style response
4. call Gemini again for corrected text and inline markup
5. stream progress back to the client

The route streams newline-delimited JSON events so the UI can show progress during evaluation instead of waiting for a single blocking response.


## Tech Stack

- Next.js 15
- React 19
- TypeScript
- Tailwind CSS
- Prisma
- PostgreSQL
- NextAuth
- Gemini API via `@google/generative-ai`


## Setup

### Prerequisites

- Node 20
- PostgreSQL
- a Google OAuth app
- a Gemini API key

### Environment Variables

Create a `.env` file with at least:

```env
DATABASE_URL=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash
```

`GEMINI_MODEL` is optional. The app defaults to `gemini-2.5-flash`.

### Install And Run

```bash
npm install
npx prisma generate
npx prisma db push
npm run dev
```

Open `http://localhost:3000`.

## Notes On Auth

The signed-in dashboard uses Google-only authentication through NextAuth.

The public `/demo` flow exists as a lower-friction way to access the writing experience without requiring authentication.

## Known Limitations

- free-tier Gemini quota can be exhausted quickly under repeated usage
- scoring quality depends on model behavior and prompt compliance
- some placeholder dashboard routes have caused intermittent Next.js page-data build issues even though the files exist
- submission persistence is modeled in Prisma but is currently de-emphasized in the live MVP flow

## Tradeoffs

This version makes a few deliberate product and engineering tradeoffs:

- General Training only
  - Academic Task 1 needs charts/graphs and would have been misleading to fake
- public access alongside auth
  - lowers friction while still keeping an authenticated dashboard path
- streamed progress over single-response waiting
  - better user feedback during AI scoring
- narrower MVP over broad unfinished scope
  - better to show one working module than many broken ones

## Roadmap

Likely next steps:

- stabilize the build issue around placeholder routes
- add tests around the writing scoring flow
- improve reliability and cost control for Gemini requests
- persist writing attempts and feedback history
- add richer prompt sets and stronger correction highlighting
- expand into other IELTS modules when they are real, not placeholder
