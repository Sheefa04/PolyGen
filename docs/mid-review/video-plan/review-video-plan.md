# PolyGen ? Mid-Review Video Preparation and Recording Plan

**Presenter:** Sheefa Jahangir Pathan
**Project Type:** Individual Project

> An automated browser session cannot record a narrated screen video with the presenter's voice. Manual screen recording using OBS Studio, Windows Xbox Game Bar (`Win+G`), or Clipchamp is required to produce the final MP4 video.

## 1. Recommended Technical Setup

- **Resolution:** 1920 ? 1080 (1080p) or 1440 ? 900, 30 fps.
- **Audio:** Quiet room and clear microphone. Record a 10-second test clip.
- **Browser:** Chrome or Edge at 100% zoom, showing `http://localhost:5173`.
- **Backend:** Run FastAPI at `127.0.0.1:8000`.
- **Frontend:** Run the Vite development server at `localhost:5173`.

## 2. Suggested Demonstration Order

1. Title and project overview.
2. Initial 3D Studio and viewer controls.
3. English Text-to-3D prompt.
4. Hindi and Hinglish prompts.
5. Multi-object scene and independent selection.
6. Modifier prompts and Inspector edits.
7. Image upload and textured sphere prototype.
8. Authentication, saving, and reopening creations.
9. Full-scene GLB export.
10. Closing summary.

## 3. Scene-by-Scene Storyboard (Target: 4?5 Minutes)

| Scene | Time | Visual | Spoken Script |
| :--- | :--- | :--- | :--- |
| Introduction | 0:00?0:25 | Title slide or dashboard | "Hello everyone. I am Sheefa Jahangir Pathan. Today I am presenting my individual project, PolyGen, a multilingual Text-to-3D and Image-to-3D creation studio." |
| Initial Studio | 0:25?0:50 | Default cube and viewer controls | "The Studio displays an interactive Three.js viewer. I can rotate the object using the mouse and zoom using the scroll wheel." |
| Multilingual Prompts | 0:50?1:40 | English, Hindi, and Hinglish prompts | "PolyGen supports English, Hindi, and Hinglish prompts. I will demonstrate a red sphere, a green cube, and a sky-blue cone." |
| Multi-Object and Inspector | 1:40?2:30 | Scene Objects and Inspector | "I can select individual objects and modify their names, colours, dimensions, and other available properties." |
| Image Prototype | 2:30?3:05 | Upload image and generate prototype | "The backend validates the uploaded image. The current workflow maps the image onto a 3D sphere prototype. This is a foundation for future AI Image-to-3D work." |
| Save and Export | 3:05?3:55 | My Creations and GLB export | "I can save scenes, reopen them from My Creations, and export the complete scene as a binary GLB file." |
| Closing | 3:55?4:20 | Studio or conclusion slide | "PolyGen demonstrates multilingual prompt processing, multi-object editing, saving, and GLB export. Actual AI 3D model integration is part of future scope. Thank you." |

## 4. Recording Checklist

- [ ] Backend and frontend servers are running.
- [ ] No blocking application errors are visible.
- [ ] A sample PNG or JPG image is ready.
- [ ] Windows notifications are silenced.
- [ ] Browser zoom is set to 100%.
- [ ] No private tabs, passwords, or sensitive information are visible.
- [ ] The recorded MP4 is played back to verify video and audio.
- [ ] Final recording is saved as `PolyGen_MidReview_Demo.mp4` in this folder or the submission folder.
