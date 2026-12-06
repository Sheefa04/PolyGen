# PolyGen – Mid-Review Video Preparation & Recording Plan

> **Important Note:** An automated browser session cannot record a narrated screen video with your voiceover. **Manual screen recording (e.g., using OBS Studio, Windows Xbox Game Bar `Win+G`, or Clipchamp) is required** to produce the final `.mp4` review video. Follow the complete script and checklist below.

---

## 1. Recommended Technical Setup (Before Recording)

- **Resolution:** 1920 × 1080 (1080p) or 1440 × 900, 30 fps.
- **Audio:** Quiet room, clear microphone test (10-second test clip before full recording).
- **Browser Setup:** Chrome/Edge at 100% zoom, bookmarks bar hidden, clean tab showing `http://localhost:5173`.
- **Servers Running:**
  - Terminal 1 (Backend): `cd "C:\Users\Arbaj M Jamadar\Desktop\PolyGen\backend"` → `.\.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000`
  - Terminal 2 (Frontend): `cd "C:\Users\Arbaj M Jamadar\Desktop\PolyGen\frontend"` → `npm.cmd run dev`

---

## 2. Suggested Demonstration Order

1. **Title & Project Overview (Slide 1 / Title Card or Dashboard View)**
2. **Initial 3D Studio & Basic Viewer Controls** (Drag rotation, zoom, Reset view)
3. **English Text-to-3D Prompt** (`Create a red sphere`)
4. **Hindi & Hinglish Multilingual Prompts** (`हरा घनाकार`, `ek aasmani neela shanku banao`)
5. **Multi-Object Scene & Independent Selection** (`Create a red sphere and blue cylinder`)
6. **Modifier-Only Prompts & Inspector Edits** (`Make it pink`, `Make it taller and wider`, manual colour/dimension edits showing rotation is preserved)
7. **Image Upload & Textured Sphere Prototype** (Upload sample PNG → Verify → `Generate basic 3D prototype`)
8. **Authentication / Save Creation / My Creations / Reopen** (Save multi-object scene → Switch to My Creations → Open saved scene)
9. **Full-Scene GLB Export** (Click `Export GLB` → Show downloaded `.glb` file)
10. **Closing Summary**

---

## 3. Scene-by-Scene Storyboard & Recording Script (Target: ~4–5 Minutes)

| Scene # | Time | Visual on Screen | Spoken Voiceover Script |
| :--- | :--- | :--- | :--- |
| **Scene 1: Intro** | 0:00–0:25 | PPT Title Slide or PolyGen Studio Dashboard | *"Hello everyone, I am `[YOUR NAME]`. Today I am presenting PolyGen, our Multilingual Text-to-3D and Image-to-3D Creation Studio built using React, TypeScript, Three.js, FastAPI, and SQLite."* |
| **Scene 2: Initial Studio** | 0:25–0:50 | Studio loaded with default cube; mouse drag rotate, scroll zoom, click `Reset view` | *"When PolyGen opens, the Studio shows an interactive Three.js viewer. We can rotate the object with the mouse, zoom using the scroll wheel, and click Reset view to return to the default camera angle."* |
| **Scene 3: Multilingual Prompts** | 0:50–1:40 | Type `Create a red sphere` → click `Preview idea`; then type `हरा घनाकार` → click; then `ek aasmani neela shanku banao` → click | *"PolyGen understands prompts in English, Hindi, and Hinglish. First, typing 'Create a red sphere' generates a red sphere. Next, typing Hindi 'हरा घनाकार' creates a green cube. And typing Hinglish 'ek aasmani neela shanku banao' adds a sky-blue cone—while keeping existing objects in the scene."* |
| **Scene 4: Multi-Object & Inspector** | 1:40–2:30 | Refresh or select objects in **Scene Objects** list; drag one object to rotate; type `Make it pink` and `Make it taller and wider`; adjust Inspector inputs | *"In the Inspector under Scene Objects, we can select any individual object and rotate it independently. When we apply modifier prompts like 'Make it pink' or 'Make it taller and wider', the colour and size update cleanly while preserving the object's rotation."* |
| **Scene 5: Image Prototype** | 2:30–3:05 | Upload reference PNG → show `"Image verified by backend"` → click `Generate basic 3D prototype` | *"PolyGen also includes an image upload preparation workflow. When we upload an image, FastAPI validates its format and header bytes, and Three.js maps it onto a 3D sphere prototype as a foundation for future AI Image-to-3D reconstruction."* |
| **Scene 6: Save, Reopen & GLB Export** | 3:05–3:55 | Click `Save creation` → open **My creations** → show thumbnail card → click `Open` → click `Export GLB` → show `.glb` download | *"Users can sign in to save creations in SQLite cloud storage or save locally as guests. In My Creations, all saved scenes appear with 3D thumbnails and can be reopened back into Studio. Finally, clicking Export GLB packages the full multi-object scene into a downloadable binary `.glb` file."* |
| **Scene 7: Closing** | 3:55–4:20 | Return to Studio or PPT Conclusion slide | *"To conclude, PolyGen delivers working multilingual prompt parsing, multi-object 3D editing, authentication, cloud/local persistence, and GLB export. Next, we plan to add automated pytest coverage and integrate real AI 3D generation models. Thank you!"* |

---

## 4. Pre-Recording & Post-Recording Checklist

- [ ] Backend (`127.0.0.1:8000`) and Frontend (`localhost:5173`) running with zero console errors.
- [ ] Sample test image (PNG/JPG) ready on Desktop/folder for quick upload during Scene 5.
- [ ] Notifications/popups silenced (`Do Not Disturb` enabled on Windows).
- [ ] Browser zoom at 100%, clean window without sensitive tabs/passwords visible.
- [ ] Recorded `.mp4` played back completely to verify clear voice audio and visible 3D canvas rendering.
- [ ] Saved final video file inside `docs/mid-review/video-plan/` or submission folder as `[TEAM_OR_PROJECT]_MidReview_Demo.mp4`.
