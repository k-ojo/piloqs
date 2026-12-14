# C++ Data Structures Mastery

A React + Vite examination portal for 100 practical C++ data-structure MCQs. The public site delivers official examination questions without answer keys; grading and result storage run through Supabase Edge Functions.

## What is included

- Five timed examination papers, 20 questions each.
- Candidate check-in using name, optional student ID and a paper-specific access code.
- Server-issued attempts and server-enforced expiry.
- Server-side grading; answer keys and explanations are not included in the candidate-facing frontend bundle.
- Instructor sign-in and protected cloud results dashboard.
- CSV/JSON-compatible results export (JSON file).
- Responsive black, espresso-brown and warm-paper interface.

## Practice mode

Untimed questions with instant feedback, read from `src/practice-questions.json` (same format as `private/questions.json`). Everything in that file, answers included, is public on the deployed site.

## Local development

1. Install Node.js 20 or later.
2. Extract the project.
3. Run `npm install`.
4. Copy `.env.example` to `.env.local` and set the Supabase URL and publishable/anon key.
5. Run `npm run dev`.

Without Supabase configuration, the site can be previewed but official examination starts are intentionally disabled.

## Secure setup and hosting

Follow `supabase/BACKEND_SETUP.md` in order. It covers the database, private question import, exam codes, instructor authorization, Edge Function deployment, environment variables and a pre-launch test checklist.

**Important:** `private/questions.json` contains correct answers and explanations. It is included in this project archive so the instructor can seed Supabase. It is listed in `.gitignore`; do not commit it or the service-role key to a public GitHub repository. The site build does not import or bundle this private file. Use a private repository if you choose to version-control the complete project.

## Exam integrity limits

This is a secure online assessment workflow, not remote proctoring. It cannot prevent use of a second device, screenshots or outside assistance. Candidate identity is self-declared, and this version does not support resume-after-disconnection. For consequential examinations, use supervised invigilation and institutional identity checks.

## Publish the website (Vercel)

1. Complete the Supabase setup and test the Edge Functions first.
2. Keep the repository **private** because the full project archive contains the private question seed file. The `.gitignore` excludes `private/questions.json`; do not force-add it.
3. Push the frontend project to a private GitHub repository.
4. Import that repository into Vercel. Select **Vite**, build command `npm run build`, output directory `dist`.
5. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel → Project → Settings → Environment Variables.
6. Deploy, then test an exam from a separate browser/device and verify the instructor dashboard can see the attempt.

The service-role key is used only for the private question-seeding command and Supabase Edge Functions. It must never be added to Vercel frontend variables.
