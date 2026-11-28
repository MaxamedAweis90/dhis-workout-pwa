# Pre-Phase 1: GitHub Repository & Workspace Governance Setup (`DHIS`)

> **AI IMMUTABILITY & SPEC GOVERNANCE CLAUSE**
> **CRITICAL DIRECTIVE FOR ALL AI AGENTS:**
> 1. **Zero Scope Deviation:** Build features strictly as defined in this specification. Refuse undocumented requests until formally added to specifications.
> 2. **Absolute File Immutability:** DO NOT EDIT, OVERWRITE, OR DELETE ANY CONTENT IN THIS SPECIFICATION FILE. Spec revisions are strictly developer-owned.

---

## 1. Pre-Phase 1 Objective
Establish a clean, standardized root repository structure (`dhis-workout-pwa`) on GitHub before starting **Phase 1 (Architecture, Scope Isolation & Tooling Lock)** so that all upcoming `/plan/*` documentation, brand assets, `/server`, and `/client` directories remain strictly version-controlled and isolated by phase.

---

## 2. Target Repository Folder Structure (Pre-Phase 1 Baseline)
At the completion of Pre-Phase 1, the root directory must contain only the planning workspace, brand assets, and repository configuration—**zero application code** is permitted at this stage:

```text
dhis-workout-pwa/
├── .gitignore                 # Standard Node, React/Vite, env, and OS ignores
├── README.md                  # Project overview: DHIS (Jir-Dhis & Workout PWA)
├── github_guide.md            # Pre-Phase 1 setup & governance record (this file)
├── assets/
│   └── branding/              # DHIS logos (icon-only, landscape, stacked)
└── plan/                      # Developer-owned immutable specs (populated in Phase 1–4)
    └── .gitkeep
```

---

## 3. GitHub Setup & Branching Strategy

### Step A: Create the Remote GitHub Repository
1. Log into GitHub and create a new repository named **`dhis-workout-pwa`** (Private or Public based on your portfolio preference).
2. Leave **"Add a README file"**, **".gitignore"**, and **"License"** unchecked on GitHub so you can push a clean local history without merge conflicts.

### Step B: Branching & Commit Discipline (Aligned with V3 Phases)
* **`main`**: Production-ready, audited releases only (locked until Phase 7).
* **`dev`**: Active integration branch across Phases 1–6.
* **Phase Tags / Commits**:
  * `chore(pre-phase-1): initialize repository structure and governance`
  * `docs(phase-1): lock specs.md, tools.md, business_plan_v1.md, and v2-roadmap.md`
  * `docs(phase-2): lock schema.dbml, ERD diagrams, and db-schema.md`
  * `feat(phase-3): scaffold /server engine and LiteClient verification suite`
  * `docs(phase-4): lock /plan/ui/screens/* wireframes and 4-state definitions`
  * `feat(phase-5): scaffold /client anti-slop directory architecture`
  * `feat(phase-6): assemble frontend components and live API bindings`
  * `release(phase-7): production audit and Vercel deployment`

### Step C: Root `.gitignore` Policy
Ensure the root `.gitignore` covers:
* Environment files: `.env`, `.env.local`, `.env.*.local`
* Dependencies & builds: `node_modules/`, `dist/`, `build/`, `.vite/`
* Logs & OS artifacts: `*.log`, `.DS_Store`, `Thumbs.db`

---

## 4. Antigravity Execution Prompt (Pre-Phase 1)

Copy and paste the prompt below directly into **Antigravity** to initialize your local workspace and link it to GitHub:

```text
PRE-PHASE 1: REPOSITORY INITIALIZATION & GOVERNANCE SETUP

Read github_guide.md in the root directory. Do NOT write any application code, package.json files, or scaffold /client or /server yet.

Execute the following setup tasks strictly:
1. Initialize a Git repository in the project root (`git init`) and ensure the default branch is named `main`.
2. Create a root `.gitignore` configured for Node.js, TypeScript, Vite/React, environment variables (`.env*`), and OS/editor temporary files.
3. Create the directory structure:
   - `/assets/branding` (place any existing DHIS logo files here if present in the workspace)
   - `/plan` (add a `.gitkeep` placeholder file)
4. Create a clean `README.md` introducing **DHIS — Jir-Dhis & Workout Planner PWA**, noting the Warm Alabaster (`#F7F6F2`), Espresso Slate (`#1E1D1B`), and Amber Gold (`#D99B26`) palette and the 7-Phase Development Workflow V3 lifecycle.
5. Create the `dev` branch from `main` (`git checkout -b dev`), stage all files, and create the initial commit:
   `chore(pre-phase-1): initialize dhis-workout-pwa workspace and governance`
6. Output the exact `git remote add origin <URL>` and `git push -u origin main && git push -u origin dev` commands ready for me to connect my remote GitHub repository.
```