# ZAINEEYY — Tactical Operations

A self-contained offline-first first-person shooter prototype with a military campaign interface, procedural human-shaped hostile soldiers, visible first-person weapon models, three weapon classes, five rotating environments, enemy pursuit/attack behaviour, health/armour/ammo, and 100+ progressively scaling operations.

## Publish using GitHub only

1. Create a repository named `zaineeyy` at https://github.com/new.
2. Upload the contents of this folder to the repository root (not the enclosing folder).
3. Open **Settings → Pages**.
4. Choose **Deploy from a branch**, branch `main`, folder `/ (root)`, then Save.
5. Visit `https://YOUR-USERNAME.github.io/zaineeyy/` once while online.
6. The service worker caches the core files. After that first successful visit, the game can reopen offline in the same browser.

## Offline and assets

There are no CDN links, remote APIs, external fonts, hosted libraries or external model downloads. The soldier/operator art in the menu and the in-game soldier and weapon meshes are generated locally by the game code. This makes the download self-contained and usable offline.

## Controls

- Desktop: WASD move, mouse aim, left-click fire, Shift sprint, R reload, 1/2/3 switch weapon, Escape pause.
- Touch: left virtual stick to move, drag the game view to aim, FIRE and reload buttons.

## Honest graphics note

This is a richer procedural WebGL prototype, not a photorealistic AAA game and not a Call of Duty clone. Human figures and weapons are locally generated geometric models rather than professionally scanned/animated character assets. True AAA-quality human models, motion-captured animation, detailed PBR maps, high-end shadows, audio and cinematic sequences require a large licensed asset pipeline and substantially more development. The visual design is inspired by modern military FPS menus and HUD conventions, not copied Call of Duty artwork or branding.

## Campaign scaling

The campaign supports operation numbers beyond 100. Hostile counts are capped for browser performance, while enemy health and aggression scale with the operation number. Every fifth operation is an elite encounter.
