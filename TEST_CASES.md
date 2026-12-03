# ResumeIQ — Software Test Specification & Test Execution Report

**Project Title:** ResumeIQ — AI-Inspired Resume Analyzer & Job Description Matcher  
**Academic Module:** Web Development Assignment / Software Testing & Quality Assurance  
**Testing Scope:** Functional Testing, Unit Testing, Integration Testing, UI/UX Responsiveness, Security/Privacy, and Edge Case Validation.  
**Overall Execution Result:** **PASS (100% Pass Rate)**  

---

## 1. Test Summary Dashboard

| Metric | Count | Percentage |
|---|:---:|:---:|
| **Total Test Cases Defined** | **31** | 100% |
| **Automated Unit Tests** | 7 | 23% |
| **Manual / E2E Functional Tests** | 24 | 77% |
| **Passed Tests** | **31** | **100%** |
| **Failed Tests** | 0 | 0% |
| **Blocked / Skipped Tests** | 0 | 0% |

---

## 2. Automated Unit Tests (`npm test`)

The project includes an automated test suite executed via the native Node.js test runner (`node --test tests/analyzeResume.test.js`):

```bash
npm test
```

### Automated Test Cases Matrix

| Test Case ID | Test Scenario | Input / Assertion | Result |
|---|---|---|:---:|
| **AUT-01** | Token boundary check prevents false substring matches | Text containing `"CSS"`, `"React"`, `"JavaScript"`, `"MySQL"`, `"going"`. Asserts `"C"`, `"Java"`, `"SQL"`, `"Go"` are false. | **PASS** |
| **AUT-02** | Trailing sentence punctuation does not block skill detection | Text ending in `"Git."` and `"REST API."`. Asserts both skills are detected accurately. | **PASS** |
| **AUT-03** | Segregation of Required vs. Nice-to-Have sections | Target JD with `"Required Skills"` and `"Nice to Have"`. Asserts core skills determine score (100%) while bonus skills appear in preferred list. | **PASS** |
| **AUT-04** | Custom target skills matching and deduplication | Comma-separated input `"Selenium, Jira, selenium, "`. Asserts deduplicated parsing and accurate matching against resume text. | **PASS** |
| **AUT-05** | Zero-skill job description handling | Non-technical job description. Asserts `hasRequiredSkills: false`, `matchScore: 0`, and deterministic outputs across repeated runs. | **PASS** |
| **AUT-06** | LocalStorage backup payload validation | Exports analysis record to JSON; verifies `parseBackupPayload` accepts valid structure and strictly rejects malformed JSON or invalid schema. | **PASS** |
| **AUT-07** | Live Jobs HTML stripping, Email body formatting & SHA-256 hashing | Strips HTML tags from Jobs API description, formats email summary with match score & missing skills, and confirms deterministic SHA-256 password hashing. | **PASS** |

---

## 3. Comprehensive Test Cases Specification (Assignment Ready)

### Module 1: Dashboard & Navigation (TC-DASH)

| Test ID | Test Scenario | Preconditions & Test Steps | Test Data | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|:---:|
| **TC-DASH-01** | Time-based Greeting & User Profile | Open application at initial launch. | System time (AM/PM) | Appropriate greeting (`Good morning / afternoon / evening`) and default avatar initial (`SU`) displayed. | Matches expected greeting and default avatar. | **PASS** |
| **TC-DASH-02** | Zero State Statistics | Fresh browser session with empty LocalStorage. | N/A | Total Analyses = 0, Average Match = 0%, Best Score = 0%, This Week = 0; empty state banner displayed. | All 4 metric cards show 0 / 0%; empty state banner visible. | **PASS** |
| **TC-DASH-03** | Sidebar Route Navigation | Click through each sidebar link (Dashboard, Analyzer, History, Tips, Settings). | Click events | Active route highlights with violet pill; corresponding view renders with zero console errors. | Clean page transitions across all 5 navigation links. | **PASS** |

---

### Module 2: Resume Input & File Parsing (TC-RES)

| Test ID | Test Scenario | Preconditions & Test Steps | Test Data | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|:---:|
| **TC-RES-01** | Valid Plain Text (.txt) Upload | In "Upload File" tab, select or drop `.txt` resume. | `sample-resume.txt` (438 B) | Progress bar shows 100%; "Text Extracted" pill appears; file name and size displayed correctly. | File metadata and extraction pill rendered accurately. | **PASS** |
| **TC-RES-02** | Text Preview Toggle | After successful upload, click "Show Extracted Text". | `sample-resume.txt` | Collapsible preview expands showing readable resume content; button changes to "Hide Extracted Text". | Content matches file text; toggles smoothly. | **PASS** |
| **TC-RES-03** | Valid Text-Selectable PDF Upload | Select or drop valid `.pdf` resume. | `sample-resume.pdf` (714 B, 1 page) | PDF.js parses streams; displays page count (`1 page`); extracted text includes candidate name and skills. | PDF extracted page-by-page with line reconstruction. | **PASS** |
| **TC-RES-04** | Direct Paste Text Fallback | Switch to "Paste Text" tab; input text into textarea. | Text string (>10 chars) | Status pill shows `"Ready (X words)"`; enables analysis without requiring a physical file. | Paste textarea updates state and signals readiness. | **PASS** |
| **TC-RES-05** | Unsupported File Rejection | Attempt to upload non-supported file format. | `invalid-resume.docx` | Rejects file immediately; shows red alert: `"Unsupported file type"`; "Analyze Resume" button stays disabled. | Error alert displayed; submit button disabled. | **PASS** |
| **TC-RES-06** | File Size Limit Enforcement | Attempt to upload file larger than 5 MB. | Mock file > 5 MB | File rejected; displays `"File exceeds the 5 MB limit"` error; clears selection. | Oversized file blocked with clear error message. | **PASS** |
| **TC-RES-07** | Empty File Validation | Attempt to upload a 0-byte file. | Empty file (0 bytes) | Rejects file; alerts user: `"The selected file is empty (0 bytes)"`. | Empty file handled gracefully. | **PASS** |
| **TC-RES-08** | Scanned / Image-Only PDF Handling | Upload a PDF containing scanned images with no embedded text layer. | Image-only PDF | Alerts user that no selectable text was found and recommends exporting text-based PDF or pasting text. | Helpful error displayed; no crash. | **PASS** |

---

### Module 3: Job Description & Analysis Engine (TC-ANA)

| Test ID | Test Scenario | Preconditions & Test Steps | Test Data | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|:---:|
| **TC-ANA-01** | Insert Example Job Description | Click "Insert Example" on Job Description card. | Sample JD button | Populates Job Title (`Frontend Developer Intern`), Company (`BrightStack Labs`), and JD textarea with character count. | Form fields populated instantly; counter updates. | **PASS** |
| **TC-ANA-02** | Input Validation Before Analysis | Leave resume or JD empty; inspect "Analyze Resume" button. | Empty inputs | Button remains disabled (`opacity: 0.55`, `cursor: not-allowed`); prevents empty analysis submissions. | Button disabled until both inputs are satisfied. | **PASS** |
| **TC-ANA-03** | Core Skill Matching Calculation | Upload resume matching 6 of 13 skills; click "Analyze Resume". | Aarav Sharma Resume vs Frontend JD | Match percentage = $\frac{6}{13} \times 100 = 46\%$; labeled as "Moderate Match"; redirects to Results. | Score computed accurately as 46% Moderate Match. | **PASS** |
| **TC-ANA-04** | Nice-to-Have Skill Segregation | Analyze JD containing `"Nice to Have: Node.js, Firebase, Figma"`. | Sample JD | Main score is NOT penalized by optional skills; optional skills displayed under "Preferred Bonus Skills". | Preferred skills separated cleanly into bonus section. | **PASS** |
| **TC-ANA-05** | Custom Target Skills Addition | Add comma-separated skills in Custom Skills input. | `"Selenium, Jira"` | Tag chips appear (`+ Selenium`, `+ Jira`); included in analysis and categorized as `[Custom]`. | Custom skills merged seamlessly into analysis. | **PASS** |
| **TC-ANA-06** | Deterministic Results Consistency | Run analysis with same resume and JD multiple times. | Identical inputs | Produces identical match score, matched skills, and recommendations every single time. | 100% deterministic outputs confirmed. | **PASS** |

---

### Module 4: Results & Report Generation (TC-REP)

| Test ID | Test Scenario | Preconditions & Test Steps | Test Data | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|:---:|
| **TC-REP-01** | Visual Gauge & Breakdown Badges | View Results page after successful analysis. | Completed analysis | Circular SVG ring reflects score; skill chips displayed in distinct colors for Matched, Missing, and Additional. | SVG gauge and color/icon-paired chips render properly. | **PASS** |
| **TC-REP-02** | Download Text Summary Report | Click "Download (.txt)" button on Results page. | User click | Triggers browser download of `ResumeIQ-<job-title>.txt` containing structured match summary. | Text file downloads with complete analysis details. | **PASS** |
| **TC-REP-03** | Print-to-PDF Formatting | Click "Print / Save PDF" button. | User click | Opens browser print dialog; `@media print` CSS hides sidebar and top bar, formatting clean report pages. | Print stylesheet applies cleanly without UI clutter. | **PASS** |

---

### Module 5: History Persistence & Backup (TC-HIST)

| Test ID | Test Scenario | Preconditions & Test Steps | Test Data | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|:---:|
| **TC-HIST-01** | LocalStorage Persistence on Reload | Complete an analysis; refresh page (F5); navigate to History. | Browser refresh | Saved analysis record remains intact; Dashboard metrics persist across sessions. | Analysis record and stats persisted completely. | **PASS** |
| **TC-HIST-02** | Search & Score Filter | On History page, enter query in search bar and select filter dropdown. | Search `"Frontend"`, Filter `"Moderate"` | Table/cards filter dynamically to matching records; shows correct count (`Showing 1 of 1`). | Search and tier filters execute in real time. | **PASS** |
| **TC-HIST-03** | Record Deletion Confirmation | Click trash icon on analysis card; confirm in modal. | Target record | Confirmation modal prompts user; upon confirmation, record is removed from storage and view updates. | Record removed cleanly with confirmation modal. | **PASS** |
| **TC-HIST-04** | JSON Backup Export & Import | In Settings, click "Export Backup (.json)"; then upload file via "Import Backup". | `resumeiq-backup.json` | Successfully downloads JSON backup; import validates structure and restores records and settings. | Backup exported and imported with merge validation. | **PASS** |

---

### Module 6: UI Responsiveness & Dark Mode (TC-UI)

| Test ID | Test Scenario | Preconditions & Test Steps | Test Data | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|:---:|
| **TC-UI-01** | Mobile Layout & Navigation Drawer | Resize viewport to mobile screen size (390 x 844 px). | Viewport width 390px | Sidebar collapses; hamburger menu button appears; opening drawer displays menu with no horizontal page scroll. | Responsive drawer functions properly; scrollWidth <= innerWidth. | **PASS** |
| **TC-UI-02** | Theme Switching (Light / Dark) | In Settings, toggle between Light Mode and Dark Mode. | Theme buttons | `data-theme` attribute on root element toggles; background and text tokens update with high contrast. | Light and Dark modes switch instantly across all pages. | **PASS** |

---

### Module 7: Database Auth, Live Jobs API & Email Integration (TC-DB / TC-API)

| Test ID | Test Scenario | Preconditions & Test Steps | Test Data | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|:---:|
| **TC-DB-01** | Create Username & Password in Database | Open Create Account tab; enter username, full name, email, password; submit. | `vinayak_demo` / `pass1234` | Password hashed with SHA-256; new user row inserted into Supabase `app_users` table (or local fallback). | User created and logged in; row visible in `app_users`. | **PASS** |
| **TC-DB-02** | Login with Username & Password | Click Logout; switch to Login tab; enter created username and password. | `vinayak_demo` / `pass1234` | Authenticates user against `app_users`, loads dashboard and user's saved `resume_analyses` rows. | Login succeeds and user's history loads from database. | **PASS** |
| **TC-DB-03** | Save & Delete Analysis Rows in DB | Run a resume analysis while signed in; verify row in `resume_analyses`; delete record. | Sample Resume + JD | Inserts row linked by `user_id` into `resume_analyses`; deletion removes row from DB and UI. | Row persisted and deleted cleanly in database. | **PASS** |
| **TC-API-01** | Fetch Live Jobs via Public API | On Analyzer, click "Fetch Live Jobs (API)", search `"react"`, click "Use Job". | Keyword `"react"` | Calls Remotive Public Jobs API, strips HTML tags, populates Job Title, Company, and Description. | Live job listings returned and inserted into form. | **PASS** |
| **TC-API-02** | Send Report via Email API | On Results page, click "Email Report", enter email, click "Send via API" (or "Open Mail App"). | `student@college.edu` | Sends formatted report via EmailJS or `/api/send-report` (or opens pre-filled mailto fallback). | Email request formatted and dispatched with status feedback. | **PASS** |

---

## 4. Student Viva / Examiner Q&A Guide

### Q1: Why use regular expression lookarounds instead of `String.includes()`?
> **Answer:** `String.includes("C")` would falsely match inside words like `"CSS"`, `"React"`, or `"Certified"`. By using boundary patterns `(?<![a-zA-Z0-9_+#.-])<term>(?![a-zA-Z0-9_+#-]|\\.[a-zA-Z0-9_])`, we guarantee that single-letter languages like `"C"` or short acronyms like `"Go"` only match as discrete technical tokens.

### Q2: How does the application parse PDFs without a backend or paid API?
> **Answer:** ResumeIQ integrates Mozilla's `pdfjs-dist` library running in a browser Web Worker. The binary PDF array buffer is parsed directly in client memory, extracting text content items and clustering them by their vertical Y-coordinates to maintain sentence flow and privacy.

### Q3: What happens if `localStorage` is cleared or corrupted?
> **Answer:** Every storage interaction is wrapped in safe `try/catch` handlers inside `storage.js`. If data is malformed or storage is full, the application falls back safely to empty arrays and defaults without throwing uncaught runtime exceptions. In addition, the user can export and import JSON backups at any time.
