# ResumeIQ — Assignment 12 Demo, Setup & Viva Preparation Guide

This checklist walks you through setting up your **Supabase Database**, **Vercel Deployment**, **Email/API**, **Viva Pitch**, and **LinkedIn Posts** before tomorrow's demo (**4-Dec-26, 1:00 PM**).

---

## Step 1: Create Your Supabase Tables (2 Minutes)

1. Log in to [supabase.com](https://supabase.com/) using your GitHub account (`pattarvinayak935-glitch`).
2. Open your project (or click **New Project** -> name it `resumeiq`).
3. In the left sidebar, open **SQL Editor** -> **New query**.
4. Copy and paste the contents of **`supabase/schema.sql`** from your project and click **Run**.
   - This creates two PostgreSQL tables:
     - `public.app_users` (`id`, `username`, `password_hash`, `full_name`, `email`, `created_at`)
     - `public.resume_analyses` (`id`, `user_id`, `username`, `job_title`, `company`, `match_score`, `matched_skills`, `missing_skills`, `analyzed_at`, ...)
5. Go to **Project Settings** -> **API** and copy:
   - **Project URL** (`https://xxxx.supabase.co`)
   - **anon public** key (`eyJhbGciOi...`)

---

## Step 2: Push Latest Code to GitHub & Deploy on Vercel (2 Minutes)

1. Upload the updated files (`src/`, `api/`, `supabase/`, `tests/`, `vercel.json`, `.env.example`, `TEST_CASES.md`, `DEMO_VIVA_GUIDE.md`) to `https://github.com/pattarvinayak935-glitch/ResumeIQ` (using `node push_to_github.js <TOKEN>` or GitHub Web Upload).
2. Go to [vercel.com](https://vercel.com/) -> Log in with GitHub -> **Add New Project** -> Import **`pattarvinayak935-glitch/ResumeIQ`**.
3. Under **Environment Variables**, add:
   - `VITE_SUPABASE_URL` = your Supabase Project URL
   - `VITE_SUPABASE_ANON_KEY` = your Supabase anon key
   - *(Optional for Email API)*: Add `RESEND_API_KEY` from [resend.com](https://resend.com/) **OR** `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, `VITE_EMAILJS_PUBLIC_KEY` from [emailjs.com](https://emailjs.com/).
4. Click **Deploy**. Your live URL will be ready in ~30 seconds (e.g. `https://resume-iq.vercel.app`).

*(Tip: Even if you deploy first and add keys later, you can paste the Supabase URL and Key directly in the app's **Configure Supabase DB Keys** button on the Login page or Settings page!)*

---

## Step 3: Live Demo Script (Rubric Coverage)

1. **0.) Business Problem (10M):**
   > *"Many students get rejected by Automated Applicant Tracking Systems (ATS) because their resumes miss key skills mentioned in the job description, or they use generic resumes for every company. **ResumeIQ** solves this by letting students compare their resume (PDF/TXT/Paste) against real job descriptions, calculate a deterministic match score, spot missing skills immediately, save their history in a PostgreSQL database, and email or export their report."*
2. **5 & 6.) Create Username/Password & Login:**
   - Open the Login/Create Account page -> Create a new user (e.g. `vinayak_demo`) -> Show the new row appear live inside **Supabase -> Table Editor -> `app_users`**.
   - Click **Logout**, then **Login** back with that exact username and password.
3. **7.) Minimum 5 Web Pages (10M):**
   - Show **Login/Signup**, **Dashboard**, **Analyze Resume**, **Analysis Results**, **Analysis History**, **Resume Tips**, and **Settings** (7+ pages!).
4. **9.) API + Email Integration (10M):**
   - On **Analyze Resume**, click **Fetch Live Jobs (API)** -> search `"react"` -> load a real remote job posting from the Remotive API.
   - Upload or paste a resume -> click **Analyze Resume** -> show the **Results** page -> click **Email Report** -> send via EmailJS / `/api/send-report` (or Open Mail App fallback).
5. **8.) Database Tables & Rows (10M):**
   - Open **Supabase -> Table Editor** and show both `app_users` and `resume_analyses` tables with your newly inserted rows!
6. **1, 3, 4.) Vercel Live URL on Laptop + Mobile (30M):**
   - Open the Vercel URL on your laptop AND open the same URL on your phone to demonstrate the responsive mobile drawer.
7. **2.) Test Case Report (10M):**
   - Show **`TEST_CASES.md`** and run **`npm test`** in terminal (`7/7` automated unit tests passing).

---

## Step 4: LinkedIn Posts (Ready to Copy-Paste)

### A. Student Project Post (5 Marks)
> Excited to share **ResumeIQ**, a web application I built to help students and job seekers bridge the skill gap before applying!
>
> Many strong candidates get filtered out by ATS keyword screening simply because their resumes omit key skills or measurable project outcomes. With **ResumeIQ**, users can:
> - Create an account & save analysis history in **Supabase PostgreSQL**
> - Upload PDF/TXT resumes (parsed client-side with **PDF.js**) or paste text directly
> - Fetch real job openings via **Live Jobs API**
> - View a transparent match score, missing skills breakdown, and actionable recommendations
> - Export reports as PDF/TXT or send them via **Email API**
>
> Built with **React.js, Vite, CSS3, Supabase, and Vercel**.
> Check out the live app: `<YOUR_VERCEL_URL>`
> GitHub: `https://github.com/pattarvinayak935-glitch/ResumeIQ`
>
> #WebDevelopment #ReactJS #CollegeProject #ResumeAnalyzer #Vercel #Supabase

### B. Client / Mentor Appreciation Post (5 Marks)
> Grateful for the guidance, constructive feedback, and support from my mentor/faculty throughout building **ResumeIQ** for Assignment 12!
>
> From refining the core business problem and designing a responsive UI for both desktop and mobile, to integrating PostgreSQL database persistence, live APIs, and automated testing—every review helped turn this idea into a production-ready web application deployed on Vercel.
>
> Thank you for pushing us to test thoroughly, document cleanly, and build real-world features!
>
> #Mentorship #SoftwareEngineering #WebDevelopment #LearningByBuilding #ReactJS
