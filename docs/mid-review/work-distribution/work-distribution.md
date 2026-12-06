# PolyGen – Team Work Distribution Document

**Project:** PolyGen – Multilingual GenAI-based Text-to-3D and Image-to-3D Studio  
**Repository:** https://github.com/Sheefa04/PolyGen.git  
**Project Duration:** 10 November 2026 – 10 December 2026 (Mid-Review Status as of 6 December 2026)  
**Team Size:** 4 Members (Led by Team Leader)

> **Important Transparency Note:** Git commit history on `main` (`22` commits from `7be88fd` on 12 November 2026 through `8d234d5` on 6 December 2026) shows commits authored under the repository owner's Git identities (`SHEEFA J PATHAN` / `Sheefa04`), and no separate team-member roster file existed in the repository. Therefore, team member names and any member-specific task confirmations are marked clearly as **`[CONFIRM / FILL IN]`** placeholders below so nothing is fabricated.

---

## Team Roster Placeholders

| Role | Name | Roll Number / ID | Primary Area | Verification Status |
| :--- | :--- | :--- | :--- | :--- |
| **Team Leader** | `[TEAM LEADER NAME - CONFIRM]` | `[ROLL NO]` | Architecture, Backend API, Multilingual NLP, 3D Scene Integration, GitHub & QA | Verified in repository commits & progress log |
| **Team Member 2** | `[TEAM MEMBER 2 NAME - CONFIRM]` | `[ROLL NO]` | `[CONFIRM]` Frontend UI, Dashboard & Inspector Components | Proposed allocation – `[CONFIRM MEMBER CONTRIBUTION]` |
| **Team Member 3** | `[TEAM MEMBER 3 NAME - CONFIRM]` | `[ROLL NO]` | `[CONFIRM]` Three.js Viewer, GLB Export & Multi-Object Scene Testing | Proposed allocation – `[CONFIRM MEMBER CONTRIBUTION]` |
| **Team Member 4** | `[TEAM MEMBER 4 NAME - CONFIRM]` | `[ROLL NO]` | `[CONFIRM]` Documentation, Mid-Review Diagrams, Test Cases & Presentation | Proposed allocation – `[CONFIRM MEMBER CONTRIBUTION]` |

---

## Module-Wise Responsibility Matrix

| Work Area / Module | Primary Owner | Supporting Member(s) | Evidence / Status in Repo |
| :--- | :--- | :--- | :--- |
| Project Setup, Architecture & Git Integration | **Team Leader** | All Members `[CONFIRM]` | Verified (`7be88fd` .. `8d234d5`) |
| FastAPI Backend, SQLite Database & JWT Authentication | **Team Leader** | `[CONFIRM]` | Verified in `backend/main.py` (`2bd553f`, `fbeac5c`) |
| Multilingual NLP Parser (English, Hindi, Hinglish) | **Team Leader** | `[CONFIRM]` | Verified (`8c64f91`, `7865965`, `fad1e00`, `8d234d5`) |
| React + TypeScript Dashboard, Inspector & CSS Theme | **Team Member 2** `[CONFIRM]` | Team Leader | Implemented in `frontend/src/App.tsx` & `App.css` `[CONFIRM]` |
| Three.js 3D Viewer, Multi-Object Scene & GLB Export | **Team Member 3** `[CONFIRM]` | Team Leader | Implemented in `frontend/src/App.tsx` (`9f5ceaa`, `9fcf627`) `[CONFIRM]` |
| Image Upload Validation & Textured Sphere Prototype | **Team Member 2 / 3** `[CONFIRM]` | Team Leader | Implemented in `/api/image/validate` & `App.tsx` `[CONFIRM]` |
| My Creations (Cloud CRUD & LocalStorage Persistence) | **Team Leader** | Team Member 2 `[CONFIRM]` | Implemented (`b1b5326`, `fbeac5c`, `f30bcfd`) `[CONFIRM]` |
| Mid-Review Documentation, Diagrams, PPT, Report & Viva Prep | **Team Member 4** `[CONFIRM]` | All Members | Prepared in `docs/mid-review/` `[CONFIRM]` |
| Manual Regression Testing, Screenshots & Demo Video | **All Members** `[CONFIRM]` | Team Leader | Checklist prepared; manual browser screenshots/video `[PENDING]` |

---

## Detailed Role Summary (To Be Confirmed by Team)

### 1. Team Leader (`[TEAM LEADER NAME - CONFIRM]`)
- **Verified / Assigned Responsibilities:**
  - Defined system architecture and connected React frontend to FastAPI backend.
  - Built SQLite schema (`users`, `creations`), PBKDF2 password hashing, and JWT authentication.
  - Developed multilingual prompt processing (English, Hindi, Hinglish) and multi-object parsing.
  - Reviewed code, resolved dependency/parser/disposal bugs, and coordinated Git commits.

### 2. Team Member 2 (`[TEAM MEMBER 2 NAME - CONFIRM]`) — `[CONFIRM]`
- **Proposed / Assigned Responsibilities:**
  - Assisted with Studio, My Creations, and User Profile UI layouts and sage-green styling.
  - Assisted with Inspector controls (name, colour picker, dimension inputs) and authentication forms.
  - Participated in prompt testing (English/Hindi/Hinglish) and UI responsiveness checks.

### 3. Team Member 3 (`[TEAM MEMBER 3 NAME - CONFIRM]`) — `[CONFIRM]`
- **Proposed / Assigned Responsibilities:**
  - Assisted with Three.js scene setup, lighting, grid, pointer drag rotation, and zoom.
  - Assisted with multi-object scene rendering, Reset View, and `GLTFExporter` `.glb` export verification.
  - Participated in image upload validation and sphere prototype testing.

### 4. Team Member 4 (`[TEAM MEMBER 4 NAME - CONFIRM]`) — `[CONFIRM]`
- **Proposed / Assigned Responsibilities:**
  - Prepared and formatted Mid-Review documentation, module descriptions, DFD/architecture/workflow materials, and submission checklist.
  - Coordinated progress log verification, viva Q&A preparation, presentation slides, and review video recording plan.

---

### Action Required Before Submission
1. Replace all `[TEAM ... NAME - CONFIRM]` and `[ROLL NO]` placeholders with actual team member names and roll numbers.
2. Confirm or adjust each member's assigned tasks in the table above so it accurately reflects every team member's contribution during the Mid-Review viva.
