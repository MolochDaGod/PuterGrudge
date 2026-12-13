# Puter Monitor AI — GrudgeOS

Live: https://puter-monitor-ai.vercel.app/

GrudgeOS is the Grudge Studio WebOS: a desktop in the browser where agents show their work and the studio's builds are one click away. The shell is static and deploys to Vercel. The user API runs on Railway. Sign-in is Grudge ID. AI runs through Forge free-ai, the Gruda Legion AI Hub, and Puter (user pays).

## Layout

| Path | What it is |
| --- | --- |
| `public/grudgeos/desktop.html` | The desktop shell (served at `/` and `/grudgeos/`) |
| `public/grudgeos/lib/fleet-registry.js` | Fleet registry: every app, host, desktop icon and the **Latest builds** list |
| `public/grudgeos/lib/production-ssot.js` | Production hosts and base models |
| `public/grudgeos/lib/os-managers.js` | Model Manager and Game Manager windows |
| `scripts/build-production.mjs` | Builds `dist/edge` for Vercel (manifest, health JSON, Puter app shell) |
| `vercel.json` | Output directory, headers and API rewrites |
| `server/`, `client/`, `shared/` | Railway user API and the original React client |

Other guides: `README_AI_WEBOS.md`, `README_DEPLOYMENT.md`, `QUICK_DEPLOY.md`, `PUTER_DEPLOYMENT_GUIDE.md`.

## Build and run

```bash
node scripts/build-production.mjs   # or: npm run build:edge
```

Output is `dist/edge`. Vercel runs the same command (see `vercel.json`), so no `npm install` is needed for the edge build.

## Adding or updating a build

Everything the desktop shows comes from `fleet-registry.js`.

1. Add the host to `FLEET`.
2. Add an entry to `APPS`. Use `kind: 'external'` for a site that opens in a new tab, `kind: 'spawndoor'` for a Spawn world. Use an `iconPath` that exists in `public/grudgeos/assets/icons/generated/`. Category `fleet` shows in Fleet Hub. Category `games` shows in Game Manager.
3. Add the id to `DESKTOP_ICONS` if it should have a desktop icon.
4. Add a `RECENT_BUILDS` entry to feature it in Fleet Hub under **Latest builds**.
5. Curl every URL and confirm it loads before you commit. Do not link private repos.

## What is in v3.3.0

- **Games:** Warlords (Spawn door, web client at grudgewarlords.com), Warlords Bonefield, Dream Junkies, Grudge ARPG, Duelyst Codex, Grudges, Grudge Social, Spawn Poker, Reality Ink, Nexus Nemesis.
- **Fleet:** Forge, Open, Grudge ID, AI Hub, Foundry (character lab), Heroes, Info / ObjectStore, WCS, Studio Dash, Harbor Map, Grudox.
- **Latest builds** section in Fleet Hub, linked to live pages and public source repos.

## Secrets

No keys live in this repo. Provider keys stay on the Railway API and the AI Hub. The browser only holds the user's own Puter and Grudge ID sessions.
