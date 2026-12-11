# ZAINEEYY

A self-contained browser FPS prototype. It uses native WebGL and JavaScript—no CDN, external game engine, remote API, account, or third-party asset download.

## Publish using GitHub only
1. Create a new **public** GitHub repository (for example `operation-zaineeyy`).
2. Upload every file in this folder to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select `main` and `/ (root)`, then Save.
6. Open the GitHub Pages URL once while online. The service worker caches the game files for later offline use.

## Offline notes
- GitHub Pages requires internet for the first visit and for updates.
- After the service worker has installed successfully, reopen the site while offline.
- For offline play before ever visiting Pages, download the repository ZIP and open `index.html` in a modern browser. Service-worker caching is only available on localhost or HTTPS, but the game itself has no network dependencies.
- GitHub is the only hosting/version-control service in this setup. GitHub does not itself create the game; the game code runs in the browser.

## Controls
- Desktop: WASD, mouse aim, left-click fire, Shift sprint, R reload, 1/2/3 switch weapons, Escape pause.
- Touch: left virtual stick to move, drag the right side to aim, FIRE and reload buttons.

## Gameplay
- Sector environments rotate through training grounds, dust city, jungle, frozen outpost and reactor core.
- Enemy count and durability increase with each sector.
- Every fifth sector is a boss encounter.
- Three weapons, health, armour, ammo and reloads.

## Important
This is a lightweight 3D prototype made from geometric WebGL assets. It is not photorealistic AAA graphics. For truly realistic visuals, you would need detailed 3D models, textures, animation, sound and a much larger asset pipeline.