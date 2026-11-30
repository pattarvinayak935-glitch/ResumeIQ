# ResumeIQ — AI-Inspired Resume Analyzer & Job Description Matcher

ResumeIQ is a modern, client-side React.js web application built for students and job seekers to evaluate how well their resume aligns with a target job description. It parses PDF and TXT resumes directly in the browser, extracts recognized technical skills using a deterministic rule-based matching engine, calculates a match score, highlights missing skills, generates tailored recommendations, and persists analysis history in `localStorage`.

> **Transparency Note:** ResumeIQ is an AI-inspired self-assessment tool. All matching runs locally in your browser using a transparent keyword/skill dictionary and rule-based heuristics — no external AI APIs, paid keys, backends, or databases are used.

---

## Features

- **Dashboard Overview**: Dynamic statistics derived from saved history (Total Analyses, Average Match Score, Best Match Score, Analyses This Week), recent reports, and quick resume tips.
- **Resume Upload, Line-Aware PDF Parsing & Paste Fallback**: Drag-and-drop or browse for `.pdf` (parsed locally with `pdfjs-dist` using Y-coordinate line reconstruction) and `.txt` (`FileReader`) files up to 5 MB, or switch to the **Paste Text** tab as a fallback for `.docx` or scanned PDFs.
- **Job Description Input, Custom Target Skills & Sample Data**: Enter a job title, optional company name, job description, and comma-separated **Custom Target Skills** (for domain-specific tools) with live character count, Clear action, and an explicit **Insert Example** button.
- **Required vs. Preferred Skill Separation**: Automatically separates *"Nice to Have"* / *"Preferred"* sections from core required skills so bonus skills appear in their own section without penalizing the main match score.
- **Deterministic Skill Matching Engine**: Categorized skill dictionary (`Programming Languages`, `Frontend`, `Backend`, `Database`, `Tools`, `Data & AI`) with token-boundary matching to prevent false substring matches (e.g., `"C"` inside `"CSS"` or `"Java"` inside `"JavaScript"`).
- **Interactive Results Report**: Circular SVG match score ring, skill coverage progress bars, color-coded + icon-paired skill chips (Matched, Missing Required, Preferred/Bonus, Additional), factual resume strengths, prioritized recommendations, plain-text `.txt` export, and print-to-PDF support.
- **Persistent Analysis History & JSON Backup**: Search by job title or company, filter by score tier, sort by date/score, inspect past reports, delete individual items, and export/import `.json` backups in Settings.
- **Resume Writing & ATS Guide**: Interactive accordions, categorized action verbs, and side-by-side weak vs. improved bullet point examples.
- **Settings & Theme Support**: Customize local profile display name/initials, switch between Light and Dark mode, and manage browser-stored data.

---

## Tech Stack

- **React.js (JavaScript ES6+)** — Component UI and state management (`useState`, `useEffect`, `useMemo`, `useRef`)
- **Vite** — Fast local development server and bundler
- **HTML5 & CSS3** — Semantic markup, CSS custom properties (design tokens), Flexbox, Grid, and `@media print`
- **PDF.js (`pdfjs-dist`)** — Client-side PDF text extraction
- **Lucide React** — Crisp UI icons
- **Browser `localStorage` & `FileReader`** — Persistent local data and text file reading

---

## Project Folder Structure

```text
├── index.html
├── package.json
├── vite.config.js
├── README.md
└── src/
    ├── main.jsx                  # React entry point & CSS imports
    ├── App.jsx                   # Root layout, page navigation, and state
    ├── components/
    │   ├── AnalysisCard.jsx      # Reusable summary row for saved reports
    │   ├── ConfirmModal.jsx      # Accessible confirmation modal dialog
    │   ├── EmptyState.jsx        # Friendly empty state with CTA
    │   ├── Header.jsx            # Top bar with breadcrumbs & notifications
    │   ├── JobDescriptionForm.jsx# Job title, company, JD textarea & sample loader
    │   ├── MatchScore.jsx        # Circular SVG progress ring & score label
    │   ├── RecommendationList.jsx# Prioritized improvement suggestions
    │   ├── ResumeUploader.jsx    # Drag/drop PDF & TXT uploader + PDF.js parser
    │   ├── Sidebar.jsx           # Responsive sidebar navigation & profile card
    │   ├── SkillBadge.jsx        # Accessible matched/missing/additional badges
    │   └── StatCard.jsx          # Dashboard KPI card
    ├── pages/
    │   ├── Dashboard.jsx         # Home overview with derived stats
    │   ├── Analyzer.jsx          # Two-column resume & JD analyzer
    │   ├── Results.jsx           # Detailed report & export/print actions
    │   ├── History.jsx           # Searchable, filterable LocalStorage history
    │   ├── Tips.jsx              # Student resume & ATS formatting guide
    │   └── Settings.jsx          # Local profile, theme toggle & data reset
    ├── utils/
    │   ├── analyzeResume.js      # Matching algorithm, strengths & suggestions
    │   ├── reportGenerator.js    # Text report download & print helper
    │   ├── skillDictionary.js    # Extendable categorized skill keywords
    │   └── storage.js            # Safe LocalStorage read/write helpers
    └── styles/
        ├── global.css            # Design tokens, dark mode, print styles
        ├── layout.css            # Sidebar, topbar, responsive drawer
        ├── components.css        # Cards, buttons, forms, badges, modals
        └── pages.css             # Page-specific responsive grids
```

---

## Getting Started (Local Setup)

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Start the development server:**
   ```bash
   npm run dev
   ```
3. **Open in your browser:**
   Visit the local URL printed by Vite (typically `http://localhost:5173`).
4. **Run automated unit tests:**
   ```bash
   npm test
   ```
5. **Build for production (optional):**
   ```bash
   npm run build
   ```

---

## How the Resume Analysis Algorithm Works

1. **Text Extraction**: `.txt` files are read via `FileReader`; `.pdf` files are parsed page-by-page using `pdfjs-dist` in the browser.
2. **Normalization & Boundary Matching**: Text is whitespace-normalized and scanned against `SKILL_DICTIONARY` using regex lookaround boundaries (`(?<![a-zA-Z0-9_+#.-])...(?![a-zA-Z0-9_+#.-])`). This ensures `"Java"` does not falsely match `"JavaScript"` and `"C"` does not falsely match `"CSS"` or `"React"`.
3. **Set Comparison**:
   - **Matched Skills**: Skills present in both the job description and the resume.
   - **Missing Skills**: Skills required in the job description that were not found in the resume.
   - **Additional Skills**: Skills present on the resume that were not mentioned in the job description.
4. **Match Score Formula**:
   $$\text{Match Percentage} = \left\lfloor \frac{\text{Matched Required Skills}}{\text{Total Required Skills}} \times 100 \right\rceil$$
   Score tiers: `80–100%` (Excellent Match), `60–79%` (Strong Match), `40–59%` (Moderate Match), `0–39%` (Low Match).
5. **Strengths & Recommendations**: Factual pattern checks detect project, education, internship, certification, and metric signals in the resume and generate targeted recommendations based on actual gaps.

---

## Viva Preparation Guide (Key Concepts)

- **Why React + Vite?** React breaks the UI into reusable components (`StatCard`, `SkillBadge`, `ResumeUploader`) and manages reactive state via `useState` and `useEffect`. Vite provides instant hot-module replacement and bundles ES modules cleanly.
- **How does `localStorage` work here?** `storage.js` wraps `localStorage.getItem` and `setItem` in `try/catch` blocks, validates parsed objects, and stores only lightweight text excerpts and results (never binary PDF files).
- **Why use token boundaries instead of `String.includes()`?** `text.includes("c")` would return `true` for words like `"react"` or `"css"`. Regex boundary checks guarantee accurate, deterministic skill detection.
- **How are PDFs parsed without a backend?** `pdfjs-dist` runs Mozilla's PDF parser inside a Web Worker directly in the browser tab, preserving user privacy.
#   R e s u m e I Q  
 