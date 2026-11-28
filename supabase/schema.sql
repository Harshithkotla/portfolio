-- ============================================================================
-- HARSHITH KOTLA PORTFOLIO - SUPABASE POSTGRESQL SCHEMA & RLS POLICIES
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Projects Table
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  short_description text not null,
  detailed_description text not null default '',
  technologies text[] not null default '{}',
  category text not null check (
    category in (
      'Full-Stack Development',
      'AI-Powered Application',
      'Frontend Development',
      'Other Web Applications'
    )
  ),
  github_url text not null default '',
  live_url text not null default '',
  thumbnail_url text not null default '',
  key_features text[] not null default '{}',
  project_date text not null default '',
  status text not null default 'published' check (status in ('published', 'draft')),
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_projects_status_order
  on public.projects (status, display_order asc, created_at desc);

-- Auto-update updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
before update on public.projects
for each row
execute function public.set_updated_at();

-- 2. Resume Metadata Table
create table if not exists public.resume_metadata (
  id integer primary key default 1 check (id = 1),
  version integer not null default 1,
  status text not null default 'pending' check (status in ('ready', 'pending', 'error')),
  project_count integer not null default 0,
  storage_path text not null default 'resume/Harshith_Kotla_Resume.pdf',
  last_generated_at timestamptz,
  last_error text not null default '',
  updated_at timestamptz not null default now()
);

insert into public.resume_metadata (id, version, status, project_count)
values (1, 1, 'pending', 0)
on conflict (id) do nothing;

-- 3. Row Level Security (RLS)
alter table public.projects enable row level security;
alter table public.resume_metadata enable row level security;

-- Public read access ONLY to published projects
drop policy if exists "Public can read published projects" on public.projects;
create policy "Public can read published projects"
  on public.projects
  for select
  to anon, authenticated
  using (status = 'published');

-- Public read access to resume metadata
drop policy if exists "Public can read resume metadata" on public.resume_metadata;
create policy "Public can read resume metadata"
  on public.resume_metadata
  for select
  to anon, authenticated
  using (true);

-- Note: All INSERT / UPDATE / DELETE operations are performed server-side
-- by Netlify Functions using the SUPABASE_SERVICE_ROLE_KEY after verifying
-- the authenticated admin user's JWT and email. No client write policies are exposed.

-- Explicit PostgreSQL table & schema grants (RLS remains enabled above)
grant usage on schema public to anon, authenticated, service_role;
grant select on table public.projects to anon, authenticated;
grant select on table public.resume_metadata to anon, authenticated;
grant select, insert, update, delete on table public.projects to service_role;
grant select, insert, update, delete on table public.resume_metadata to service_role;

-- 4. Storage Bucket (run in SQL editor or create via Supabase Dashboard)
insert into storage.buckets (id, name, public)
values ('portfolio-assets', 'portfolio-assets', true)
on conflict (id) do nothing;

drop policy if exists "Public can read portfolio-assets" on storage.objects;
create policy "Public can read portfolio-assets"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'portfolio-assets');
