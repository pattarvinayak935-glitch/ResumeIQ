-- ============================================================================
-- ResumeIQ PostgreSQL Database Schema for Supabase
-- Run this SQL once in Supabase Dashboard -> SQL Editor -> New Query -> Run
-- ============================================================================

-- 1. Users table (stores registered usernames and SHA-256 hashed passwords)
create table if not exists public.app_users (
  id uuid primary key default gen_random_uuid(),
  username text unique not null,
  password_hash text not null,
  full_name text not null default 'Student User',
  email text not null default '',
  created_at timestamptz not null default now()
);

-- 2. Resume Analyses table (stores every analysis linked to a user row)
create table if not exists public.resume_analyses (
  id text primary key,
  user_id uuid references public.app_users(id) on delete cascade,
  username text not null default 'guest',
  job_title text not null,
  company text default '',
  file_name text default 'Uploaded Resume',
  match_score integer not null,
  match_label text not null,
  match_tier text not null,
  match_summary text default '',
  required_skill_count integer not null default 0,
  matched_skills jsonb not null default '[]'::jsonb,
  missing_skills jsonb not null default '[]'::jsonb,
  preferred_matched_skills jsonb not null default '[]'::jsonb,
  preferred_missing_skills jsonb not null default '[]'::jsonb,
  additional_skills jsonb not null default '[]'::jsonb,
  strengths jsonb not null default '[]'::jsonb,
  recommendations jsonb not null default '[]'::jsonb,
  word_count integer not null default 0,
  analyzed_at timestamptz not null default now()
);

-- Index for fast per-user history queries
create index if not exists idx_resume_analyses_user_id
  on public.resume_analyses(user_id, analyzed_at desc);

-- Enable Row Level Security with open demo policies for client anon key access
alter table public.app_users enable row level security;
alter table public.resume_analyses enable row level security;

drop policy if exists "ResumeIQ demo access app_users" on public.app_users;
create policy "ResumeIQ demo access app_users"
  on public.app_users
  for all
  using (true)
  with check (true);

drop policy if exists "ResumeIQ demo access resume_analyses" on public.resume_analyses;
create policy "ResumeIQ demo access resume_analyses"
  on public.resume_analyses
  for all
  using (true)
  with check (true);
