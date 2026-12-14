# Secure examination deployment (Supabase)

This project now has two separate paths:

- **Practice:** browser-only learning using the public starter question bank, including answers and explanations.
- **Official examinations:** candidate identity + exam access code, server-issued attempt, server-controlled timer/expiry, server-side grading, and instructor-only cloud results. The official exam frontend does not import the answer-key file.

> This is a secure online assessment workflow, not a full proctoring system. It cannot prevent a candidate from using another device, taking screenshots, or consulting outside resources. For high-stakes examinations, use supervised invigilation and your institution's identity/assessment policy.

## 1. Create the Supabase project

Create a project at https://supabase.com. In the SQL Editor, run `supabase/schema.sql`.

## 2. Replace all sample access codes before publishing

The schema creates five unpublished exam records. Replace each placeholder with a unique, privately distributed code and then publish the papers:

```sql
update public.exams set access_code='YOUR-UNIQUE-LONG-CODE-1', is_published=true where id='set-1';
update public.exams set access_code='YOUR-UNIQUE-LONG-CODE-2', is_published=true where id='set-2';
update public.exams set access_code='YOUR-UNIQUE-LONG-CODE-3', is_published=true where id='set-3';
update public.exams set access_code='YOUR-UNIQUE-LONG-CODE-4', is_published=true where id='set-4';
update public.exams set access_code='YOUR-UNIQUE-LONG-CODE-5', is_published=true where id='set-5';
```

Never share these codes in the public website or source repository. Disable a paper by setting `is_published=false`.

## 3. Import the 100 starter questions

From the project directory:

```bash
npm install
SUPABASE_URL="https://YOUR_PROJECT.supabase.co" SUPABASE_SERVICE_ROLE_KEY="YOUR_SERVICE_ROLE_KEY" npm run seed:questions
```

PowerShell:

```powershell
$env:SUPABASE_URL="https://YOUR_PROJECT.supabase.co"
$env:SUPABASE_SERVICE_ROLE_KEY="YOUR_SERVICE_ROLE_KEY"
npm run seed:questions
```

The service-role key is a secret. Keep it in a private terminal or trusted server environment only. Never put it in `.env.local`, GitHub, hosting frontend environment variables, or any variable prefixed `VITE_`.

## 4. Create an instructor account and grant access

In Supabase → Authentication → Users, create the instructor account. Copy its UUID and run:

```sql
insert into public.instructors(user_id,display_name)
values ('YOUR-AUTH-USER-UUID','Instructor');
```

An ordinary Supabase account is not automatically an instructor. Only UUIDs registered in `public.instructors` can retrieve results.

## 5. Deploy the Edge Functions

Install the Supabase CLI, then:

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase functions deploy start-exam --no-verify-jwt
supabase functions deploy submit-exam --no-verify-jwt
supabase functions deploy instructor-results
```

The hosted Edge Functions receive `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` from Supabase. Do not expose the service-role key to the browser.

## 6. Configure the website

Create `.env.local` (or add the two values in your hosting provider's project settings):

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

Only the project URL and publishable/anon key belong in the frontend. Rebuild and redeploy after setting them.

## 7. Test before using with candidates

Use a separate test candidate and test instructor account. Verify all of the following:

1. A wrong access code is rejected and creates no attempt.
2. An unpublished exam cannot be started.
3. A valid code starts the correct paper and the candidate response contains no `answer` or `explanation` fields.
4. The timer reaches zero and submits automatically; a manual submission also works.
5. Refreshing or trying to submit the same attempt again does not create a second result.
6. An ordinary signed-in account cannot read instructor results.
7. The approved instructor can see submissions from another device/browser and export them.
8. The database has all 100 questions and the five exam papers reference the intended question IDs.
9. Access codes are not present in source code, deployment logs, screenshots, or public messages.

## Operational limitations and exam policy

- Candidate identity is self-declared; this build does not verify official student IDs.
- It is not proctored and cannot guarantee that candidates do not use external assistance.
- A browser/network failure can interrupt the candidate's session. The server still enforces the expiry time; there is no candidate resume workflow in this version.
- Use a unique access code per sitting or cohort and disable/publish papers from the Supabase SQL editor.
- For consequential examinations, run a pilot, use supervised invigilation, publish clear rules, and keep an independent institutional record of results.
