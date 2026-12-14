-- C++ Data Structures Mastery: secure Supabase schema
create extension if not exists pgcrypto;

create table if not exists public.instructors (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Instructor',
  created_at timestamptz not null default now()
);

create table if not exists public.questions (
  id bigint primary key,
  topic text not null,
  difficulty text not null check (difficulty in ('Easy','Medium','Hard')),
  code text,
  prompt text not null,
  options jsonb not null check (jsonb_typeof(options) = 'array' and jsonb_array_length(options)=4),
  answer integer not null check (answer between 0 and 3),
  explanation text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.exams (
  id text primary key,
  name text not null,
  question_ids bigint[] not null,
  duration_minutes integer not null default 30 check (duration_minutes between 1 and 240),
  pass_mark integer not null default 70 check (pass_mark between 0 and 100),
  access_code text not null,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.attempts (
  id uuid primary key default gen_random_uuid(),
  exam_id text not null references public.exams(id),
  student_name text not null,
  student_code text,
  started_at timestamptz not null default now(),
  expires_at timestamptz not null,
  submitted_at timestamptz,
  answers jsonb,
  score integer,
  total integer,
  percent integer,
  passed boolean,
  mode text not null default 'exam' check (mode in ('exam','learning')),
  status text not null default 'started' check (status in ('started','submitted','expired'))
);

create index if not exists attempts_exam_id_idx on public.attempts(exam_id);
create index if not exists attempts_submitted_at_idx on public.attempts(submitted_at desc);

alter table public.instructors enable row level security;
alter table public.questions enable row level security;
alter table public.exams enable row level security;
alter table public.attempts enable row level security;

drop policy if exists "instructors read own profile" on public.instructors;
create policy "instructors read own profile" on public.instructors
for select to authenticated using (user_id = auth.uid());

drop policy if exists "instructors manage questions" on public.questions;
create policy "instructors manage questions" on public.questions
for all to authenticated
using (exists(select 1 from public.instructors i where i.user_id=auth.uid()))
with check (exists(select 1 from public.instructors i where i.user_id=auth.uid()));

drop policy if exists "instructors manage exams" on public.exams;
create policy "instructors manage exams" on public.exams
for all to authenticated
using (exists(select 1 from public.instructors i where i.user_id=auth.uid()))
with check (exists(select 1 from public.instructors i where i.user_id=auth.uid()));

drop policy if exists "instructors read attempts" on public.attempts;
create policy "instructors read attempts" on public.attempts
for select to authenticated
using (exists(select 1 from public.instructors i where i.user_id=auth.uid()));

-- No anon/authenticated table access to answer keys, exam access codes, or attempts.
revoke all on public.questions from anon, authenticated;
revoke all on public.exams from anon, authenticated;
revoke all on public.attempts from anon, authenticated;
grant select, insert, update, delete on public.questions to authenticated;
grant select, insert, update, delete on public.exams to authenticated;
grant select on public.attempts to authenticated;

-- Seed exam definitions. Set access codes privately in the Supabase SQL editor
-- before publishing. Replace the sample codes before sharing the site.
insert into public.exams(id,name,question_ids,duration_minutes,pass_mark,access_code,is_published)
values
('set-1','Fundamentals & Code Tracing',array(select generate_series(1,20)::bigint),30,70,'REPLACE-BEFORE-PUBLISH-SET-1',false),
('set-2','Linked Lists, Stacks & Queues',array(select generate_series(21,40)::bigint),30,70,'REPLACE-BEFORE-PUBLISH-SET-2',false),
('set-3','Trees, Heaps, Graphs & Hashing',array(select generate_series(41,60)::bigint),30,70,'REPLACE-BEFORE-PUBLISH-SET-3',false),
('set-4','Searching, Sorting & Recursion',array(select generate_series(61,80)::bigint),30,70,'REPLACE-BEFORE-PUBLISH-SET-4',false),
('set-5','Debugging, STL & Advanced C++',array(select generate_series(81,100)::bigint),30,70,'REPLACE-BEFORE-PUBLISH-SET-5',false)
on conflict (id) do nothing;

-- Import the private question bank from private/questions.json using the provided seed script:
-- npm run seed:questions (see README for instructions).
