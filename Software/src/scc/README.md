# SmartCardChanger (SCC)

Interactive 3D web visualization of the **SmartCardChanger**, built with **Angular 22** (zoneless), **Three.js**, and **Vitest**.

## Workspace Structure

- `src/` — Main `scc` web application (3D scene, controls, kinematics, and UI).
- `projects/threeobject/` — Library for loading and manipulating `.obj` 3D models (`LoadedObject`, `LoadableObject`, `NotLoadedObject`).
- `projects/overlaybutton/` — Standalone overlay menu toggle button component.
- `public/` — SketchUp-exported `.obj` mesh assets and `favicon.ico` (served from `assets/`).

## Development Server

```bash
npm install
npm start
```

Navigate to `http://localhost:4200/`. The app automatically reloads when you change source files.

## Build

Build the workspace libraries and application:

```bash
npx ng build threeobject
npx ng build overlaybutton
npm run build
```

Production build artifacts are written to `dist/scc/browser/`.

## Running Unit Tests

Unit tests use [Vitest](https://vitest.dev/) via Angular CLI:

```bash
npx ng test scc --watch=false
npx ng test threeobject --watch=false
npx ng test overlaybutton --watch=false
```

Run `npm test` to launch tests interactively in watch mode.

## Docker

Build and serve the production bundle with Nginx:

```bash
docker build -t scc .
docker run -d --rm -p 4201:80 scc
```

Then open `http://localhost:4201/`.

## Code Scaffolding

Run `npx ng generate component <name>` (or `directive|pipe|service|class|guard|interface|enum|module`) to scaffold new code.

## Further Help

Check the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) or run `npx ng help`.
