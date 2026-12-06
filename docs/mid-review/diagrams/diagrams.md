# PolyGen Mid-Review Diagrams (Editable Mermaid & Visual PNGs)

All three diagrams below are rendered cleanly in PolyGen's visual theme (`#F7F7F3` background, `#8EAA9B` / `#587363` sage accents) and saved as high-resolution PNG images in this folder:

1. [architecture-diagram.png](file:///C:/Users/Arbaj%20M%20Jamadar/Desktop/PolyGen/docs/mid-review/diagrams/architecture-diagram.png)
2. [workflow-diagram.png](file:///C:/Users/Arbaj%20M%20Jamadar/Desktop/PolyGen/docs/mid-review/diagrams/workflow-diagram.png)
3. [data-flow-diagram.png](file:///C:/Users/Arbaj%20M%20Jamadar/Desktop/PolyGen/docs/mid-review/diagrams/data-flow-diagram.png)

---

## A. System Architecture Diagram (Editable Source)

```mermaid
flowchart LR
    User["End User / Creator"] -->|"Text Prompt / Image / Drag & Edit"| UI["React Frontend (App.tsx)"]
    UI -->|"Modifier-Only Prompt"| Scene["Three.js 3D Viewer & Inspector"]
    UI -->|"POST /api/prompt"| Parser["FastAPI Multilingual NLP Parser"]
    UI -->|"POST /api/image/validate"| ImgVal["FastAPI Image Validation"]
    ImgVal -->|"Verified PNG/JPG/WebP"| ImgProto["TextureLoader Sphere Prototype"]
    ImgProto --> Scene
    Parser -->|"Shape, Colour, Dimensions (1-10 objects)"| Scene
    UI -->|"Signup / Login / Me (JWT)"| Auth["FastAPI Auth Module (PBKDF2 + HS256 JWT)"]
    UI -->|"CRUD /api/creations"| CRUD["FastAPI Creations API"]
    Auth --> UsersDB[("SQLite: users")]
    CRUD --> CreationsDB[("SQLite: creations")]
    UI -->|"Guest Mode"| LocalDB[("Browser localStorage")]
    Scene -->|"GLTFExporter"| GLB["Binary .glb Download"]
```

---

## B. Project Workflow Diagram (Editable Source)

```mermaid
flowchart TD
    S1["1. User opens PolyGen Studio (initial cube loads)"] --> S2["2. User enters English, Hindi, or Hinglish prompt"]
    S2 --> S3{"Modifier-only prompt?"}
    S3 -->|"No (Full Shape Prompt)"| S4["3. Frontend sends POST /api/prompt to FastAPI"]
    S4 --> S5["4-5. Backend normalizes text, splits objects, identifies shape, colour & dimensions"]
    S5 --> S6["6. Frontend creates Three.js meshes and registers them in sceneMeshesRef"]
    S3 -->|"Yes (Colour / Size / Dims)"| S8["8. Frontend updates selected mesh while preserving rotation"]
    S6 --> S7["7. Three.js displays scene (orbit drag, wheel zoom, Reset View)"]
    S7 --> S8
    S8 --> S9["9. User saves creation (SQLite Cloud or Guest localStorage)"]
    S9 --> S10["10. User exports full scene or saved creation as binary .glb"]

    I1["Image Workflow: Upload PNG/JPG/WebP (<= 8 MB)"] --> I2["POST /api/image/validate (base64 + magic bytes)"]
    I2 --> I3["TextureLoader maps image onto 3D Sphere Prototype"]
    I3 --> S7
```

---

## C. Data Flow Diagram (Editable Source)

```mermaid
flowchart LR
    User(("User")) -->|"Prompt, Image, Credentials, Inspector Edits"| P1["1.0 Frontend Studio & Auth UI"]
    P1 -->|"JSON Request"| P2["2.0 Backend NLP & Image Validation"]
    P2 -->|"Object Specs JSON"| P1
    P1 -->|"Mesh Specs & Texture"| P3["3.0 Three.js Scene & GLB Export Engine"]
    P3 -->|"Scene JSON (creation_data)"| P4["4.0 Auth & Creation CRUD API"]
    P4 -->|"Saved Creations List"| P3
    P4 -->|"SQL Read/Write"| D1[("D1: users")]
    P4 -->|"SQL Read/Write"| D2[("D2: creations")]
    P3 -->|"Guest Save"| D3[("D3: Browser localStorage")]
    P3 -->|"Binary model/gltf-binary"| Out["Downloaded .glb File"]
    Out --> User
```
