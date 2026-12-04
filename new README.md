# ResumeIQ — AI-Inspired Resume Analyzer & Job Description Matcher

**ResumeIQ** is a full-featured, responsive React.js web application built for students and job seekers to measure how well their resume matches a target job description. It extracts text from PDF/TXT resumes directly in the browser, runs a transparent rule-based skill-matching engine, saves user accounts and analysis history in **Supabase PostgreSQL** (with `localStorage` fallback), fetches real openings via a **Live Jobs API**, and exports or emails structured match reports.

---

## Application Working Flow

### End-to-End Flow Diagram

```mermaid
flowchart TD
    A["1. Start App (AuthPage)"] -->|Create Account / Login| B["Hash Password (SHA-256) & Verify in Supabase app_users"]
    A -->|Continue as Guest| C["2. Dashboard (Live KPIs & Recent Reports)"]
    B --> C
    C --> D["3. Analyze Resume Page"]

    subgraph Input ["Dual Resume & Job Input"]
        D1["Upload PDF / TXT (PDF.js Line Extraction or FileReader)"]
        D2["Or Paste Resume Text Directly"]
        D3["Enter JD / Insert Example / Fetch Live Jobs API (Remotive)"]
        D4["Optional: Add Custom Target Skills"]
    end

    D --> Input
    Input --> E["4. Deterministic Matching Engine (analyzeResume.js)"]

    E --> E1["Split Required vs. Nice-to-Have Sections"]
    E1 --> E2["Regex Boundary Skill Extraction (SKILL_DICTIONARY)"]
    E2 --> E3["Compute Match % = (Matched / Required) × 100"]
    E3 --> E4["Detect Factual Strengths & Tailored Recommendations"]

    E4 --> F["5. Results Page"]
    F --> F1["Download (.txt) / Print-to-PDF"]
    F --> F2["Email Report (EmailJS / Vercel /api/send-report)"]
    E4 --> G["6. Save to Supabase (resume_analyses) & LocalStorage"]
    G --> H["7. Analysis History (Search, Filter, Sort, JSON Backup)"]
```

### Step-by-Step Working Flow

1. **Authentication (`AuthPage.jsx` & `supabaseClient.js`)**
   - Users land on the **Login / Create Account** screen (with an optional **Continue as Guest** mode).
   - On Sign Up, the password is hashed client-side using the browser's Web Crypto API (**SHA-256**) and stored in the Supabase PostgreSQL **`app_users`** table (`id`, `username`, `password_hash`, `full_name`, `email`, `created_at`).
   - On Login, credentials are verified against `app_users`, and the user's saved reports are fetched from **`resume_analyses`**.
   - Supabase credentials (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) are loaded via environment variables with safe `localStorage` fallback if offline.

2. **Dashboard Overview (`Dashboard.jsx`)**
   - Displays a time-aware greeting and 4 dynamic KPI cards (**Total Analyses**, **Average Match Score**, **Best Match Score**, **Analyses This Week**) calculated strictly from saved history—never hardcoded.

3. **Resume Input & Parsing (`ResumeUploader.jsx`)**
   - **Upload Mode:** Accepts `.pdf` and `.txt` files up to **5 MB**, rejecting empty or unsupported files with clear errors. `.txt` files are read via `FileReader`, while `.pdf` files are parsed locally using **`pdfjs-dist`** with vertical Y-coordinate line reconstruction.
   - **Paste Fallback:** Lets users paste resume text directly (useful for `.docx` files or scanned PDFs).
   - Includes a collapsible **Show Extracted Text** preview before analysis.

4. **Target Job Description & Live Jobs API (`JobDescriptionForm.jsx` & `jobsApi.js`)**
   - Users can paste a job description, load a built-in **Frontend Developer Intern** example, add comma-separated **Custom Target Skills**, or click **Fetch Live Jobs (API)** to search real remote postings from the public **Remotive Jobs API** (`https://remotive.com/api/remote-jobs`).

5. **Rule-Based Analysis Engine (`analyzeResume.js` & `skillDictionary.js`)**
   - **Section Splitting:** Separates *"Nice to Have"* / *"Preferred"* sections from core required skills so optional skills appear as bonus skills without penalizing the main score.
   - **Boundary Matching:** Scans normalized text using regex lookarounds (`(?<![a-zA-Z0-9_+#.-])...(?![a-zA-Z0-9_+#-]|\\.[a-zA-Z0-9_])`) so `"C"` does not falsely match `"CSS"`/`"React"` and `"Java"` does not match `"JavaScript"`.
   - **Deterministic Scoring:**
     $$\text{Match Percentage} = \left\lfloor \frac{\text{Matched Required Skills}}{\text{Total Required Skills}} \times 100 \right\rceil$$
     Tiers: `80–100%` (*Excellent Match*), `60–79%` (*Strong Match*), `40–59%` (*Moderate Match*), `0–39%` (*Low Match*).
   - **Strengths & Recommendations:** Detects factual signals (projects, education, internship keywords, certifications, measurable metrics) and generates prioritized suggestions based on actual missing skills.

6. **Results, Export & Email API (`Results.jsx`, `reportGenerator.js`, `emailService.js`, `api/send-report.js`)**
   - Displays a circular SVG match gauge, coverage progress bars, color- and icon-coded badges (**Matched**, **Missing Required**, **Preferred Bonus**, **Additional**), strengths, and recommendations.
   - Supports **Download (.txt)**, **Print / Save PDF** (`@media print` stylesheet), and **Email Report** (via EmailJS, Vercel serverless `/api/send-report` using Resend API, or `mailto:` fallback).

7. **Persistent History & Settings (`History.jsx`, `Settings.jsx`, `storage.js`)**
   - Search by job title/company, filter by score tier, sort by date or score, delete individual rows (synced to Supabase + `localStorage`), export/import `.json` backups, and switch between **Light Mode** and **Dark Mode**.

---

## Tech Stack

- **Frontend:** React.js 18 (JavaScript ES6+), Vite 8, HTML5, CSS3 (Custom Design Tokens, Flexbox, Grid)
- **Icons & PDF Parsing:** `lucide-react`, `pdfjs-dist`
- **Database & Auth:** Supabase PostgreSQL (`app_users` & `resume_analyses` via REST API) + Web Crypto SHA-256 + `localStorage` fallback
- **External APIs:** Remotive Public Jobs API, EmailJS / Vercel Serverless `/api/send-report` (Resend API)
- **Hosting & Testing:** Vercel (`vercel.json`) and Node.js built-in test runner (`node:test`)

---

## Project Folder Structure

```text
resumeiq/
├── api/
│   └── send-report.js            # Vercel serverless function for Email API (Resend)
├── supabase/
│   └── schema.sql                # PostgreSQL schema (app_users & resume_analyses tables)
├── src/
│   ├── main.jsx                  # React root entry point & CSS imports
│   ├── App.jsx                   # Navigation, Auth state, and Supabase/LocalStorage sync
│   ├── components/
│   │   ├── AnalysisCard.jsx      # Saved report summary card
│   │   ├── ConfirmModal.jsx      # Accessible confirmation dialog
│   │   ├── EmptyState.jsx        # Friendly empty state component
│   │   ├── Header.jsx            # Sticky top bar, breadcrumbs & notifications
│   │   ├── JobDescriptionForm.jsx# JD form, Live Jobs API drawer & custom skill tags
│   │   ├── MatchScore.jsx        # Circular SVG match percentage gauge
│   │   ├── RecommendationList.jsx# Prioritized rule-based suggestions
│   │   ├── ResumeUploader.jsx    # PDF.js line-aware uploader + Paste Text fallback
│   │   ├── Sidebar.jsx           # Responsive sidebar drawer & user account footer
│   │   ├── SkillBadge.jsx        # Accessible matched/missing/additional chips
│   │   └── StatCard.jsx          # Dashboard KPI metric card
│   ├── pages/
│   │   ├── AuthPage.jsx          # Login, Create Account & Guest mode screen
│   │   ├── Dashboard.jsx         # Home overview with live derived stats
│   │   ├── Analyzer.jsx          # Two-column resume & JD workspace
│   │   ├── Results.jsx           # Report dashboard, PDF/TXT export & Email Report
│   │   ├── History.jsx           # Search, filter, sort & delete past analyses
│   │   ├── Tips.jsx              # Resume writing guide, bullet examples & ATS tips
│   │   └── Settings.jsx          # Profile, Light/Dark theme, DB config & JSON backup
│   ├── utils/
│   │   ├── analyzeResume.js      # Matching engine, section splitting & recommendations
│   │   ├── emailService.js       # EmailJS & /api/send-report client helper
│   │   ├── jobsApi.js            # Remotive Live Jobs API fetcher & HTML cleaner
│   │   ├── reportGenerator.js    # Text file download & print-to-PDF helper
│   │   ├── skillDictionary.js    # Extendable categorized skill dictionary
│   │   ├── storage.js            # Safe LocalStorage & JSON backup helpers
│   │   └── supabaseClient.js     # Supabase REST client, SHA-256 auth & DB CRUD
│   └── styles/
│       ├── global.css            # Design tokens, dark mode & @media print rules
│       ├── layout.css            # Sidebar, topbar & responsive mobile drawer
│       ├── components.css        # Reusable cards, buttons, forms, badges & tabs
│       └── pages.css             # Page-specific responsive grids & auth layout
├── tests/
│   └── analyzeResume.test.js     # Automated unit test suite (7 tests)
├── .env.example                  # Environment variables template
├── index.html                    # HTML5 entry file
├── package.json                  # Dependencies & npm scripts (dev, build, test)
├── vercel.json                   # Vercel Vite build configuration
├── vite.config.js                # Vite configuration
├── PROJECT_REQUIREMENTS.md       # Formal Software Requirements Specification (SRS)
├── TEST_CASES.md                 # Complete 31-case test report
├── GITHUB_DEPLOYMENT.md          # GitHub & hosting instructions
└── DEMO_VIVA_GUIDE.md            # Assignment demo script, LinkedIn posts & Viva notes
```

---

## Local Setup & Commands

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables (optional for local; required on Vercel for Cloud DB):**
   Copy `.env.example` to `.env` and fill in your Supabase keys:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-public-key
   ```
3. **Run the development server:**
   ```bash
   npm run dev
   ```
4. **Run automated unit tests:**
   ```bash
   npm test
   ```
5. **Build for production:**
   ```bash
   npm run build
   ```

---

## Viva Quick-Review Notes

- **Why deterministic regex matching instead of hardcoded or random scores?** Ensures repeatable, explainable results and prevents substring false positives (e.g., `"C"` inside `"CSS"`).
- **How are PDFs parsed in the browser?** `pdfjs-dist` extracts text items inside a Web Worker and groups them by Y-coordinate to reconstruct readable lines without uploading user files to any backend.
- **How does database persistence work?** Authenticated users save and retrieve rows from Supabase PostgreSQL (`app_users` and `resume_analyses`), with automatic `localStorage` fallback for offline reliability.
