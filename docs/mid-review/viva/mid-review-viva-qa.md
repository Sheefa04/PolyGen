# PolyGen – Mid-Review Viva Questions & Answers (45 Q&A)

Prepared strictly from the verified PolyGen codebase (`backend/main.py`, `frontend/src/App.tsx`, `docs/progress-log.md`).

---

## Section 1: Project Introduction & GenAI Basics

**Q1. What is PolyGen?**  
**A:** PolyGen is a web-based Multilingual Text-to-3D and Image-to-3D Creation Studio built with React, TypeScript, Three.js, FastAPI, and SQLite. Users can generate, customize, save, and export 3D models using English, Hindi, or Hinglish prompts.

**Q2. What problem does PolyGen solve?**  
**A:** Traditional 3D tools like Blender require complex manual modelling skills, and most AI tools only support English. PolyGen gives beginners an easy multilingual prompt console plus an interactive browser-based 3D Inspector.

**Q3. Does PolyGen currently use a paid generative AI model for Text-to-3D?**  
**A:** No. Currently PolyGen uses a deterministic multilingual keyword/alias parser in FastAPI combined with procedural Three.js geometry. Integrating an external AI Text-to-3D and Image-to-3D provider is planned for the future scope after evaluating cost and latency.

**Q4. What is the difference between procedural 3D generation and AI-based Text-to-3D?**  
**A:** Procedural generation creates exact geometric meshes mathematically (like spheres, cubes, cylinders, cones, and toruses) based on parsed rules, whereas AI Text-to-3D uses neural/diffusion models to predict arbitrary complex meshes and textures from text.

**Q5. What is Image-to-3D, and how does PolyGen currently handle images?**  
**A:** True Image-to-3D reconstructs a 3D mesh and texture from one or more 2D images using deep learning. Currently, PolyGen validates uploaded PNG/JPG/WebP images on the backend and maps them onto a 3D sphere as a basic textured prototype while preparing the pipeline for full AI reconstruction.

---

## Section 2: Multilingual Prompt Processing

**Q6. Which languages does PolyGen support?**  
**A:** English, Hindi (Devanagari script), and Hinglish (Hindi words written in the English alphabet, such as `"ek laal gola"`).

**Q7. Why is Unicode `NFC` normalization used in `normalize_prompt()`?**  
**A:** Hindi Devanagari characters (for example, nukta characters or vowel signs) can be encoded in slightly different Unicode sequences. `NFC` normalization ensures both user prompts and stored aliases match consistently.

**Q8. How does PolyGen prevent partial-word false matches (e.g., matching `"red"` inside `"hundred"`)?**  
**A:** Both `contains()` in Python and `promptHasAnyText()` in TypeScript pad the normalized prompt and alias with leading and trailing spaces (`" " + text + " "`) so only whole words or whole phrases match.

**Q9. How does PolyGen distinguish `"light green"` from `"green"`, or `"sky blue"` from `"blue"`?**  
**A:** The backend collects all matching colour aliases and picks the longest match (`max(..., key=len)`). The frontend places multi-word colour rules (`sky blue`, `light green`) earlier in `COLOR_MODIFIER_RULES` than single-word `blue` and `green`.

**Q10. How many shapes and colours are currently supported?**  
**A:** 5 shapes (`cube`, `sphere`, `cylinder`, `cone`, `torus`) and 15 colours (red, blue, green, yellow, orange, purple, black, white, pink, brown, grey, cyan, sky blue, magenta, and light green).

**Q11. How does PolyGen parse multiple objects in a single prompt?**  
**A:** `analyse_prompt_objects()` in `backend/main.py` splits the prompt using `re.split` on `,`, `;`, `and`, `aur`, `और`, and `&`, parses each clause with `analyse_prompt()`, and returns up to 10 objects in one response.

**Q12. What is a modifier-only prompt in PolyGen?**  
**A:** Prompts without a new shape creation intent (such as `"Make it pink"`, `"Ise bada kar do"`, or `"Make it taller and wider"`) are handled locally by the frontend so they update the currently selected object's colour or dimensions without creating a duplicate object.

**Q13. How were overlapping Hindi/Hinglish dimension keywords fixed?**  
**A:** Words like `chhota` / `छोटा` previously applied both uniform shrink (`0.65x`) and height shrink (`0.75x`), and `patla` / `पतला` applied both width (`0.75x`) and depth (`0.6x`). We separated the aliases cleanly so each keyword adjusts only its intended axis.

---

## Section 3: React & TypeScript (Frontend)

**Q14. Why did you choose React with TypeScript instead of plain JavaScript?**  
**A:** React makes it easy to manage interactive UI states (Studio, My Creations, Profile, Auth Modal), while TypeScript catches data-shape errors (like `SceneObject`, `Dimensions`, and `SavedCreation`) at compile time before running in the browser.

**Q15. What build tool does the PolyGen frontend use?**  
**A:** Vite (`vite build` after `tsc -b`), which gives fast hot module replacement during development and bundles the TypeScript/React app for production.

**Q16. Why is the Studio section hidden using `display: none` instead of unmounting when switching to My Creations?**  
**A:** Unmounting the Studio `<section>` would destroy the WebGL canvas and lose the active 3D scene meshes. Keeping it mounted preserves the Three.js scene seamlessly when switching tabs.

**Q17. Why does `App.tsx` use both `useState` (`selectedObjectId`) and `useRef` (`selectedObjectIdRef`, `meshRef`, `sceneMeshesRef`)?**  
**A:** React state triggers UI re-renders in the Inspector, while `useRef` stores mutable references to Three.js objects and gives pointer event listeners (attached once on mount) immediate access to the latest selected mesh without re-creating the Three.js scene.

**Q18. What `oxlint` React issues were found and fixed during cleanup?**  
**A:** Calling `setSceneObjects` inside `useEffect`, missing `sceneObjects` dependency in selection sync, and accessing `sceneMeshesRef.current` directly inside effect cleanup. We replaced effect-driven state syncing with direct handler updates (`updateSelectedSceneObject`) and captured the ref inside the effect.

---

## Section 4: Three.js & 3D Modelling

**Q19. What is Three.js?**  
**A:** Three.js is a JavaScript/TypeScript 3D graphics library built on WebGL that simplifies creating scenes, cameras, lights, geometries, materials, and rendering them in a browser canvas.

**Q20. Which Three.js classes are used in PolyGen's Studio viewer?**  
**A:** `THREE.Scene`, `THREE.PerspectiveCamera`, `THREE.WebGLRenderer`, `THREE.Mesh`, `THREE.MeshStandardMaterial`, `BoxGeometry`, `SphereGeometry`, `CylinderGeometry`, `ConeGeometry`, `TorusGeometry`, `AmbientLight`, `DirectionalLight`, `GridHelper`, and `TextureLoader`.

**Q21. How does individual object rotation work in a multi-object scene?**  
**A:** When the user selects an object from the Scene Objects list, `selectSceneObject()` updates `meshRef.current` to that object's `THREE.Mesh`. During pointer drag (`pointermove`), only `meshRef.current.rotation` (`x` and `y`) is updated, leaving all other objects untouched.

**Q22. How does PolyGen resize a 3D mesh when dimensions change?**  
**A:** Each shape has known base dimensions (e.g., `1.50` for cube, `1.80` for sphere). PolyGen computes `mesh.scale` as `desiredDimension / baseDimension` (clamped at minimum `0.01`) along X, Y, and Z.

**Q23. How does camera zoom work without distorting objects?**  
**A:** The `wheel` event adjusts the camera's distance from the origin using `camera.position.setLength(nextDistance)`, clamped between `2.5` and `9` units.

**Q24. Why is `disposeMeshResources()` needed in Three.js?**  
**A:** Three.js allocates GPU memory for geometries, materials, and texture maps (`material.map`). JavaScript garbage collection does not free GPU buffers automatically, so calling `.dispose()` prevents memory leaks when scenes are replaced or unmounted.

**Q25. Why should `downloadGLB()` not dispose `.map` textures on cloned export materials?**  
**A:** `material.clone()` copies the texture reference rather than duplicating the GPU texture. Disposing `material.map` on the export clone would remove the texture from the live mesh in the Studio viewer.

**Q26. How are multiple generated objects positioned so they don't overlap at `(0, 0, 0)`?**  
**A:** In `handleSubmit()`, new objects are placed automatically in a two-column layout (`x: ±2.5`, `z: row * -2.5`) based on `sceneObjects.length + index`.

---

## Section 5: Backend, Python, FastAPI & APIs

**Q27. Why did you choose FastAPI for the backend?**  
**A:** FastAPI is fast, supports automatic Pydantic request validation, generates interactive OpenAPI (`/docs`) documentation, and integrates cleanly with Python NLP and database logic.

**Q28. What is Pydantic's role in `backend/main.py`?**  
**A:** Pydantic models (`SignupRequest`, `LoginRequest`, `PromptRequest`, `ImageValidationRequest`, `CreationCreateRequest`, `CreationUpdateRequest`) automatically validate incoming JSON types, string lengths, and required fields, returning clear HTTP 422 validation errors if invalid.

**Q29. What is CORS and why is `CORSMiddleware` configured?**  
**A:** Cross-Origin Resource Sharing (CORS) allows the React dev server (running on `localhost:5173`) to make `fetch` requests to the FastAPI backend (`127.0.0.1:8000`) safely.

**Q30. List all REST API endpoints implemented in `backend/main.py`.**  
**A:**
- `GET /` and `GET /health` (service health)
- `POST /api/prompt` (multilingual text-to-3D parsing)
- `POST /api/image/validate` (image payload & magic-byte validation)
- `POST /api/auth/signup`, `POST /api/auth/login`, `GET /api/auth/me` (authentication)
- `POST /api/creations`, `GET /api/creations`, `GET /api/creations/{id}`, `PUT /api/creations/{id}`, `DELETE /api/creations/{id}` (saved creations CRUD)

**Q31. How does the backend validate uploaded images securely?**  
**A:** Besides checking MIME types and the 8 MB limit, `validate_image()` decodes the base64 payload strictly (`validate=True`) and inspects actual file magic bytes (`\x89PNG`, `\xff\xd8\xff` for JPEG, `RIFF...WEBP` for WebP) so disguised files are rejected.

---

## Section 6: Authentication & SQLite Database

**Q32. How are user passwords stored in SQLite?**  
**A:** Passwords are never stored in plain text. Each password gets a unique 16-byte random hex salt (`secrets.token_hex(16)`) and is hashed using `PBKDF2-HMAC-SHA256` with `600,000` iterations, stored as `salt$hash`.

**Q33. Why use `hmac.compare_digest()` during login?**  
**A:** It performs constant-time string comparison, preventing timing attacks when checking password hashes.

**Q34. What is JWT authentication and how does PolyGen use it?**  
**A:** JSON Web Token (JWT) is a signed token issued upon login/signup containing `sub` (user ID), `email`, and `exp` (60-minute expiry), signed with `HS256` using `python-jose`. Protected endpoints use `Depends(get_current_user)` to verify the Bearer token.

**Q35. Describe the SQLite database schema in `backend/polygen.db`.**  
**A:** It has two tables: `users` (`id`, `email` UNIQUE, `password_hash`, `created_at`) and `creations` (`id`, `user_id` FK with `ON DELETE CASCADE`, `name`, `prompt`, `object_type`, `color`, `width`, `height`, `depth`, `creation_data` JSON, `created_at`, `updated_at`), indexed on `user_id`.

**Q36. How does PolyGen preserve backward compatibility with older single-object saved creations?**  
**A:** When opening or exporting a saved creation, `openCreation()` and `exportSavedCreation()` check `creation_data` JSON first; if empty or invalid, they fall back to the top-level `shape`, `color`, and `dimensions` fields.

**Q37. What is the difference between Guest mode and Authenticated mode?**  
**A:** Guests save creations locally in the browser's `localStorage` (`polygen-creations`). Authenticated users store and sync creations in the FastAPI SQLite database (`polygen.db`).

---

## Section 7: GLB Export, Testing, Limitations & Future Scope

**Q38. What is the `.glb` format and why is it used?**  
**A:** `.glb` is the binary form of **glTF 2.0** (GL Transmission Format), the industry standard for sharing 3D assets across web viewers, Blender, Unity, and Unreal Engine in a single compact binary file.

**Q39. How does PolyGen export all objects in a scene as a single `.glb` file?**  
**A:** `exportCurrentCreation()` collects all meshes from `sceneMeshesRef.current`, clones them into a temporary `THREE.Scene`, and exports it with `GLTFExporter.parse(exportScene, ..., { binary: true })`.

**Q40. What dependency issue was found and fixed in `backend/requirements.txt`?**  
**A:** `backend/main.py` imported `jose`, but `python-jose` and `cryptography` were missing from `requirements.txt` (and the file had UTF-16 encoding). It was converted to UTF-8 and pinned with `cryptography==50.0.2` and `python-jose[cryptography]==3.5.0`.

**Q41. What checks and tests have been run on PolyGen?**  
**A:** Python syntax (`py_compile`), `pip check` / `pip install --dry-run`, backend API/parser checks against an isolated temporary SQLite database (English, Hindi, Hinglish, multi-object, auth, CRUD, image validation), `oxlint` (`0` errors, `0` warnings), TypeScript check (`tsc -b`), and Vite production build.

**Q42. What are the main current limitations of PolyGen?**  
**A:**
1. Only 5 basic geometric primitives are supported procedurally.
2. Image upload creates a textured sphere prototype rather than true AI 3D reconstruction.
3. Per-object delete/clear controls in Studio, per-object rotation saving in `creation_data`, and a permanent `pytest` test file are not implemented yet.
4. `CreationThumbnail` renders a separate WebGL context per card (browsers limit simultaneous WebGL contexts).

**Q43. How do you plan to integrate real AI Text-to-3D and Image-to-3D in the future?**  
**A:** By sending prompts/images from FastAPI to an asynchronous 3D generation API (or self-hosted model worker), polling/streaming job status, downloading the generated `.glb` mesh, and loading it in the frontend using Three.js `GLTFLoader`.

**Q44. Why does Vite show a chunk-size warning during `npm run build`?**  
**A:** Bundling React and the entire Three.js + `GLTFExporter` library into one JavaScript chunk produces ~852 kB, which triggers Vite's default 500 kB warning. It is non-blocking and can be optimized later with dynamic `import()` code splitting.

**Q45. What security improvements would be needed before deploying PolyGen to production?**  
**A:** Setting a strong random `POLYGEN_SECRET_KEY` environment variable instead of the development fallback, enforcing HTTPS, restricting CORS origins to the production domain, and adding rate limiting on auth endpoints.
