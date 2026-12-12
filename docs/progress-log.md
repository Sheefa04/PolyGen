# PolyGen Daily Progress Log

## 11 November 2026

### Planned Tasks
- Create project folder.
- Check software installations.
- Prepare project structure.
- Draft README.

### Completed Tasks
- 

### Errors or Issues
- 

### Next Day Plan

## Day 4 + Day 5 (14–15 November 2026)

**Project:** PolyGen – Generative Text-to-3D Asset Pipeline

### Completed and tested
- Verified frontend dashboard.
- Verified 3D Studio viewer.
- Checked saved 3D object thumbnails.
- Successfully reopened saved creations.
- Tested GLB export.
- Tested 3D rotation and zoom.
- Tested camera reset.
- Successfully tested deletion of saved creations.

### Testing Results
All the above features were tested successfully.

### Next Steps
- Review Git changes.
- Commit verified work to GitHub.
- Continue with prompt handling and API integration.

**Status:** Testing completed successfully.
## Day 7 (15 November 2026)

### Completed Tasks
- Created FastAPI backend application.
- Added CORS configuration for React frontend.
- Created home and health check endpoints.
- Created POST /api/prompt endpoint.
- Tested all backend endpoints successfully.
- Connected frontend prompt submission to FastAPI.
- Verified frontend and backend communication.
- Confirmed existing procedural cylinder generation still works.

### Next Day Plan
- Improve prompt understanding.
- Plan multilingual chatbot integration.
- Research actual AI Text-to-3D and Image-to-3D providers.

**Status:** Backend foundation and initial frontend integration completed successfully.

## Day 8 (16 November 2026)

### Completed Tasks
- Restored `frontend/src/App.tsx` and removed orphaned temporary component, resolving TypeScript compilation errors.
- Completed and tested the **Add New Creation** flow: submitting a prompt generates the 3D procedural object and automatically adds it with a unique ID to *My Creations*.
- Completed and tested the **Modify Existing Creation** flow: selecting an existing creation from *My Creations* loads all properties (shape, color, dimensions, name, prompt) into Studio with immediate 3D preview sync.
- Made creation names editable by adding an interactive name input field inside the Inspector panel.
- Fixed critical ID collision and incrementation bug in `saveCreation()` to ensure "Save changes" updates existing creations in place without creating accidental duplicate entries.
- Verified the **Delete Creation** flow: deleting an item removes it immediately from *My Creations* and `localStorage`, deselecting it cleanly if open in Studio.
- Verified **LocalStorage Persistence**: all creations persist across page reloads and refreshes under `polygen-creations`.
- Preserved existing 3D viewer features: Three.js rendering, pointer drag rotation, mouse wheel zoom, camera reset, live color/dimension updates, and binary GLB export via `GLTFExporter`.
- Verified backend endpoints (`/`, `/health`, `/api/prompt`) in FastAPI.
- Resolved React linter warnings (`oxlint` completed with 0 errors and 0 warnings).

### Files Modified
- `frontend/src/App.tsx`
- `docs/progress-log.md`

### Features Fixed or Improved
- Automatic addition of newly generated 3D creations to *My Creations* with collision-free unique IDs.
- In-place modification of existing creations preventing duplicate creation entries.
- Interactive creation name editing in the Inspector panel.
- Synchronized mesh color and dimensions directly on reopen for smooth 3D preview transitions.
- React compiler clean linting and strict type safety.

### Testing Results
- `oxlint`: 0 errors, 0 warnings.
- `tsc -b && vite build`: compiled cleanly with 0 errors.
- FastAPI backend endpoints tested and verified (`/`, `/health`, `/api/prompt`).
- Creation lifecycle tested: Add -> Modify -> Save -> Delete -> Persist in LocalStorage.

### Pending Work for Next Development Session
- Expand prompt understanding for multilingual input (Hindi, Hinglish, and English).
- Connect actual AI Text-to-3D generation backends or providers.
- Add confirmation modal or undo action for creation deletion.

**Status:** Add, Modify, Save, Delete, and 3D Studio functionality fully operational and verified.

---

## Day 9 – 18 November 2026

### Work Completed
- Started and verified the FastAPI backend.
- Tested multilingual prompt recognition in English, Hindi and Hinglish.
- Verified sphere, cylinder, cone and torus recognition.
- Verified colour detection for red, blue, green, yellow and purple.
- Verified Hindi size modification using a small cone prompt.
- Tested unsupported shape handling using a pyramid prompt.
- Inspected frontend multilingual prompt handling.
- Verified frontend and backend integration using "Ek laal gola banao".
- Confirmed the red sphere appeared successfully in the 3D viewer.

### Testing Results
- FastAPI `/health`: Healthy.
- Hinglish prompt recognition: Passed.
- Hindi prompt recognition: Passed.
- English prompt recognition: Passed.
- Shape and colour detection: Passed.
- Size detection: Passed.
- Unsupported shape handling: Passed.
- Frontend and backend integration: Passed.
- `npm run build`: Successful.
- TypeScript compilation: Successful.

### Observations
- Hindi text in PowerShell's `received_prompt` output appears incorrectly encoded, although backend recognition works.
- Vite reports a non-blocking JavaScript bundle size warning (larger than 500 kB).
- No source code was modified during this testing session.

### Pending Work
- Improve multilingual prompt vocabulary and consistency between frontend and backend.
- Investigate and fix Hindi UTF-8 display/encoding.
- Connect an actual AI Text-to-3D generation backend.
- Explore image-to-3D generation.
- Consider code splitting to reduce frontend bundle size.
- Add deletion confirmation or undo functionality.

**Status:** Existing multilingual prompt recognition and frontend-backend integration successfully tested.


---

## Day 10 – 18 November 2026

### Work Completed
- Inspected the existing multilingual prompt vocabulary in `backend/main.py`.
- Created a backup of the backend file before editing.
- Expanded shape aliases for English, Hindi and Hinglish prompts.
- Added additional vocabulary for sphere, cylinder, cone, torus and cube.
- Preserved the existing colour aliases and shape-generation logic.
- Investigated Hindi UTF-8 response handling.
- Confirmed that Hindi text is correctly received and returned by the backend; the remaining display issue is specific to PowerShell output.
- Tested the newly added vocabulary through the FastAPI `/api/prompt` endpoint.

### Testing Results
- Blue orb → Sphere: Passed.
- हरा घनाकार → Cube: Passed.
- Laal roll → Cylinder: Passed.
- Yellow conical → Cone: Passed.
- Purple doughnut → Torus: Passed.
- Green cubic → Cube: Passed.
- Python syntax check (`py_compile`): Passed.
- TypeScript compilation: Passed.
- Vite production build: Successful.
- Frontend build completed with a non-blocking bundle-size warning.

### Observations
- English, Hindi and Hinglish shape vocabulary has been expanded.
- Existing colour recognition remains functional in tested prompts.
- Backend UTF-8 processing works correctly.
- Frontend JavaScript bundle is larger than 500 kB and may benefit from code splitting.
- Current generation remains procedural and keyword-based, not genuine AI Text-to-3D generation.

### Pending Work
- Test the updated prompts in the browser and verify the 3D viewer.
- Improve multilingual colour and dimension vocabulary.
- Explore frontend bundle optimization.
- Research actual AI Text-to-3D provider integration.
- Explore image-to-3D generation.
- Consider deletion confirmation or undo functionality.

**Status:** Multilingual shape vocabulary expanded and all six new prompt tests passed. Backend syntax and frontend production build verified.

## 20 November 2026

### Work Completed
- Tested multilingual shape prompts in the frontend.
- Verified blue cube and yellow cone generation.
- Identified and fixed the issue with colour-only modification prompts.
- Updated modifier detection to recognize colour words along with dimension words.
- Expanded dimension recognition to support words such as bigger, larger, wider and narrower.
- Updated overall object-size calculation to support bigger and smaller prompts.
- Improved width modification handling for wider and narrower prompts.
- Tested English, Hindi and Hinglish modification prompts.
- Tested individual and combined size, dimension, colour and rotation modifications.
- Ran the frontend production build successfully.

### Testing Results

**Colour modifications**
- Change it to blue: Passed.
- Make it green: Passed.
- Ise neela kar do: Passed.
- Make it yellow: Passed.
- Make it orange: Passed.
- Make it black: Passed.
- Ise laal kar do: Passed.
- Make it white: Passed.

**Size and dimension modifications**
- Make it bigger: Passed.
- Make it wider: Passed.
- Make it narrower: Passed.
- Make it thicker: Passed.
- Make it thinner: Passed.
- Make it taller: Passed.
- Make it shorter: Passed.
- Make it smaller: Passed.
- Ise chhota kar do: Passed.
- Ise chauda kar do: Passed.
- Ise patla kar do: Passed.
- Ise lamba aur chauda kar do: Passed.

**Combined modifications**
- Make it bigger and change it to red: Passed.
- Ise bada aur neela kar do: Passed.
- Ise chhota aur laal kar do: Passed.
- Make it taller and wider and change it to green: Passed.
- Ise lamba aur chauda aur hara kar do: Passed.
- Rotate it and change it to purple: Passed.
- Make it bigger, rotate it, and change it to yellow: Passed.

**Other checks**
- Blue cube generation: Passed.
- Yellow cone generation: Passed.
- Rotation modification: Passed.
- TypeScript compilation: Passed.
- Vite production build: Successful.

### Observations
- Colour-only prompts can modify the existing object without requiring a new shape name.
- English, Hindi and Hinglish modification prompts work in the tested cases.
- Size, width, thickness, height, colour and rotation modifications work individually.
- Multiple modifications can be combined in a single prompt.
- The original object shape is preserved in the tested modifications.
- The frontend production build completes successfully.
- The JavaScript bundle still has a non-blocking size warning.

### Pending Work
- Continue testing additional multilingual prompts and combinations.
- Explore frontend bundle optimization.
- Continue investigating actual AI Text-to-3D integration.
- Research proper image-to-3D generation.
- Verify the 3D viewer with more complex modification combinations.
- Consider deletion confirmation or undo functionality.

**Status:** Multilingual prompt modification improvements completed and tested. English, Hindi and Hinglish size, dimension, colour and rotation combinations passed. Frontend production build successful.
## 22 November 2026 — 3D Viewer Interaction Testing

**Browser testing results**
- Generated a red sphere successfully: Passed.
- Horizontal mouse rotation: Passed.
- Vertical mouse rotation: Passed.
- Mouse-wheel zoom in and out: Passed.
- Width adjustment: Passed.
- Height adjustment: Passed.
- Depth adjustment: Passed.
- Reset View functionality: Passed.

**Observations**
- The existing 3D viewer interaction controls work correctly.
- No additional implementation was required for these tested controls.
- Backend started successfully using the project's virtual environment.
- Frontend production build completed successfully.

**Status:** Existing 3D viewer interaction features verified successfully.

## 22 November 2026 — Multi-Object Scene Implementation

**Implementation completed**
- Added support for generating multiple 3D objects in one scene.
- Existing objects remain in the scene when new objects are generated.
- Added individual object selection through the Scene Objects list.
- Implemented independent colour editing.
- Implemented independent dimension editing.
- Fixed individual object rotation for newly generated objects.
- Preserved the existing 3D viewer functionality.

**Testing results**
- Multiple object generation: Passed.
- Individual object selection: Passed.
- Individual colour editing: Passed.
- Individual dimension editing: Passed.
- Individual object rotation: Passed.
- Frontend TypeScript compilation: Passed.
- Vite production build: Successful.
- Multi-object GLB export: Passed; three meshes verified in the exported file.

**Observations**
- Newly generated objects can be selected and rotated independently.
- Existing objects remain in the scene during new object generation.
- The production build still reports a non-blocking large JavaScript chunk warning.

**Pending verification**
- Confirm Reset View behavior with multiple objects.
- Continue testing saved creations compatibility.
- Continue integration and deployment testing.

**Status:** Multi-object scene implementation completed. Individual object rotation fixed and tested. Multi-object GLB export verified.

## 23 November 2026 — 3D Viewer Verification and Debug Cleanup

**Testing completed**
- Mouse-based object rotation: Passed.
- Mouse-wheel zoom: Passed.
- Multiple objects in one scene: Passed.
- Individual object selection and rotation: Passed.
- Pointer event cleanup: Verified.
- Animation loop cleanup: Verified.
- ResizeObserver cleanup: Verified.
- Three.js renderer disposal: Verified.

**Code cleanup**
- Removed temporary POINTER DOWN debug log.
- Removed temporary POINTER MOVE debug log.
- Preserved backend analysis logging.
- Preserved existing rotation functionality.

**Build results**
- Frontend production build: Successful.
- 2,086 modules transformed.
- No build errors.
- Non-blocking JavaScript chunk size warning remains.

**Status:** 3D viewer interaction testing and debugging cleanup completed successfully.


---

## 24 November 2026 — My Creations and Saved Assets

### Work Completed
- Improved saved creation handling to preserve complete multi-object scene data.
- Added `creation_data` to local and cloud save/update requests.
- Improved saved scene restoration with validation of object properties.
- Updated GLB export to support all objects in a saved scene.
- Preserved backward compatibility with older single-object creations.

### Testing Results
- Multiple objects in one scene: Passed.
- Saved creation reopening: Passed.
- Scene restoration after reopening: Passed.
- Local browser refresh persistence: Passed.
- Full-scene GLB export: Passed.
- Delete creation functionality: Passed.
- User login: Passed.
- Cloud creation save: Passed.
- Cloud creation update: Passed.
- Updated colour and dimensions after reopening: Passed.
- Frontend TypeScript compilation: Passed.
- Vite production build: Successful.

### Observations
- Saved scenes can contain multiple objects with individual properties.
- Cloud-stored creations successfully restore the tested objects, colours and dimensions.
- The production build still reports a non-blocking JavaScript chunk size warning.

### Pending Work
- Complete Git review and push the verified changes.
- Continue improving multilingual prompt understanding.
- Explore actual AI Text-to-3D and Image-to-3D integration.

**Status:** Multi-object saving, reopening, local persistence, GLB export, deletion and tested cloud save/update workflows completed successfully.
@'
from docx import Document

path = r"docs/mid-review/report/PolyGen-Mid-Review-Report.docx"
doc = Document(path)

def update_paragraph(p):
    old = p.text
    new = old.replace("6 December 2026", "7 December 2026")
    new = new.replace("commit bb5e57d", "commit 969d5ee")
    if new != old:
        p.text = new

for p in doc.paragraphs:
    update_paragraph(p)

for table in doc.tables:
    for row in table.rows:
        for cell in row.cells:
            for p in cell.paragraphs:
                update_paragraph(p)

# Update verified Vite version
for row in doc.tables[3].rows:
    for cell in row.cells:
        for p in cell.paragraphs:
            if "Vite 8.3.6" in p.text:
                p.text = p.text.replace("Vite 8.3.6", "Vite 8.3.8")

# Correct the browser-testing description
for row in doc.tables[7].rows:
    for cell in row.cells:
        for p in cell.paragraphs:
            p.text = p.text.replace(
                "Automated Browser Walkthrough (Playwright + WebGL)",
                "Manual Browser Walkthrough (WebGL)"
            )
            p.text = p.text.replace(
                "Passed (12 screenshots + binary .glb download verified)",
                "Passed (manual UI checks; 12 screenshot files available; binary .glb export verified)"
            )

doc.save(path)
print("SUCCESS: Report updated.")
'@ | .\backend\.venv\Scripts\python.exe -
## 27 November 2026 — Multilingual Colour Recognition Improvements

### Work Completed
- Added seven additional colours: pink, brown, grey, cyan, sky blue, magenta and light green.
- Improved multilingual colour recognition for English, Hinglish and Hindi prompts.
- Added longest-alias matching so specific colours such as light green and आसमानी नीला are detected correctly.
- Preserved existing shape, dimension and multi-object prompt analysis.

### Testing Results
- Python syntax compilation: Passed.
- Direct parser tests for additional colours and multi-word aliases: Passed.
- UTF-8 Hindi API tests: Passed.
- Multi-object API regression test: Passed.
- Git whitespace check: Passed.

### Observations
- Hindi API requests should use UTF-8 encoded JSON when testing through PowerShell to avoid terminal encoding issues.

### Pending Work
- Final review and push of Day 26 changes.
- Continue improving multilingual prompt understanding.
- Explore actual AI Text-to-3D and Image-to-3D integration.

**Status:** Multilingual colour recognition improvements implemented and tested successfully.

## 27 November 2026 — Deterministic Multilingual Phrase Matching

### Work Completed
- Replaced unordered set-based alias matching with deterministic phrase matching.
- Improved recognition of multi-word shape, colour and modifier aliases.
- Updated shape and dimension modifier detection to use normalized prompt text.
- Preserved existing English, Hindi and Hinglish prompt support.
- Maintained existing multi-object prompt processing.

### Testing Results
- Python syntax compilation: Passed.
- English shape and colour regression tests: Passed.
- Size and dimension modifier tests: Passed.
- Hindi prompt recognition tests: Passed.
- Hinglish prompt recognition tests: Passed.
- Multi-object parser regression test: Passed.
- Hindi UTF-8 API test: Passed for shape and colour recognition.
- Multi-object API test: Passed.
- Git whitespace check: Passed.

### Observations
- Deterministic phrase matching avoids unreliable phrase detection caused by unordered set joining.
- PowerShell may display Hindi API response text incorrectly even when the backend recognizes the prompt correctly.

### Pending Work
- Frontend regression testing.
- Final Git review and push of Day 27 changes.
- Explore actual AI Text-to-3D and Image-to-3D integration.

**Status:** Deterministic multilingual phrase matching implemented and backend-tested successfully.

---

## 6 December 2026 — Code Review, Bug Fixes, Three.js Cleanup & Mid-Review Preparation

*Verified against Git commit history (`fad1e00` -> `8d234d5`).*

### Verified Completed Work (10 November – 6 December 2026)
- **Backend & Dependencies (`8d234d5`)**:
  - Converted `backend/requirements.txt` from UTF-16 to UTF-8 and added missing `cryptography==50.0.2` and `python-jose[cryptography]==3.5.0`.
  - Synced multilingual colour aliases across backend and frontend (`फिरोजी` / `फिरोज़ी`, `bhoora` / `bhura` / `bhoori` / `bhuri`, `asmani-neela`).
  - Removed overlapping Hindi/Hinglish dimension aliases (`chhota` / `chhoti` / `छोटा` from `short` height; `patla` / `patli` / `पतला` / `पतली` from `narrow` width) in both `backend/main.py` and `frontend/src/App.tsx`.
- **Frontend & Three.js Improvements (`8d234d5`)**:
  - Added `promptHasAnyText()` and `COLOR_MODIFIER_RULES` in `frontend/src/App.tsx` supporting all 15 colours across English, Hindi, and Hinglish modifier-only prompts, prioritizing multi-word colours (`sky blue`, `light green`) before `blue` and `green`.
  - Guarded `containsModifyAction` so multi-object prompts and creation phrases (`make it a`, `turn into`) route properly to `/api/prompt`.
  - Removed `currentMesh.rotation.set(0, 0, 0)` on modifier-only updates so user drag rotation is preserved when changing colours or dimensions.
  - Resolved all 3 `oxlint` warnings (`0 errors, 0 warnings`) by replacing effect-driven `sceneObjects` syncing with `updateSelectedSceneObject()` and capturing `sceneMeshes` cleanly inside the scene effect.
  - Added `disposeMeshResources()` and async `targetObjectId` texture-race guards for proper Three.js geometry, material, grid, and texture-map disposal.
- **Verification Results (6 December 2026)**:
  - `py_compile`, `pip check`, `pip install --dry-run -r backend/requirements.txt`: Passed.
  - Backend functional check (isolated temporary SQLite DB): Passed for `/`, `/health`, English/Hindi/Hinglish/multi-object `/api/prompt`, JWT auth, creation CRUD, and `/api/image/validate`.
  - Frontend `oxlint`: 0 errors, 0 warnings.
  - Frontend `tsc -b && vite build`: Passed (2,086 modules transformed; non-blocking >500 kB chunk-size warning remains).
- **Mid-Review Deliverables Prepared (`docs/mid-review/`)**:
  - Created System Architecture Diagram, Project Workflow Diagram, and Data Flow Diagram (PNG + editable Mermaid sources).
  - Documented all 12 core modules, individual project work distribution, 5–7 minute demo script, 45 viva Q&A, review video recording plan, editable Word report (`.docx`), editable PowerPoint deck (`.pptx`), screenshot evidence, and final submission checklist.

### Work in Progress
- Manual Mid-Review screen recording video and any remaining college-specific submission requirements.
- Manual browser walkthrough completed; key studio workflows and 12 screenshot evidence files verified on 7 December 2026.

### Planned Future Work (By 10 December 2026 & Beyond)
- Add delete confirmation modal in *My Creations*, Studio per-object delete / New Scene reset, and persistent per-object rotation saving in `creation_data`.
- Replace hardcoded localhost URLs with configurable environment-based `API_BASE_URL` and improve 401 token-expiry handling.
- Create a formal `pytest` automated test file and update `README.md` and `frontend/index.html` title.
- Evaluate and integrate real AI Text-to-3D and Image-to-3D providers with asynchronous job handling and `GLTFLoader` (pending cost and provider approval).

**Status:** Core multilingual Text-to-3D studio and subsequent fixes are available on `main` (latest verified application commit: `969d5ee`). Mid-Review documentation package audited on 8 December 2026; manual review-video recording and final submission remain pending.

## Final Review Verification (7 December 2026)

- Multi-object generation: Passed for a red sphere and blue cube.
- Multi-object save and restoration: Passed; both objects restored successfully.
- Recent Projects: Saved project visible and opens successfully.
- GLB export: Passed; exported file contains 3 mesh objects.
- GLB texture: Embedded PNG and material texture assignment verified; external visual check passed.
- Backend health endpoint: Passed (`healthy`, `PolyGen`).
- Backend prompt API: Passed for `Create a red cube`; returned cube, red colour, and expected dimensions.
- Invalid prompt handling: Unsupported shape prompt correctly returned `success: False`.
- Empty prompt validation: Empty input rejected by API validation.
- Whitespace prompt validation: Rejected with `Prompt cannot be empty.`
- Frontend production build: Passed (`tsc -b && vite build`); non-blocking bundle-size warning remains.
- Git status: Local `main` synchronized with `origin/main`; three untracked backup files remain.

**Note:** Text-to-3D currently uses procedural shape generation and prompt parsing. Real AI-powered Text-to-3D and full Image-to-3D reconstruction remain future enhancements.

## Runtime Verification (9 December 2026)

- Frontend production build: Passed (`tsc -b && vite build`); non-blocking bundle-size warning remains.
- Backend startup and health endpoint: Passed (`HTTP 200`).
- Basic 3D generation: Passed (`Create a big red cube`).
- Colour modification: Passed (`Make it blue`).
- Dimension modification: Passed (`Make it bigger`).
- Multi-object generation: Passed (red sphere and blue cube).
- Hindi/Hinglish prompt generation: Passed.
- My Creations persistence: Passed; saved creation remained after page refresh and reopened successfully.
- 3D viewer rotation and zoom: Passed.
- GLB export: Verified; exported file contains 3 mesh objects.
- Browser console: No errors observed.

**Note:** Runtime tests confirm the existing procedural generation and editing workflows. Real AI-powered Text-to-3D and full Image-to-3D reconstruction remain future enhancements.


## Image Prototype Persistence and Recent Projects (12 December 2026)

- Image prototype texture data is stored in `creation_data` using `imageTexture`.
- Oversized image data URLs are compressed or resized before storage.
- Recent Projects thumbnails support saved image textures.
- Reopening a saved image prototype restores its texture.
- Saved image prototypes support GLB export with texture loading.
- Guest localStorage save includes storage error handling.
- Normal procedural project save and restoration remain supported.
- Automated frontend build, lint, and image-persistence E2E tests reported as passed.
- Authenticated cloud persistence requires separate manual verification.

**Note:** Image-based generation currently maps an uploaded image onto a basic 3D sphere. It is a prototype, not complete AI-powered Image-to-3D reconstruction.

---

## Cloud & Guest Persistence Reliability Improvements (12 December 2026)

- Added `loadGuestCreations()` in `frontend/src/App.tsx` to safely parse and validate `localStorage` (`polygen-creations`) against malformed or partial entries.
- Added `handleExpiredSession()` and `401` handling across `loadCreations()`, `saveCreation()`, and `deleteCreation()` so expired JWT tokens clear cleanly, prompt re-login, and preserve the active Studio scene.
- Updated `handleLogout()` to restore Guest `localStorage` creations and clear `selectedCreationId`, preventing cloud creations from overwriting guest storage.
- Added double-save (`isSaving`) and empty-scene guards in `saveCreation()`, and preserved `selectedCreationId` when selecting objects in `selectSceneObject()` to prevent accidental duplicate saves.
- Added `backend/tests/test_persistence_api.py` covering signup, `/api/auth/me`, multi-object + `imageTexture` creation CRUD, and `401` invalid-token handling.
- Verified frontend build (`tsc -b && vite build`), `oxlint` (0 errors), backend `pytest` API tests, and live Playwright E2E authenticated cloud persistence (signup, save procedural + image prototype, refresh, logout/login, reopen, delete).
- Manually verified Guest creation deletion persistence in the browser: save a Guest creation, delete it, refresh the page, and confirm the deleted creation does not reappear.

---

## Tripo3D AI Backend Integration (Mocked & Verified, 12 December 2026)

- Added safe environment-variable configuration in `backend/main.py` (`TRIPO_API_KEY`, `TRIPO_API_BASE_URL`, `TRIPO_REQUEST_TIMEOUT`) and created `backend/.env.example` (`.env` remains git-ignored).
- Added separate async-job AI endpoints without disturbing `/api/prompt` or `/api/image/validate`:
  - `GET /api/ai/status`
  - `POST /api/ai/text-to-3d`
  - `POST /api/ai/image-to-3d`
  - `GET /api/ai/jobs/{job_id}`
  - `GET /api/ai/jobs/{job_id}/glb`
- Added `backend/tests/test_ai_tripo_api.py` testing unconfigured fallback (`503`), mocked Text-to-3D, mocked Image-to-3D, invalid image rejection (`400`), job polling, GLB streaming, and existing procedural `/api/prompt` compatibility.
- Frontend `GLTFLoader` integration is pending user review of the backend results; real AI calls require setting `TRIPO_API_KEY` locally.
