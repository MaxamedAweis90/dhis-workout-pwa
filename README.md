# DHIS — Jir-Dhis & Workout Planner PWA

**DHIS** is a progressive web application for structured strength training (*Jir-Dhis*) and workout planning.

---

## Brand Palette

| Role | Name | Hex |
| :--- | :--- | :--- |
| Primary Surface | Warm Alabaster | `#F7F6F2` |
| Primary Ink / Contrast | Espresso Slate | `#1E1D1B` |
| Brand Accent | Amber Gold | `#D99B26` |

Brand logo assets are stored under [`assets/branding/`](./assets/branding/).

---

## Repository Structure (Pre-Phase 1 Baseline)

```text
dhis-workout-pwa/
├── .gitignore
├── README.md
├── assets/
│   └── branding/              # DHIS logos (icon-only, landscape, stacked)
└── plan/                      # Developer-owned immutable specifications
    ├── .gitkeep
    └── github_setup_guide_pre_phase_1.md
```

---

## 7-Phase Development Workflow V3

This repository follows the **7-Phase Development Workflow V3** lifecycle with strict phase isolation and immutable specifications under `/plan`:

1. **Phase 1 — Architecture, Scope Isolation & Tooling Lock** (`docs(phase-1)`)
2. **Phase 2 — Database Schema & ERD Lock** (`docs(phase-2)`)
3. **Phase 3 — Backend Engine & LiteClient Verification Suite** (`feat(phase-3)`)
4. **Phase 4 — UI Wireframes & 4-State Definitions** (`docs(phase-4)`)
5. **Phase 5 — Frontend Anti-Slop Directory Architecture** (`feat(phase-5)`)
6. **Phase 6 — Component Assembly & Live API Bindings** (`feat(phase-6)`)
7. **Phase 7 — Production Audit & Vercel Deployment** (`release(phase-7)`)

### Branching Strategy

- **`main`**: Production-ready, audited releases only (locked until Phase 7).
- **`dev`**: Active integration branch across Phases 1–6.
