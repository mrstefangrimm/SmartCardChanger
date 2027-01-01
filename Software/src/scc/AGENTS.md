# Architecture & Conventions

- Angular 22 standalone component (`App` in `src/app/app.ts`, `app.html`, `app.css`, `app.spec.ts`) using `provideZonelessChangeDetection()`, `ChangeDetectionStrategy.OnPush`, `inject()`, and `viewChild.required()`.
- Local libraries in `projects/threeobject` and `projects/overlaybutton` (using `output()` and `signal()`) are intentionally kept in sync with `LnR-Actuator/Software/lnr` (and `projects/threeobject` with `Phaso/Virms/Src/Web/ClientApp`).
- Single-shot Three.js asset loading (`LoadedObject.load` / `loadInvisible`, `ThreeObject.build`) uses `Promise<Object3D>` rather than `Observable`.

# Three.js & Rendering Rules

- `SccEngine3dService` is component-scoped (`@Injectable()` provided in `App`); let Angular manage `ngOnDestroy()` rather than calling it manually.
- Initialize all `LoadableObject` fields to `new NotLoadedObject()` so UI handlers cannot dereference `undefined` before async loads complete.
- Use on-demand `requestRender()` outside `NgZone` rather than a continuous `requestAnimationFrame` loop; call `engine3d.requestRender()` after slider or visibility mutations.
- `WebGLRenderer` uses `setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))` and `ResizeObserver` on `.content`. Keep `#renderCanvas { display: block; max-width: 100%; }` in `app.css` and do not bind `[width]`/`[height]` on `<canvas>` so initial sizing does not push `.navigation` below `.content`.

# Verification Steps

- `npm run lint`
- `npm run build`
- `npx ng test --watch=false` (component specs mock `SccEngine3dService` via `TestBed.overrideComponent(App, ...)`).
