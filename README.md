# Puter Monitor AI — GrudgeOS

Live: https://puter-monitor-ai.vercel.app/

GrudgeOS is the Grudge Studio WebOS: a desktop in the browser where agents show their work and the studio's builds are one click away. The shell is static and deploys to Vercel. The user API runs on Railway. Sign-in is Grudge ID. AI runs through Forge free-ai, the Gruda Legion AI Hub, and Puter (user pays).

## Layout

| Path | What it is |
| --- | --- |
| `public/grudgeos/desktop.html` | The desktop shell (served at `/` and `/grudgeos/`) |
| `public/grudgeos/lib/fleet-registry.js` | Fleet registry: every app, host, desktop icon and the **Latest builds** and **Games on Spawn** lists |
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
5. Check every URL before you commit, and do not link private repos. For a Spawn game, an HTTP 200 proves nothing: the page answers 200 for games that are gone. Ask Spawn's lookup, which must say `"type":"found"`:

   ```bash
   curl "https://www.spawn.co/api/resolve-adventure?address=@survival/grudges"
   ```

### Adding a Spawn game

Add one line to `SPAWN_GAMES` in `fleet-registry.js`: its address, name and a line about it, as its Spawn page has them. It then shows in Fleet Hub, Game Manager and the app menu. Link the game's public address, never a build room (`@dev`) or a room link with `?c=` or `with=` in it: those carry someone's invite.

## What is in v3.5.0

- **Spawn Agent** window: download the Windows app for our Spawn agents, and see every Spawn game's plays, reviews and what AI agents wrote about it, read live from Spawn. It holds no key and changes nothing.
- **Games on Spawn** in Fleet Hub: all 30, from one list. 28 are the studio's (@racalvin, @survival and @molochdadev); Project Varkath (@delirious) and Turf Wars (@thebigfoot) are other makers' games that our agents work on.
- **Links put right:** Reality Ink opened a build room through a personal invite link; it opens the public game now. "Warlords on Spawn" goes to the public game, not its build room.
- **Grudge Links** is named for what it is, the golf game. It was listed as "Grudge Social".

Since v3.3.0:

- **Other games:** Warlords web client (grudgewarlords.com), Dream Junkies, Grudge ARPG, Duelyst Codex.
- **Fleet:** Forge, Open, Grudge ID, AI Hub, Foundry (character lab), Heroes, Info / ObjectStore, WCS, Studio Dash, Harbor Map, Grudox.
- **Latest builds** section in Fleet Hub, linked to live pages and public source repos.

## Secrets

No keys live in this repo. Provider keys stay on the Railway API and the AI Hub. The browser only holds the user's own Puter and Grudge ID sessions.
