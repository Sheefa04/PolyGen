# PolyGen – Screenshot Evidence Checklist

All 12 application screenshots below are **genuine screenshots captured from the live PolyGen React + FastAPI + Three.js application** (verified 6 December 2026 on `http://127.0.0.1:5173` connected to `http://127.0.0.1:8000`).

| # | Required Evidence | Filename | Verified State Shown | Status |
| :-: | :--- | :--- | :--- | :---: |
| 1 | PolyGen dashboard | [01-polygen-dashboard.png](file:///C:/Users/Arbaj%20M%20Jamadar/Desktop/PolyGen/docs/mid-review/screenshots/01-polygen-dashboard.png) | Initial Studio workspace with procedural sage cube | Captured |
| 2 | Prompt generation (English) | [02-english-prompt-generation.png](file:///C:/Users/Arbaj%20M%20Jamadar/Desktop/PolyGen/docs/mid-review/screenshots/02-english-prompt-generation.png) | `"Create a red sphere"` adds red sphere (`#FF0000`) | Captured |
| 3 | Hindi prompt generation | [03-hindi-prompt-generation.png](file:///C:/Users/Arbaj%20M%20Jamadar/Desktop/PolyGen/docs/mid-review/screenshots/03-hindi-prompt-generation.png) | `"हरा घन"` adds green cube (`#008000`) | Captured |
| 4 | Hinglish prompt generation | [04-hinglish-prompt-generation.png](file:///C:/Users/Arbaj%20M%20Jamadar/Desktop/PolyGen/docs/mid-review/screenshots/04-hinglish-prompt-generation.png) | `"ek aasmani neela shanku banao"` adds sky-blue cone (`#87CEEB`) | Captured |
| 5 | Multi-object scene | [05-multi-object-scene.png](file:///C:/Users/Arbaj%20M%20Jamadar/Desktop/PolyGen/docs/mid-review/screenshots/05-multi-object-scene.png) | `"Create a red sphere and blue cylinder"` renders 3 independent objects | Captured |
| 6 | Object Inspector | [06-object-inspector.png](file:///C:/Users/Arbaj%20M%20Jamadar/Desktop/PolyGen/docs/mid-review/screenshots/06-object-inspector.png) | Scene Objects selector, object name, colour, and dimensions panel | Captured |
| 7 | Colour modification | [07-colour-modification.png](file:///C:/Users/Arbaj%20M%20Jamadar/Desktop/PolyGen/docs/mid-review/screenshots/07-colour-modification.png) | `"Make it pink"` updates selected cylinder to `#FFC0CB` | Captured |
| 8 | Dimension modification | [08-dimension-modification.png](file:///C:/Users/Arbaj%20M%20Jamadar/Desktop/PolyGen/docs/mid-review/screenshots/08-dimension-modification.png) | `"Make it taller and wider"` resizes cylinder (`2.03 x 2.10 x 1.50`) | Captured |
| 9 | Image upload | [09-image-upload.png](file:///C:/Users/Arbaj%20M%20Jamadar/Desktop/PolyGen/docs/mid-review/screenshots/09-image-upload.png) | PNG upload validated (`Image verified by backend · 3.4 KB`) | Captured |
| 10 | Generated image prototype | [10-generated-image-prototype.png](file:///C:/Users/Arbaj%20M%20Jamadar/Desktop/PolyGen/docs/mid-review/screenshots/10-generated-image-prototype.png) | Texture mapped onto 3D sphere prototype in live scene | Captured |
| 11 | Saved creations | [11-saved-creations.png](file:///C:/Users/Arbaj%20M%20Jamadar/Desktop/PolyGen/docs/mid-review/screenshots/11-saved-creations.png) | My Creations view displaying saved card and 3D thumbnail | Captured |
| 12 | GLB export | [12-glb-export.png](file:///C:/Users/Arbaj%20M%20Jamadar/Desktop/PolyGen/docs/mid-review/screenshots/12-glb-export.png) | `"Exported 3 scene object(s) as GLB."` + downloaded `polygen-scene.glb` (211,108 bytes) | Captured |

---

### Optional Manual Captures (If Reviewers Ask for Authenticated Cloud Flows)
- [ ] Optional: Sign-in / Signup modal screenshot (`Log in` / `Sign up`).
- [ ] Optional: Signed-in `My creations` view showing `"Cloud Storage"` badge and `User profile` view.
- [ ] Technical note observed during capture: `"हरा घन"` routes cleanly to `/api/prompt` and creates a green cube, whereas `"हरा घनाकार"` currently triggers the frontend modifier path because `घनाकार` is listed in `backend/main.py` (`SHAPE_ALIASES`) but not yet in `App.tsx`'s `containsShapeWord` list (left untouched per no-code-modification rule).
