# ResumeIQ — GitHub Publishing & Live Deployment Guide

This guide explains step-by-step how to publish **ResumeIQ** to **GitHub** and make it accessible online for free via **GitHub Pages** or **Vercel** for your college assignment submission.

---

## Part 1: How to Push Code to GitHub

You can choose either **Option A (Web Browser - No installation needed)** or **Option B (Using Git CLI / GitHub Desktop)**.

---

### Option A: Upload Directly via GitHub Web Interface (Easiest & Fastest)

1. **Log in to GitHub:**
   - Go to [github.com](https://github.com/) and sign in to your account.
2. **Create a New Repository:**
   - Click the **`+`** icon in the top-right corner and select **New repository**.
   - **Repository name:** `resumeiq` (or any name you prefer).
   - **Visibility:** Select **Public**.
   - Do **NOT** check "Initialize this repository with a README" (your project already has complete documentation).
   - Click **Create repository**.
3. **Upload the Project Files:**
   - On the empty repository page, click the link: **"uploading an existing file"**.
   - Drag and drop all files and folders from your extracted `ResumeIQ` folder **EXCEPT** `node_modules` (the `.gitignore` file already ensures `node_modules` is excluded).
   - Files to drag in:
     - `src/` (folder)
     - `tests/` (folder)
     - `.github/` (folder)
     - `index.html`
     - `package.json`
     - `package-lock.json`
     - `vite.config.js`
     - `.gitignore`
     - `README.md`
     - `PROJECT_REQUIREMENTS.md`
     - `TEST_CASES.md`
     - `GITHUB_DEPLOYMENT.md`
   - Write commit message: `Initial commit - ResumeIQ assignment submission`.
   - Click **Commit changes**.

---

### Option B: Push Using Git CLI or GitHub Desktop

If you have Git installed on your laptop:

1. **Open Terminal / PowerShell** inside your `resumeiq` folder:
   ```bash
   cd "C:\Users\Vinayak Pattar\Sarvam-Ripple\demo-repo\resumeiq"
   ```

2. **Initialize Git & Commit:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: ResumeIQ - AI Resume Analyzer"
   ```

3. **Link to your GitHub repository and push:**
   ```bash
   git branch -M main
   git remote add origin https://github.com/<YOUR-USERNAME>/resumeiq.git
   git push -u origin main
   ```

*(Alternatively, you can open **GitHub Desktop**, choose **Add Existing Repository**, select the `resumeiq` folder, and click **Publish repository**).*

---

## Part 2: Going Live (Free Hosting)

Choose either **Method 1 (GitHub Pages)** or **Method 2 (Vercel)**. Both are 100% free and take under 2 minutes.

---

### Method 1: Host Live on GitHub Pages (Built-in)

The project includes an automated GitHub Actions deployment workflow (`.github/workflows/deploy.yml`).

1. Go to your repository on GitHub: `https://github.com/<YOUR-USERNAME>/resumeiq`.
2. Click **Settings** (tab at the top).
3. In the left sidebar, click **Pages** (under "Code and automation").
4. Under **Build and deployment**:
   - **Source:** Change from *"Deploy from a branch"* to **`GitHub Actions`**.
5. That's it! GitHub will automatically trigger the workflow, run `npm test`, run `npm run build`, and deploy your live site.
6. Within 1–2 minutes, your live website URL will appear at the top of the Pages settings:
   ```
   https://<YOUR-USERNAME>.github.io/resumeiq/
   ```

> **Why it works:** `vite.config.js` is already configured with `base: './'`, ensuring that all JavaScript, CSS, and PDF Web Worker assets load without broken paths on GitHub Pages!

---

### Method 2: Host Live on Vercel (Fastest 1-Click Hosting)

Vercel provides free instant HTTPS hosting for Vite/React applications.

1. Go to [vercel.com](https://vercel.com/) and sign up or log in using your GitHub account.
2. Click **Add New...** -> **Project**.
3. Select your `resumeiq` repository from the list and click **Import**.
4. Vercel automatically detects **Vite** as the framework preset:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. Click **Deploy**.
6. In about 20 seconds, your site is live with a custom URL such as:
   ```
   https://resumeiq-yourname.vercel.app
   ```

---

## Part 3: College Assignment Submission Checklist

When submitting your assignment, provide:

1. **GitHub Repository Link:**  
   `https://github.com/<YOUR-USERNAME>/resumeiq`
2. **Live Working URL:**  
   `https://<YOUR-USERNAME>.github.io/resumeiq/` (or your Vercel link)
3. **ZIP File:**  
   `ResumeIQ-Submission.zip` (located on your Desktop)
4. **Documentation Files Included:**  
   - `README.md` (Project guide & viva prep)  
   - `PROJECT_REQUIREMENTS.md` (Software Requirements Specification - SRS)  
   - `TEST_CASES.md` (Formal test cases and 100% pass verification report)  
   - `GITHUB_DEPLOYMENT.md` (Deployment guide)  
