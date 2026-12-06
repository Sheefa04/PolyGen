# PolyGen ? Mid-Review Demo Speaking Script (5?7 Minutes)

**Presenter:** Sheefa Jahangir Pathan
**Project Type:** Individual Project

> Speak slowly, pause between sections, and point to the screen during the live demonstration.

## 1. Introduction (0:00 ? 0:45)

Good morning/afternoon respected faculty members and reviewers.

My name is **Sheefa Jahangir Pathan**. I am presenting my individual project, **PolyGen - Multilingual GenAI-based Text-to-3D and Image-to-3D Creation Studio**.

PolyGen is a web-based 3D creation workspace. Users can describe 3D objects in English, Hindi, or Hinglish, customize them, save scenes, and export them as `.glb` files.

## 2. Problem Statement and Objectives (0:45 ? 1:45)

Traditional 3D modelling tools are powerful but can be difficult for beginners. Many prompt-based tools also focus mainly on English input.

The main objectives of PolyGen are:

1. Support simple English, Hindi, and Hinglish prompts.
2. Allow users to create and edit multi-object 3D scenes.
3. Provide authentication and local/cloud creation storage.
4. Support GLB export.
5. Prepare an image workflow as a foundation for future AI-based 3D reconstruction.

## 3. Technology Stack and Architecture (1:45 ? 2:45)

*(Show the architecture diagram.)*

PolyGen uses a client-server architecture.

- **Frontend:** React, TypeScript, Vite, and Three.js.
- **Backend:** Python and FastAPI.
- **Database:** SQLite.
- **Security:** Password hashing and JWT authentication.
- **3D Export:** Three.js GLTFExporter.

When a user enters a prompt, the frontend communicates with the FastAPI `/api/prompt` endpoint. The current deterministic multilingual parser identifies shapes, colours, and dimensions and generates procedural 3D geometry.

For modifier prompts such as "Make it pink", the selected object can be updated directly.

**Important:** Current text generation uses deterministic keyword parsing and procedural geometry. Actual AI Text-to-3D and Image-to-3D integration is planned as future work.

## 4. Live Application Demonstration (2:45 ? 5:15)

Now I will demonstrate the working PolyGen application.

### A. Initial Dashboard

When PolyGen opens, the Studio displays a 3D object in the Three.js viewer. I can rotate it using the mouse and zoom using the scroll wheel.

### B. Multilingual Prompts

First, I enter `Create a red sphere`.

Next, I enter the Hindi prompt `??? ??????`. PolyGen recognizes it and creates a green cube.

Then I enter `ek aasmani neela shanku banao` to create a sky-blue cone.

### C. Multi-Object Scene and Inspector

In the Inspector, I can select individual objects. I can change their names, colours, dimensions, and rotation.

I can also use modifier prompts such as `Make it pink` and `Make it taller and wider`.

### D. Image Upload and Prototype

I upload a PNG, JPG, or WebP image. The backend validates the image.

The current prototype maps the uploaded image as a texture on a 3D sphere. This is not yet full AI Image-to-3D reconstruction.

### E. Save and GLB Export

I can save a creation, open My Creations, and reopen a saved scene.

Finally, I can use Export GLB to download the multi-object scene as a `.glb` file.

## 5. Testing and Results (5:15 ? 5:50)

During development, I performed backend syntax and functional checks, parser testing for English, Hindi, and Hinglish, authentication and CRUD checks, and image validation checks.

Frontend linting and production build checks also passed. Manual browser testing verified important scene editing and export workflows.

## 6. Limitations and Future Scope (5:50 ? 6:25)

Current limitations include:

- Generation is based on five procedural primitive shapes.
- Image-to-3D currently creates a textured sphere prototype.
- Actual AI model integration is not yet completed.
- Some advanced scene controls are planned for future development.

Future improvements include actual AI provider integration, more scene controls, and a formal automated regression test suite.

## 7. Conclusion (6:25 ? 6:45)

To conclude, PolyGen demonstrates multilingual prompt processing, multi-object 3D editing, authentication, persistent saving, and GLB export.

This is my individual project, and I have handled its development and documentation.

Thank you for your time. I am happy to answer your questions.
