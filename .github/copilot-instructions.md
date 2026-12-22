# Repository Instructions

## Project overview

- This is a browser-only Three.js survival game named "CUBES 3D - Ночная смена".
- It has no package manifest, build step, or framework.
- The entry point is `index.html`; it loads `style.css`, the Three.js CDN build, and `game.js`.
- Keep the project runnable by opening `index.html` directly or by serving the repository with a simple static HTTP server.

## Source layout

- `index.html`: page structure, menus, HUD, camera controls, action buttons, and end screen.
- `game.js`: Three.js scene construction, game state, enemy AI, timers, audio, rendering, and UI event handlers.
- `style.css`: all layout and visual styling, including the VHS overlay and responsive game screen.

## Implementation conventions

- Preserve the existing vanilla HTML, CSS, and JavaScript style; do not introduce a framework or build system unless explicitly requested.
- Keep Russian UI text and existing DOM element IDs unless a change intentionally updates the UI contract.
- Use browser and Three.js APIs already used by the project. Three.js is loaded as `THREE` from the CDN in `index.html`.
- Prefer small, focused changes and keep game logic, scene setup, and UI behavior in the existing file structure.
- Preserve existing behavior for the three nights, camera selection, doors, shocker, scream meter, mini-cube, phantom, and win/game-over states.
- Do not reset or overwrite unrelated modifications in `index.html`, `game.js`, or `style.css`.

## Game-state guidance

- `selectedNight`, `nightConfigs`, `gameActive`, `gameMinutes`, and `screamLevel` control the main game state.
- `viewMode` distinguishes the office view from a camera view; `currentCam` identifies the selected camera.
- Cube state is represented through `state`, `room`, `ventTimer`, and `mesh` on entries in `cubes`.
- Timed behavior is driven by `clockTimer` and `aiTimer`; clean up both when ending or restarting a game.
- Door lock and door cooldown are separate counters: `doorLockSeconds` controls the active lock and `doorCooldownSeconds` controls reuse.
- UI state should stay synchronized with game state by updating the relevant HUD, button labels, tab classes, and visibility flags.

## Editing and testing

- Use `index.html` as the smoke-test entry point and verify changes in a browser.
- Test the relevant night selected from the menu and exercise camera switching, shock, doors, timers, and restart behavior.
- After Three.js or scene changes, verify that all camera positions render without broken meshes or console errors.
- When changing IDs or button handlers, check all references in `index.html` and `game.js`.
- Do not add dependencies or package files for small fixes unless the repository is intentionally converted to a packaged application.
- Before finishing, describe which browser interactions or states were manually verified.
