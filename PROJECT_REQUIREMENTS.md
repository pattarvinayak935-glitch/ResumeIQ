# ResumeIQ — Software Requirements Specification (SRS) & Project Requirements

**Project Title:** ResumeIQ — AI-Inspired Resume Analyzer & Job Description Matcher  
**Academic Context:** College Web Development Assignment / Capstone Project  
**Tech Stack:** React.js (ES6+), Vite, HTML5, CSS3, PDF.js (`pdfjs-dist`), Lucide React, Browser LocalStorage  

---

## 1. Project Overview & Objectives

**ResumeIQ** is an interactive, responsive single-page web application (SPA) designed to help students and job seekers evaluate how well their resumes align with target job descriptions. 

The application provides transparent, instant, client-side analysis to:
1. Parse text from uploaded resumes (PDF & TXT) or raw pasted text.
2. Accept and clean target job descriptions and optional custom role skills.
3. Classify requirements into **Required Core Skills** and **Preferred / Nice-to-Have Bonus Skills**.
4. Compute an objective match score percentage.
5. Identify matched skills, missing required skills, and extra skills.
6. Provide rule-based strengths and prioritized actionable improvement recommendations.
7. Persist analysis history and user preferences locally in browser storage with full JSON export/import backup capabilities.
8. Generate exportable `.txt` summary reports and print-to-PDF output.

---

## 2. Technical Stack & Architectural Constraints

### 2.1 Core Technologies
- **Frontend Framework:** React.js 18 (using Functional Components and React Hooks: `useState`, `useEffect`, `useMemo`, `useRef`).
- **Language:** JavaScript (ES6+ Modules), **NO TypeScript** for beginner-friendly readability.
- **Build Tool:** Vite 8+ for rapid development server and optimized rollup bundling.
- **Styling:** Pure custom CSS3 with CSS variables (Design System tokens). **NO Tailwind CSS, Bootstrap, or Material UI** to demonstrate fundamental CSS mastery.
- **Icons:** `lucide-react` for clean, professional iconography.
- **PDF Extraction:** `pdfjs-dist` (Mozilla PDF.js) for browser-side text extraction using a dedicated Web Worker.
- **Data Persistence:** Browser `window.localStorage` and `FileReader` APIs.

### 2.2 Strict Constraints
- **Zero Backend / Database Dependency:** The application executes 100% on the client's laptop/browser.
- **Zero Paid / External AI APIs:** No OpenAI, Gemini, or third-party paid API keys required.
- **Data Privacy:** Resume contents and job descriptions are never transmitted across the network.
- **Deterministic Evaluation:** The same resume and job description always generate the exact same match score and output.

---

## 3. Functional Requirements (FR)

### Module 1: Dashboard & Analytics Overview
- **FR-1.1 [Welcome & Header]:** Dynamically greeting the user based on the time of day (`Good morning`, `Good afternoon`, `Good evening`).
- **FR-1.2 [Hero Action Card]:** Prominent call-to-action button to navigate immediately to the Resume Analyzer.
- **FR-1.3 [Live KPI Metrics]:** Four statistic cards dynamically calculated from LocalStorage history:
  1. *Total Analyses*
  2. *Average Match Score (%)*
  3. *Best Match Score (%)*
  4. *Analyses This Week*
- **FR-1.4 [Recent Analyses Feed]:** Display up to 4 recent analysis cards with direct "View Report" actions and clean empty states when no records exist.
- **FR-1.5 [Quick Improvement Tips]:** Three foundational tips highlighting resume customization, measurable metrics, and ATS keywords.

### Module 2: Resume Input & Extraction
- **FR-2.1 [Dual Input Mode]:** Support switching between "Upload File" and "Paste Text" tabs.
- **FR-2.2 [File Drag-and-Drop]:** Interactive drag-and-drop zone and click-to-browse picker supporting `.pdf` and `.txt` files.
- **FR-2.3 [File Validation]:**
  - Reject unsupported formats (e.g., `.docx`, `.png`, `.zip`).
  - Enforce a maximum file size of 5 MB.
  - Reject empty files (0 bytes).
  - Provide descriptive, user-friendly error messages.
- **FR-2.4 [PDF Text Extraction]:** Use `pdfjs-dist` to parse PDF streams page-by-page. Implement Y-coordinate clustering to reconstruct lines properly and handle scanned/image-only PDFs gracefully.
- **FR-2.5 [Collapsible Text Preview]:** Allow users to inspect and verify the extracted text before running the analysis.
- **FR-2.6 [Direct Paste Mode]:** Provide a textarea allowing direct pasting of resume text (ideal for `.docx` files or scanned PDFs).

### Module 3: Job Description & Custom Skills
- **FR-3.1 [Target Role Metadata]:** Input fields for Job Title and optional Company Name.
- **FR-3.2 [Job Description Input]:** Multi-line textarea with real-time character count.
- **FR-3.3 [Insert Example Template]:** One-click button to insert a realistic "Frontend Developer Intern" job description for instant testing.
- **FR-3.4 [Custom Target Skills]:** Support comma-separated tags for niche or domain-specific tools (e.g., `Selenium, AutoCAD, Jira`) not in the default dictionary.
- **FR-3.5 [Section Segregation]:** Automatically distinguish core requirements from *"Nice to Have"* or *"Preferred"* sections.

### Module 4: Analysis Engine & Scoring Algorithm
- **FR-4.1 [Skill Dictionary]:** Extensible dictionary organized into 6 major categories:
  1. *Programming Languages* (Java, Python, C, C++, C#, JavaScript, TypeScript, Go, etc.)
  2. *Frontend* (HTML, CSS, React, Angular, Vue, Responsive Design, etc.)
  3. *Backend* (Node.js, Express, Django, Flask, REST API, Authentication, etc.)
  4. *Database* (MySQL, SQL, PostgreSQL, MongoDB, Firebase, Redis, etc.)
  5. *Tools* (Git, GitHub, VS Code, Docker, Linux, Postman, Figma, AWS, etc.)
  6. *Data & AI* (Machine Learning, Pandas, NumPy, TensorFlow, Power BI, Excel, etc.)
- **FR-4.2 [Token-Boundary Matching]:** Strict regex lookarounds (`(?<![a-zA-Z0-9_+#.-])<alias>(?![a-zA-Z0-9_+#-]|\\.[a-zA-Z0-9_])`) preventing false substring matches (e.g., `C` matching inside `CSS` or `Java` matching inside `JavaScript`).
- **FR-4.3 [Scoring Formula]:**
  $$\text{Match Percentage} = \left\lfloor \frac{\text{Matched Required Skills}}{\text{Total Required Skills}} \times 100 \right\rceil$$
- **FR-4.4 [Score Classification Tiers]:**
  - `80% - 100%`: Excellent Match (Green)
  - `60% - 79%`: Strong Match (Blue)
  - `40% - 59%`: Moderate Match (Amber)
  - `0% - 39%`: Low Match (Red)
  - *No Skills Found*: Neutral Badge (0%)
- **FR-4.5 [Strengths Detection]:** Factual detection of projects, education keywords, work experience, certifications, and quantified achievement metrics.
- **FR-4.6 [Targeted Recommendations]:** Contextual improvement suggestions prioritized by missing required skills, content length, and structure.

### Module 5: Results & Reporting
- **FR-5.1 [Circular SVG Gauge]:** Visual representation of match score with tier-coded colors.
- **FR-5.2 [Coverage Breakdown Bars]:** Horizontal progress indicators comparing Required, Matched, and Missing percentages.
- **FR-5.3 [Color-Coded Badges]:** Distinct chips for Matched Skills, Missing Required Skills, Preferred Bonus Skills, and Additional Resume Skills.
- **FR-5.4 [Report Download (.txt)]:** Export analysis summary as a formatted text file.
- **FR-5.5 [Print to PDF]:** Dedicated `@media print` CSS stylesheet enabling browser print-to-PDF formatting without page header clutter.

### Module 6: History Management & Backup
- **FR-6.1 [Persistent Storage]:** Automatically record completed analyses in `localStorage`.
- **FR-6.2 [Search & Filter]:** Real-time search by job title or company; filter by score tier; sort by date or score.
- **FR-6.3 [Record Management]:** View past reports, delete individual records, or clear all history with confirmation dialogs.
- **FR-6.4 [JSON Backup]:** Full export and import of analysis history and settings as a standalone `.json` file.

### Module 7: Educational Guidance & Settings
- **FR-7.1 [Resume Tips Page]:** Side-by-side weak vs. strong bullet point comparisons, categorized action verbs, and ATS accordions.
- **FR-7.2 [Settings & Profile]:** Editable student name, avatar initials generator, and Theme switcher (Light Mode / Dark Mode).

---

## 4. Non-Functional Requirements (NFR)

- **NFR-1 [Performance]:** Analysis execution completed in under 400 milliseconds for resumes up to 5 pages.
- **NFR-2 [Responsiveness]:** Seamless layout adaptability across Mobile (360px+), Tablet (768px+), and Desktop (1024px+). On mobile screens, sidebar collapses into a drawer with zero horizontal scroll overflow.
- **NFR-3 [Reliability & Resilience]:** Malformed `localStorage` data, corrupted PDFs, or missing inputs fail gracefully without application crashes.
- **NFR-4 [Usability & Design]:** Clean SaaS dashboard aesthetic with consistent color tokens, 8px grid system, accessible font sizes (Inter), and visible keyboard focus states.
- **NFR-5 [Accessibility (a11y)]:** Semantic HTML5 elements (`<aside>`, `<header>`, `<main>`, `<section>`), ARIA labels, role attributes, and keyboard navigation support (`Esc` key closes modals).
- **NFR-6 [Maintainability]:** Modular component architecture adhering to single-responsibility principles.
