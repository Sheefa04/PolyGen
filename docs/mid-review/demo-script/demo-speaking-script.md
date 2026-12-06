# PolyGen – Mid-Review Demo Speaking Script (5–7 Minutes)

> **Presenter Note:** Speak slowly, pause briefly between sections, and point to the screen during the live demo.  
> **Before Starting:** Fill in your name and team member names where `[YOUR NAME]` / `[TEAM MEMBERS]` appear.

---

## 1. Introduction (0:00 – 0:45)

Good morning/afternoon respected faculty members and reviewers.  
My name is **`[YOUR NAME]`**, Team Leader of our project, along with my teammates **`[TEAM MEMBER 2]`**, **`[TEAM MEMBER 3]`**, and **`[TEAM MEMBER 4]`**.

Today we are presenting **PolyGen** — a **Multilingual GenAI-based Text-to-3D and Image-to-3D Creation Studio**.  
PolyGen is a web-based 3D creation workspace where users can describe 3D objects in **English, Hindi, or Hinglish**, customize them interactively in real time, save scenes, and export them as standard `.glb` 3D files.

---

## 2. Problem Statement & Objectives (0:45 – 1:45)

Traditional 3D modelling tools like Blender or Maya are very powerful, but they have a steep learning curve for beginners, students, and non-designers. Most existing prompt-based tools also expect only English input and often make it difficult to edit individual objects after generation.

To solve this, our project has four main objectives:
1. Allow beginners to generate 3D objects using simple **English, Hindi, and Hinglish** text prompts.
2. Provide an interactive **3D Studio** where users can build multi-object scenes and edit each object's colour, dimensions, name, and rotation independently.
3. Provide **user authentication and cloud/local persistence** so creations can be saved, reopened, updated, and exported as `.glb` models.
4. Prepare a clean **Image-to-3D prototype workflow** as a foundation for integrating real generative AI 3D reconstruction models in the next phase.

---

## 3. Technology Stack & Architecture (1:45 – 2:45)

*(Show Architecture Slide / Diagram)*

PolyGen uses a modern client-server architecture:
- **Frontend:** React 19, TypeScript, Vite, Lucide React icons, and **Three.js** for real-time WebGL 3D rendering and `GLTFExporter` for binary `.glb` export.
- **Backend:** Python with **FastAPI** for fast REST APIs.
- **Database & Security:** **SQLite** database (`polygen.db`) with **PBKDF2-HMAC-SHA256** password hashing and **JWT** token authentication.

When a user enters a full prompt, the React frontend sends it to FastAPI's `/api/prompt` endpoint. Our deterministic multilingual parser normalizes the text, splits multi-object clauses, and identifies the shape, colour, and dimensions across 5 shapes and 15 colours.  
For quick modifier prompts like `"Make it pink"`, the frontend updates the selected Three.js mesh directly while keeping its rotation intact.

*(Be honest if asked: currently generation uses deterministic multilingual keyword parsing and procedural Three.js geometry, and we are planning external AI Text-to-3D / Image-to-3D integration next.)*

---

## 4. Live Application Demonstration (2:45 – 5:15)

Now let me show you the working PolyGen application live.

1. **Initial Dashboard:**  
   When PolyGen opens, the Studio displays a default sage-green cube in our Three.js viewer. I can drag with the mouse to rotate it, scroll to zoom, and click **Reset view** to return to the default angle.

2. **English, Hindi & Hinglish Prompts:**  
   - First, I type `"Create a red sphere"` and click **Preview idea** — a red sphere appears while keeping existing objects in the scene.  
   - Next, I type a Hindi prompt: `"हरा घनाकार"` — PolyGen recognizes Hindi Unicode text and adds a green cube.  
   - Next, I type a Hinglish prompt: `"ek aasmani neela shanku banao"` — a sky-blue cone is added.

3. **Multi-Object Selection & Modification:**  
   - On the right side in the **Inspector**, under **Scene Objects**, all generated objects are listed.  
   - I select the cylinder or sphere, drag to rotate only that object, and then type a modifier prompt like `"Make it pink"` or `"Make it taller and wider"`. Notice that the colour and size update **without resetting the object's rotation**.  
   - I can also manually adjust the name, colour picker, and exact width, height, and depth values.

4. **Image Upload & Basic 3D Prototype:**  
   - Below the prompt console, I upload a PNG/JPG/WebP image. The backend validates the file size and image header magic bytes via `/api/image/validate`.  
   - Clicking **Generate basic 3D prototype** maps that verified image as a texture onto a 3D sphere. (As noted right in the UI, this is a textured sphere prototype preparing our pipeline for full AI Image-to-3D reconstruction.)

5. **Save, My Creations & GLB Export:**  
   - Clicking **Save creation** stores the complete multi-object scene (`creation_data` JSON) either in SQLite (for signed-in users) or browser `localStorage` (for guests).  
   - Switching to **My creations** shows all saved cards with live 3D thumbnails. I can click **Open** to restore the entire multi-object scene back into Studio, or click **Export GLB** to download a standard binary `.glb` 3D file.

---

## 5. Testing & Results (5:15 – 5:50)

During our Mid-Review testing:
- Backend Python syntax checks and automated endpoint/parser tests passed for English, Hindi, Hinglish, multi-object prompts, JWT auth, SQLite CRUD, and image validation.
- Frontend TypeScript compilation, `oxlint` (0 errors, 0 warnings), and Vite production build succeeded cleanly.
- Manual browser tests verified multi-object rotation, colour/dimension updates, saved scene reopening, and binary `.glb` downloads.

---

## 6. Limitations & Future Scope (5:50 – 6:25)

At this Mid-Review stage, our honest current limitations are:
- Shape generation currently uses 5 procedural Three.js primitives rather than complex AI-generated organic meshes.
- Image-to-3D currently produces a textured sphere prototype rather than multi-view 3D reconstruction.
- Individual object rotation values are not yet persisted inside saved `creation_data`.

By our final deadline and future scope, we plan to:
1. Add per-object deletion, scene reset/clear, and delete confirmation in Studio and My Creations.
2. Add a formal `pytest` regression suite and update all project documentation.
3. Evaluate and integrate an actual AI Text-to-3D and Image-to-3D provider with asynchronous job handling and `GLTFLoader`.

---

## 7. Conclusion (6:25 – 6:45)

To summarize, **PolyGen** demonstrates a clean, working multilingual Text-to-3D studio with real-time Three.js multi-object editing, secure authentication, persistent scene saving, and `.glb` export.  
Thank you for your time and feedback. We are now happy to answer your questions.
