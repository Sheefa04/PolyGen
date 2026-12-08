# PolyGen – Module Documentation

This document describes all 12 core modules implemented in **PolyGen** (verified directly in [backend/main.py](file:///C:/Users/Arbaj%20M%20Jamadar/Desktop/PolyGen/backend/main.py) and [frontend/src/App.tsx](file:///C:/Users/Arbaj%20M%20Jamadar/Desktop/PolyGen/frontend/src/App.tsx)).

---

## 1. User Interface Module

- **Purpose**: Provide a clean, responsive dashboard where users can switch between Studio, My Creations, and User Profile, write prompts, upload reference images, inspect object properties, and export 3D scenes.
- **Working**: Renders the sidebar navigation, workspace header (with local/authenticated session controls and auth modal), live 3D preview card, Idea-to-Object prompt console, reference image upload box, and right-side Inspector panel. Keeps the Studio section mounted (`display: grid` / `none`) so the WebGL canvas is not destroyed when switching views.
- **Technologies Used**: React 19, TypeScript, Vite, CSS (`App.css` with `#F7F7F3` off-white background and `#8EAA9B` / `#587363` sage accents, DM Sans / Manrope fonts), Lucide React icons.
- **Input**: User clicks, text prompts, Inspector field changes, view switches, and authentication form submissions.
- **Output**: Interactive studio views, live Inspector fields, status messages, and modal dialogs.

---

## 2. Authentication Module

- **Purpose**: Allow users to register accounts, sign in securely, stay logged in via JWT tokens, and protect access to their backend-stored 3D creations.
- **Working**:
  - **Signup (`POST /api/auth/signup`)**: Validates email format and password length (minimum 8 characters), hashes the password with a random 16-byte hex salt using `PBKDF2-HMAC-SHA256` (600,000 iterations), stores the user in SQLite, and returns an `HS256` JWT token (60-minute expiry).
  - **Login (`POST /api/auth/login`)**: Verifies the password hash using constant-time `hmac.compare_digest` and issues a fresh JWT token.
  - **Session Check (`GET /api/auth/me`)**: Validates the `Authorization: Bearer <token>` header using `get_current_user()` on app startup and returns the active user profile.
- **Technologies Used**: FastAPI, `python-jose[cryptography]` (`jwt`, `JWTError`), Python `hashlib` (`pbkdf2_hmac`), `secrets`, `hmac`, React state + `localStorage` (`polygen_token`).
- **Input**: User email, password, and Bearer JWT token in HTTP headers.
- **Output**: JWT `access_token`, user object (`id`, `email`, `created_at`), or HTTP 400 / 401 / 409 error responses.

---

## 3. Multilingual Prompt Processing Module

- **Purpose**: Understand natural-language 3D requests written in English, Hindi (Devanagari), and Hinglish (Romanized Hindi), and route modifier-only updates locally vs. full shape requests to the backend.
- **Working**:
  - **Normalization**: `normalize_prompt()` (backend) and `normalizePrompt()` (frontend) convert text to lowercase, apply Unicode `NFC` normalization (keeping Devanagari characters consistent), replace punctuation and hyphens with spaces, and collapse extra whitespace.
  - **Whole-Word & Phrase Matching**: `contains()` (backend) and `promptHasAny()` / `promptHasAnyText()` (frontend) pad text with spaces (`" " + text + " "`) so short keywords never accidentally match inside unrelated words.
  - **Modifier Routing (`handleSubmit`)**: Checks whether a prompt modifies the currently selected object (colour/dimension words without a new shape phrase or multi-object separator) or requests new object generation via `POST /api/prompt`.
- **Technologies Used**: Python (`unicodedata`, `re`), FastAPI, TypeScript (`Set`, Unicode NFC normalization).
- **Input**: Raw natural-language prompt string (1–1,000 characters), e.g., `"Ek laal gola aur neela shanku"`.
- **Output**: Normalized text and structured classification (modifier-only update vs. backend `/api/prompt` object array).

---

## 4. Shape Recognition Module

- **Purpose**: Identify which supported 3D primitive shape the user wants to generate.
- **Working**: Matches normalized prompt text against `SHAPE_ALIASES` covering five shapes (`cube`, `sphere`, `cylinder`, `cone`, `torus`) across English, Hindi, and Hinglish terms (e.g., `sphere`/`ball`/`orb`/`gola`/`gend`/`गोला`, `cylinder`/`pipe`/`tube`/`belan`/`बेलन`, `cone`/`funnel`/`shanku`/`शंकु`, `torus`/`ring`/`donut`/`chhalla`/`छल्ला`, `cube`/`box`/`block`/`dabba`/`ghan`/`घन`). If no recognized shape is found on `/api/prompt`, returns a clear `"Shape not recognised"` message.
- **Technologies Used**: Python (`SHAPE_ALIASES`, `contains()`), FastAPI (`PromptRequest`), TypeScript (`ShapeType`).
- **Input**: Normalized prompt segment.
- **Output**: One of `"cube"`, `"sphere"`, `"cylinder"`, `"cone"`, or `"torus"` (plus default `BASE_DIMENSIONS`), or `None` if unrecognized.

---

## 5. Colour Recognition Module

- **Purpose**: Detect colour names in English, Hindi, and Hinglish and convert them into standard hex colour codes.
- **Working**:
  - **Backend (`COLOR_ALIASES`)**: Supports 15 colours (red, blue, green, yellow, orange, purple, black, white, pink, brown, grey, cyan, sky blue, magenta, light green) and uses longest-match sorting (`max(color_matches, key=lambda item: item[0])`) so multi-word colours like `"light green"` or `"आसमानी नीला"` override single-word `"green"` or `"blue"`.
  - **Frontend (`COLOR_MODIFIER_RULES`)**: Lists multi-word colours (`sky blue`, `light green`) before single-word `blue` and `green` and uses `promptHasAnyText()` so modifier-only prompts like `"Make it pink"` or `"Isko aasmani neela karo"` map cleanly to the same hex values.
- **Technologies Used**: Python dictionary & tuple aliases, TypeScript `COLOR_MODIFIER_RULES`.
- **Input**: Normalized prompt string.
- **Output**: Hex colour string (e.g., `#FF0000`, `#87CEEB`, `#90EE90`) or `None` / existing object colour when omitted.

---

## 6. Dimension Recognition Module

- **Purpose**: Adjust overall scale, height, width, and depth from descriptive words in English, Hindi, and Hinglish without unintended double-scaling.
- **Working**: Starts from `BASE_DIMENSIONS` (full prompts) or the selected object's current dimensions (modifier-only prompts), then applies independent non-overlapping multipliers:
  - **Overall Size**: `small`/`chhota`/`छोटा` (`0.65x` all axes) vs. `large`/`big`/`bada`/`बड़ा` (`1.5x` all axes).
  - **Height**: `tall`/`long`/`lamba`/`लंबा` (`1.4x`) vs. `short`/`shorter`/`नाटा` (`0.75x`).
  - **Width**: `wide`/`broad`/`chauda`/`चौड़ा` (`1.35x`) vs. `narrow`/`narrower` (`0.75x`).
  - **Depth**: `thick`/`mota`/`मोटा` (`1.4x`) vs. `thin`/`patla`/`पतला` (`0.6x`).
  Values are clamped between `0.1` and `10.0` and formatted to 2 decimal places.
- **Technologies Used**: Python (`analyse_prompt()`), TypeScript (`getPromptDimensions()`, `ALL_DIMENSION_MODIFIER_TERMS`).
- **Input**: Normalized prompt and starting dimensions.
- **Output**: `{ width, height, depth }` object with clamped numeric strings.

---

## 7. Multi-Object Generation Module

- **Purpose**: Allow users to generate multiple 3D objects from a single prompt while keeping previously created objects in the scene.
- **Working**:
  - **Backend (`analyse_prompt_objects`)**: Splits the prompt on `,`, `;`, `and`, `aur`, `और`, and `&`, runs `analyse_prompt()` on each clause (up to 10 objects per prompt), and returns both the full `objects` list and the first object's top-level fields for backward compatibility.
  - **Frontend (`handleSubmit`)**: Iterates over `backendAnalysis.objects`, creates a separate `THREE.Mesh` and `MeshStandardMaterial` per object, positions new objects in a two-column grid (`x: ±2.5`, `z: row * -2.5`), registers each mesh in `sceneMeshesRef`, appends entries to `sceneObjects`, and selects the newly added object.
- **Technologies Used**: Python regex splitting (`re.split`), FastAPI JSON API, React state (`sceneObjects`), Three.js.
- **Input**: Multi-clause prompt (e.g., `"Create a red sphere and blue cylinder"`).
- **Output**: Multiple independent `THREE.Mesh` objects in the 3D scene and `SceneObject` entries in the Inspector list.

---

## 8. Three.js Viewer Module

- **Purpose**: Render interactive 3D geometry in real time with per-object selection, rotation, zoom, camera reset, and clean GPU resource management.
- **Working**: Initializes a `THREE.Scene` (`#F7F7F3`), `PerspectiveCamera`, `WebGLRenderer` (with soft shadows and sRGB output), ambient/directional lights, and a `GridHelper`. Pointer events (`pointerdown`, `pointermove`, `pointerup`, `pointercancel`) rotate whichever mesh is referenced by `meshRef.current` without resetting rotation during colour/dimension edits. Mouse-wheel events clamp camera distance between `2.5` and `9`. `Reset view` resets the camera to `(3, 2.4, 4)` and all mesh rotations to `(0, 0, 0)`. `ResizeObserver` adapts the canvas on resize, and `disposeMeshResources()` cleans up geometries, materials, and texture maps on unmount or scene replacement.
- **Technologies Used**: Three.js (`Scene`, `PerspectiveCamera`, `WebGLRenderer`, `MeshStandardMaterial`, `GridHelper`, geometries), Browser Pointer Events & ResizeObserver.
- **Input**: `SceneObject` list, selected object ID, mouse/touch drag gestures, and mouse wheel events.
- **Output**: Live interactive WebGL 3D canvas.

---

## 9. Image Upload and Prototype Module

- **Purpose**: Validate user-uploaded reference images on the backend and map them onto a 3D sphere as a basic textured prototype (clearly marked as preparation for future AI Image-to-3D reconstruction).
- **Working**:
  - **Validation (`handleImageUpload` + `POST /api/image/validate`)**: Checks file type (`image/png`, `image/jpeg`, `image/webp`) and size (≤ 8 MB) in the browser, reads it as base64 via `FileReader`, and sends it to FastAPI where `validate_image()` verifies base64 decoding, byte length, and file magic bytes (`PNG`, `JPEG`, `RIFF...WEBP`).
  - **Prototype Generation (`handleGenerateImageModel`)**: Uses `THREE.TextureLoader` to load the verified data URL, disposes the old geometry/texture map on the selected mesh, assigns a `SphereGeometry`, sets `material.map = texture`, and guards against async race conditions via `targetObjectId` checks.
- **Technologies Used**: Browser `FileReader`, FastAPI (`base64`, `binascii`), Three.js `TextureLoader`.
- **Input**: PNG, JPG, or WebP image file (up to 8 MB).
- **Output**: Verified image preview and a textured 3D sphere in Studio.

---

## 10. Creation Management Module

- **Purpose**: Let users save, view, reopen, update, and delete 3D scenes—supporting guest browser storage and authenticated backend SQLite storage.
- **Working**:
  - **Save / Update (`saveCreation`)**: Serializes the entire `sceneObjects` array into `creation_data` JSON. Signed-in users save/update via `POST /api/creations` and `PUT /api/creations/{id}`; guests save/update in `localStorage` (`polygen-creations`).
  - **Library & Thumbnails (`CreationThumbnail`)**: Displays saved creations as cards, each rendering a static Three.js preview thumbnail.
  - **Reopen (`openCreation`)**: Parses `creation_data` (falling back cleanly to legacy single-object creations if absent), disposes old meshes, rebuilds all saved meshes with their positions/dimensions/colours, and selects the first restored object.
  - **Delete (`deleteCreation`)**: Deletes from SQLite (`DELETE /api/creations/{id}`) when signed in, or from `localStorage` for guests.
- **Technologies Used**: React state, `localStorage`, FastAPI REST client (`fetch` with Bearer JWT), Three.js.
- **Input**: `sceneObjects`, creation name, prompt, auth token, and user actions (Save, Open, Delete, Refresh).
- **Output**: Persistent creations library and fully restored multi-object Studio scenes.

---

## 11. SQLite Database Module

- **Purpose**: Provide lightweight persistent storage for registered users and their saved 3D creations.
- **Working**: `init_database()` automatically creates `backend/polygen.db` with two relational tables on startup:
  - `users`: `id` (PK), `email` (UNIQUE), `password_hash`, `created_at`.
  - `creations`: `id` (PK), `user_id` (FK referencing `users.id` with `ON DELETE CASCADE`), `name`, `prompt`, `object_type`, `color`, `width`, `height`, `depth`, `creation_data` (JSON text), `created_at`, `updated_at`, plus index `idx_creations_user_id`.
  Database connections use a `@contextmanager` (`get_db()`) that commits on success, rolls back on error, and always closes the connection.
- **Technologies Used**: Python `sqlite3`, `contextlib.contextmanager`.
- **Input**: SQL queries from Authentication and Cloud Creations endpoints.
- **Output**: Persisted user accounts and multi-object creation records.

---

## 12. GLB Export Module

- **Purpose**: Export either the active Studio scene or any saved creation as a standard binary `.glb` (glTF 2.0) 3D asset file.
- **Working**:
  - **Live Scene (`exportCurrentCreation`)**: Collects all meshes from `sceneMeshesRef.current`.
  - **Saved Creation (`exportSavedCreation`)**: Reconstructs meshes from `creation_data` (or legacy single-object fields) with saved positions, colours, and scales.
  - **Packaging (`downloadGLB`)**: Clones geometries and materials into a temporary `exportScene`, runs `GLTFExporter.parse(..., { binary: true })`, creates a `model/gltf-binary` `Blob` URL, triggers a file download, and disposes temporary export geometries/materials without harming live scene textures.
- **Technologies Used**: Three.js `GLTFExporter`, Browser `Blob` and `URL.createObjectURL`.
- **Input**: Live `THREE.Mesh[]` or `SavedCreation` record.
- **Output**: Downloaded `.glb` binary 3D file.
