# Supabase + Netlify Setup Guide

This portfolio uses **Netlify Functions**, **Supabase Auth**, **Supabase PostgreSQL**, and **Supabase Storage** for the private `/admin` dashboard and automatic resume PDF generator (`/api/resume`).

## 1. Supabase Database & Storage Setup
1. Create a new project in [Supabase](https://supabase.com/).
2. Open the **SQL Editor** and run [`supabase/schema.sql`](supabase/schema.sql).
   - Creates `public.projects` and `public.resume_metadata`.
   - Enables Row Level Security (RLS) so public visitors can only read `published` projects, and all writes are restricted to server-side Netlify Functions.
   - Creates the `portfolio-assets` Storage bucket.
3. Run [`supabase/seed.sql`](supabase/seed.sql) in the SQL Editor to migrate all 9 existing portfolio projects into the database without duplicates.

## 2. Admin Authentication Setup
1. In Supabase Dashboard, go to **Authentication → Users → Add user**.
2. Create your admin user with your email (e.g., `kotlaharshith0407@gmail.com`) and a strong password.
3. Never put your password in frontend code. Login is handled server-side via `/api/auth/login` using an `HttpOnly`, `SameSite=Strict` session cookie.

## 3. Netlify Environment Variables
In **Netlify → Site configuration → Environment variables**, add:

- `SUPABASE_URL` — Your Supabase Project URL (`https://<project-ref>.supabase.co`)
- `SUPABASE_ANON_KEY` — Your Supabase `anon` public key
- `SUPABASE_SERVICE_ROLE_KEY` — Your Supabase `service_role` secret key (used ONLY inside Netlify Functions, never exposed to the browser)
- `ADMIN_EMAIL` — Your admin email address (e.g., `kotlaharshith0407@gmail.com`)
- `SUPABASE_STORAGE_BUCKET` — `portfolio-assets` (optional; defaults to `portfolio-assets`)

## 4. Deploy & First Publish
1. Push your repository to GitHub and deploy on Netlify.
2. Visit `/admin`, sign in with your Supabase Auth credentials, and click **Resume Management → Regenerate Resume PDF** (or publish a new project) to generate and cache `Harshith_Kotla_Resume.pdf` in Supabase Storage.
3. Every Download Resume button on your portfolio points to `/api/resume` with `Cache-Control: no-store` so visitors always receive the latest version.
