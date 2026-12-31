/**
 * GrudgeOS Fleet Registry v3.4 — fleet SSOT (no Render).
 * Platforms: Vercel (this OS) · Railway (game/account API) · CF AI Hub · Puter user-pays · Grudge ID
 */
(function (global) {
  const VERSION = '3.5.0';

  /** Production fleet hosts — match grudge-fleet skill. */
  const FLEET = {
    self: 'https://puter-monitor-ai.vercel.app',
    /** This app's user/backend API (auth, agents, health, deploy tools) */
    appApi: 'https://puter-monitor-api-production.up.railway.app',
    grudgeId: 'https://id.grudge-studio.com',
    /** Fleet-wide characters / bag / wallet SSOT */
    railwayApi: 'https://grudge-api-production-0d46.up.railway.app',
    open: 'https://open.grudge-studio.com',
    forge: 'https://forge.grudge-studio.com',
    forgeEditor: 'https://forge.grudge-studio.com/editor',
    warlords: 'https://grudgewarlords.com',
    spawnDoors: {
      warlords: 'https://warlords.grudge.studio',
      grudges: 'https://grudges.grudge.studio',
      social: 'https://links.grudge.studio',
      poker: 'https://spoker.grudge-studio.com',
      ink: 'https://ink.grudge.studio',
      nexus: 'https://nexus.grudge-studio.com',
    },
    freeAi: 'https://forge.grudge-studio.com/api/free-ai/status',
    freeAiChat: '/api/os/free-ai-chat',
    telegramAgent: 'https://t.me/grudagamebot',
    telegramBot: 'https://grudge-agent-bot-production.up.railway.app',
    telegramHealth: '/api/os/bot-health',
    character: 'https://character.grudge-studio.com',
    characterGame: 'https://character.grudge-studio.com/game',
    warlordsDev: 'https://www.spawn.co/@racalvin/grudge-warlords@dev',
    bonefield: 'https://www.spawn.co/@racalvin/grudge-warlords-bonefield',
    heroes: 'https://client.grudge-studio.com/heroes',
    info: 'https://info.grudge-studio.com',
    wcs: 'https://wcs.grudge-studio.com',
    api: 'https://api.grudge-studio.com',
    dash: 'https://dash.grudge-studio.com',
    fleetMap: 'https://fleet.grudge-studio.com',
    duelyst: 'https://duelyst.grudge-studio.com',
    grudox: 'https://grudox.grudge-studio.com',
    dreamJunkies: 'https://dream-junkies-talk.grudge.workers.dev/play',
    arpg: 'https://arpg-game-grudgenexus.vercel.app',
    aiHub: 'https://ai.grudge-studio.com',
    objectStore: 'https://objectstore.grudge-studio.com',
    assets: 'https://assets.grudge-studio.com',
    ui: 'https://ui.grudge-studio.com',
    puter: 'https://puter.com',
    github: 'https://github.com/MolochDaGod/PuterGrudge',
    /** Puter paths shared with Forge puterDataProvider (see forge-cloud-bridge.js) */
    forgePuterKv: 'grudge:forge:projects:index',
    forgePuterFs: 'Grudge/forge',
  };

  /**
   * Every game on Spawn, in one list: Fleet Hub, Game Manager and the app menu all read it. Names and lines are the
   * games' own, from their Spawn pages. Checked 2026-12-28 with Spawn's lookup, which is the test that counts: a game's
   * page answers HTTP 200 even when the game is gone.
   *   curl "https://www.spawn.co/api/resolve-adventure?address=@owner/slug"   → "type":"found"
   * app: the desktop app that already opens this game (so it isn't listed twice).
   */
  const SPAWN = 'https://www.spawn.co/';
  const SPAWN_GAMES = [
    { address: '@racalvin/grudge-warlords', name: 'Grudge Warlords', app: 'warlords', line: 'Village-building and defense RTS with third-person combat, trained crews, and island adventures across the River of Life.' },
    { address: '@racalvin/grudge-warlords-bonefield', name: 'Grudge Warlords: Bonefield', app: 'bonefield', line: 'Top-down ARPG: pick a race and class, clear the skeleton camps, break the Sand Tyrant, sail to Sunreach.' },
    { address: '@racalvin/grudge-lords', name: 'Grudge Lords', line: 'Break your chains, survive the wreck and build a camp together on Heroes Island.' },
    { address: '@racalvin/reality-ink', name: 'Reality Ink', app: 'inkplay', line: 'Storm-ring platform fighting: triple jumps, ki blasts, force breaks and three boss waves.' },
    { address: '@racalvin/armada', name: 'Armada', line: 'Ferrum Prime is dying. Climb into your mech and get it aboard the Ark before the core goes.' },
    { address: '@racalvin/betta-warlords-abyssia', name: 'Betta Warlords: Abyssia', line: 'Swim your betta through the drowned kingdom and face the maddened Gorgon Sirens with friends.' },
    { address: '@racalvin/sablebright', name: 'Sablebright', line: "Make yourself once. Spare who you can. The party is everyone you didn't hurt." },
    { address: '@racalvin/thc-da-streetz', name: 'THC da Streetz', line: "Pick your crew, grow and hustle, race and fight for every corner of HomeTown's four islands." },
    { address: '@racalvin/grudge-boarders', name: 'Grudge Boarders', line: 'Ten peaks. Ten bosses. Can you steal gold in 2,000 meters?' },
    { address: '@racalvin/smash-game-bellfall', name: 'Smash Game: Bellfall', line: 'Three stocks. Four courts. Knock your rivals over the edge or into the great bell.' },
    { address: '@racalvin/terrain-grudges', name: 'Terrain Grudges', line: 'A Spawn 7 world of kilometers of ground, in six biomes.' },
    { address: '@racalvin/mass-producer', name: 'Mass Producer', line: 'Tap ore, build drills and smelters, and grow a neon factory to $10 billion.' },
    { address: '@racalvin/budb-solver', name: 'BUDB SOLVER', line: 'Play a free PLO river, see what your decision costs, then solve your own spots.' },
    { address: '@survival/grudges', name: 'Grudges', app: 'grudgesplay', line: 'Bind a grudge. Build a camp on poisoned Earth, recruit survivors, and hold against the Hollow Lords.' },
    { address: '@survival/grudge-links', name: 'Grudge Links', app: 'socialplay', line: 'Golf where your 8 Grudge stats swing the club: match play, skins, a new course every round.' },
    { address: '@survival/nexus-nemesis-season-1', name: 'Nexus Nemesis: Season 1', app: 'nexusplay', line: '102 canon cards, a gold-mosaic duel arena, booster shop, deck forge and an eight-foe PvE ladder.' },
    { address: '@survival/nexus-nemesis-season-1-2', name: 'Nexus Nemesis: Season 1 (season-1-2)', line: "Build your twenty-card deck, beat the Challenge Gate's champions and open the Secret Vault." },
    { address: '@survival/spawn-poker', name: 'Spawn Poker', app: 'pokerplay', line: "Racalvin's casino: poker, slots, roulette and blackjack." },
    { address: '@survival/spawn-skate', name: 'SPAWN SKATE', line: 'Drop into Lot One on your board: flips, grabs and grinds through six Street League levels.' },
    { address: '@survival/i-am-mmo', name: 'I AM MMO', line: 'A realm that lives without you. Factions feud, seasons turn, and every grudge is remembered.' },
    { address: '@survival/pirate-king-cloud-tide', name: 'Pirate King: Cloud Tide', line: 'Become the Pirate King, call the cloud tide, and fell the leviathan with your dragon crew.' },
    { address: '@survival/grudge-lock', name: 'Grudge Lock', line: 'Hold a dead dusk town against raider crews. 30 guns, 30 attachments, lean, peek, slide.' },
    { address: '@survival/grudge-game-box-ggb', name: 'Grudge Game Box', line: 'A war room, a game store, and every Grudge mode inside: RTS Skirmish, Tower Wars, Arena and more.' },
    { address: '@survival/helix-the-infusion', name: 'HELIX: The Infusion', line: 'Four animal test subjects. One nightmare hunting them through a stormbound jungle lab.' },
    { address: '@survival/pre', name: 'Pre', line: 'Hatch in a shared 100 km² prehistoric valley and grow from hatchling to adult.' },
    { address: '@survival/grudge-rush', name: 'Grudge Rush', line: 'Take one to three of your heroes through 24 campaign battles.' },
    { address: '@survival/spawn-a-tribute', name: 'Spawn: A Tribute', line: 'A Sunday strip you walk into.' },
    { address: '@molochdadev/game-2', name: 'New Game (Gould Soul)', line: 'Fall to a scarred world as a Gould Soul, forge up to four Warlords from six races, and march them against the Ash host.' },
    // games by other makers that the studio's agents work on
    { address: '@delirious/project-varkath', name: 'Project Varkath', by: '@delirious', line: 'Survive Kharvoss. Hire a crew, keep them alive, and choose who gets the water.' },
    { address: '@thebigfoot/turf-wars', name: 'Turf Wars', by: '@thebigfoot', line: 'Five crews fight for a neon city: capture diners, bars and farms, rob the bank, build your base.' },
  ].map((g) => ({ ...g, url: SPAWN + g.address }));

  const APPS = {
    aivm: {
      id: 'aivm', name: 'AI VM', iconPath: 'ai-studio',
      color: 'linear-gradient(135deg, #8b5cf6, #00f5ff)',
      width: 1000, height: 700, content: 'aivm', kind: 'native', status: 'live', category: 'ai',
    },
    aistudio: {
      id: 'aistudio', name: 'AI Studio', iconPath: 'ai-studio',
      color: 'linear-gradient(135deg, #8b5cf6, #ff00aa)',
      width: 900, height: 600, content: 'aistudio', kind: 'native', status: 'live', category: 'ai',
    },
    grudchat: {
      id: 'grudchat', name: 'Treaty Chat', iconPath: 'grudge-chat',
      color: 'linear-gradient(135deg, #e94560, #8b5cf6)',
      width: 1100, height: 720, content: 'grudchat', kind: 'native', status: 'live', category: 'comms',
    },

    agentsquad: {
      id: 'agentsquad', name: 'Agent Squad', iconPath: 'agent-swarm',
      color: 'linear-gradient(135deg, #ff00aa, #8b5cf6)',
      width: 1000, height: 700, content: 'agentsquad', kind: 'native', status: 'live', category: 'ai',
    },
    agentswarm: {
      id: 'agentswarm', name: 'Agent Squad', iconPath: 'agent-swarm',
      color: 'linear-gradient(135deg, #ff00aa, #8b5cf6)',
      width: 1000, height: 700, content: 'agentsquad', kind: 'native', status: 'legacy',
      category: 'ai', aliasOf: 'agentsquad',
    },
    observer: {
      id: 'observer', name: 'Observer', iconPath: 'observer',
      color: 'linear-gradient(135deg, #00ff88, #00f5ff)',
      width: 1200, height: 700, content: 'observer', kind: 'native', status: 'live', category: 'ops',
    },
    terminal: {
      id: 'terminal', name: 'Terminal', iconPath: 'terminal',
      color: 'linear-gradient(135deg, #1a1a2e, #00ff88)',
      width: 600, height: 400, content: 'terminal', kind: 'native', status: 'live', category: 'system',
    },
    settings: {
      id: 'settings', name: 'Settings', iconPath: 'settings',
      color: 'linear-gradient(135deg, #505070, #8b5cf6)',
      width: 680, height: 520, content: 'settings', kind: 'native', status: 'live', category: 'system',
    },
    systemmonitor: {
      id: 'systemmonitor', name: 'System Monitor', iconPath: 'system-monitor',
      color: 'linear-gradient(135deg, #8b5cf6, #00f5ff)',
      width: 750, height: 600, content: 'systemmonitor', kind: 'native', status: 'live', category: 'ops',
    },
    taskmanager: {
      id: 'taskmanager', name: 'Task Manager', iconPath: 'task-manager',
      color: 'linear-gradient(135deg, #00ff88, #00f5ff)',
      width: 700, height: 550, content: 'taskmanager', kind: 'native', status: 'live', category: 'ops',
    },
    networktools: {
      id: 'networktools', name: 'Network Tools', iconPath: 'network-tools',
      color: 'linear-gradient(135deg, #ff6b35, #00f5ff)',
      width: 800, height: 600, content: 'networktools', kind: 'native', status: 'live', category: 'ops',
    },
    pods: {
      id: 'pods', name: 'Compute Pods', iconPath: 'compute-pods',
      color: 'linear-gradient(135deg, #00ff88, #3b82f6)',
      width: 900, height: 650, content: 'pods', kind: 'native', status: 'live', category: 'compute',
    },
    snapshots: {
      id: 'snapshots', name: 'Snapshots', iconPath: 'storage',
      color: 'linear-gradient(135deg, #a855f7, #8b5cf6)',
      width: 700, height: 550, content: 'snapshots', kind: 'native', status: 'live', category: 'compute',
    },
    wasmrunner: {
      id: 'wasmrunner', name: 'WASM Kit', iconPath: 'wasm-runner',
      color: 'linear-gradient(135deg, #ff6b35, #8b5cf6)',
      width: 1000, height: 680, content: 'wasmrunner', kind: 'native', status: 'live', category: 'dev',
    },

    studio3d: {
      id: 'studio3d', name: '3D Viewer', iconPath: 'creating',
      color: 'linear-gradient(135deg, #ff00aa, #00f5ff)',
      width: 1100, height: 720, content: 'studio3d', kind: 'native', status: 'live', category: 'create',
    },
    gameeditor: {
      id: 'gameeditor', name: 'Game Editor', iconPath: 'games-launcher',
      color: 'linear-gradient(135deg, #ff6b35, #00ff88)',
      width: 1100, height: 700, content: 'gameeditor', kind: 'native', status: 'live', category: 'create',
    },
    grudgecloud: {
      id: 'grudgecloud', name: 'GrudgeCloud', iconPath: 'deploy',
      color: 'linear-gradient(135deg, #00f5ff, #3b82f6)',
      width: 700, height: 500, content: 'grudgecloud', kind: 'native', status: 'live', category: 'cloud',
    },
    agentmanager: {
      id: 'agentmanager', name: 'Agent Manager', iconPath: 'agent-manager',
      color: 'linear-gradient(135deg, #00f5ff, #8b5cf6)',
      width: 720, height: 600, content: 'agentmanager', kind: 'native', status: 'live', category: 'ai',
    },
    aisystem: {
      id: 'aisystem', name: 'AI System', iconPath: 'system-overview',
      color: 'linear-gradient(135deg, #00ff88, #00f5ff)',
      width: 550, height: 500, content: 'aisystem', kind: 'native', status: 'live', category: 'ai',
    },
    audiopackages: {
      id: 'audiopackages', name: 'Audio Packages', iconPath: 'audio-packages',
      color: 'linear-gradient(135deg, #ff00aa, #ff6b35)',
      width: 500, height: 450, content: 'audiopackages', kind: 'native', status: 'live', category: 'create',
    },
    fleethub: {
      id: 'fleethub', name: 'Fleet Hub', iconPath: 'cloud',
      color: 'linear-gradient(135deg, #3b82f6, #00f5ff)',
      width: 720, height: 560, content: 'fleethub', kind: 'native', status: 'live', category: 'fleet',
    },
    spawnagent: {
      id: 'spawnagent', name: 'Spawn Agent', iconPath: 'agent-squad',
      color: 'linear-gradient(135deg, #e0b15a, #00f5ff)',
      width: 720, height: 600, content: 'spawnagent', kind: 'native', status: 'live', category: 'fleet',
    },
    warlords: {
      id: 'warlords', name: 'Warlords', iconPath: 'games-launcher',
      color: 'linear-gradient(135deg, #b8860b, #ff6b35)',
      width: 1100, height: 720, kind: 'spawndoor', content: 'spawndoor',
      embed: FLEET.spawnDoors.warlords, play: 'https://www.spawn.co/@racalvin/grudge-warlords/play',
      dev: FLEET.warlordsDev, home: FLEET.warlords,
      status: 'live', category: 'games',
    },
    grudgesplay: {
      id: 'grudgesplay', name: 'Grudges', iconPath: 'games-launcher',
      color: 'linear-gradient(135deg, #10b981, #b8860b)',
      width: 1100, height: 720, kind: 'spawndoor', content: 'spawndoor',
      embed: FLEET.spawnDoors.grudges, play: 'https://www.spawn.co/@survival/grudges/play',
      status: 'live', category: 'games',
    },
    socialplay: {
      // Grudge Links is the golf game. (The app id and its door's address keep their old names, so saved desktops still work.)
      id: 'socialplay', name: 'Grudge Links', iconPath: 'games-launcher',
      color: 'linear-gradient(135deg, #e94560, #8b5cf6)',
      width: 1100, height: 720, kind: 'spawndoor', content: 'spawndoor',
      embed: FLEET.spawnDoors.social, play: 'https://www.spawn.co/@survival/grudge-links/play',
      status: 'live', category: 'games',
    },
    pokerplay: {
      id: 'pokerplay', name: 'Spawn Poker', iconPath: 'games-launcher',
      color: 'linear-gradient(135deg, #22c55e, #14532d)',
      width: 1100, height: 720, kind: 'spawndoor', content: 'spawndoor',
      embed: FLEET.spawnDoors.poker, play: 'https://www.spawn.co/@survival/spawn-poker/play',
      status: 'live', category: 'games',
    },
    inkplay: {
      id: 'inkplay', name: 'Reality Ink', iconPath: 'creating',
      color: 'linear-gradient(135deg, #38bdf8, #1e3a8a)',
      width: 1100, height: 720, kind: 'spawndoor', content: 'spawndoor',
      embed: FLEET.spawnDoors.ink, play: 'https://www.spawn.co/@racalvin/reality-ink/play', // the public game, not a build room or someone's invite
      status: 'live', category: 'games',
    },
    nexusplay: {
      id: 'nexusplay', name: 'Nexus Nemesis', iconPath: 'games-launcher',
      color: 'linear-gradient(135deg, #a855f7, #1e1b4b)',
      width: 1100, height: 720, kind: 'spawndoor', content: 'spawndoor',
      embed: FLEET.spawnDoors.nexus, play: 'https://www.spawn.co/@survival/nexus-nemesis-season-1/play',
      status: 'live', category: 'games',
    },
    modelmanager: {
      id: 'modelmanager', name: 'Model Manager', iconPath: 'ai-brain',
      color: 'linear-gradient(135deg, #00f5ff, #e0b15a)',
      width: 760, height: 560, kind: 'native', content: 'modelmanager', status: 'live', category: 'ai',
    },
    gamemanager: {
      id: 'gamemanager', name: 'Game Manager', iconPath: 'games-launcher',
      color: 'linear-gradient(135deg, #e0b15a, #ff6b35)',
      width: 860, height: 620, kind: 'native', content: 'gamemanager', status: 'live', category: 'games',
    },
    freeai: {
      id: 'freeai', name: 'Free AI', iconPath: 'ai-brain',
      color: 'linear-gradient(135deg, #00f5ff, #8b5cf6)',
      width: 720, height: 560, kind: 'native', content: 'freeai', status: 'live', category: 'ai',
    },
    openlauncher: {
      id: 'openlauncher', name: 'Open', iconPath: 'deploy',
      color: 'linear-gradient(135deg, #00ff88, #3b82f6)',
      width: 400, height: 200, kind: 'external', url: FLEET.open, status: 'live', category: 'fleet',
    },
    forge: {
      id: 'forge', name: 'Forge', iconPath: 'creating',
      color: 'linear-gradient(135deg, #8b5cf6, #ff00aa)',
      width: 920, height: 640, content: 'forgecloud', kind: 'native', status: 'live', category: 'fleet',
      url: FLEET.forge, // landing; projects open /editor?project=
      cloud: { kv: FLEET.forgePuterKv, fs: FLEET.forgePuterFs },
    },
    grudgeid: {
      id: 'grudgeid', name: 'Grudge ID', iconPath: 'settings',
      color: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
      width: 400, height: 200, kind: 'external', url: FLEET.grudgeId, status: 'live', category: 'fleet',
    },
    aihub: {
      id: 'aihub', name: 'AI Hub', iconPath: 'ai-brain',
      color: 'linear-gradient(135deg, #00f5ff, #8b5cf6)',
      width: 400, height: 200, kind: 'external', url: FLEET.aiHub, status: 'live', category: 'fleet',
    },
    foundry: {
      id: 'foundry', name: 'Foundry', iconPath: 'creating',
      color: 'linear-gradient(135deg, #b8860b, #8b5cf6)',
      width: 400, height: 200, kind: 'external', url: FLEET.character, status: 'live', category: 'fleet',
    },
    warlordsclient: {
      id: 'warlordsclient', name: 'Warlords Client', iconPath: 'games-launcher',
      color: 'linear-gradient(135deg, #b8860b, #e94560)',
      width: 400, height: 200, kind: 'external', url: FLEET.warlords, status: 'live', category: 'games',
    },
    bonefield: {
      id: 'bonefield', name: 'Bonefield', iconPath: 'games-launcher',
      color: 'linear-gradient(135deg, #4b5563, #b8860b)',
      width: 400, height: 200, kind: 'external', url: FLEET.bonefield, status: 'live', category: 'games',
    },
    dreamjunkies: {
      id: 'dreamjunkies', name: 'Dream Junkies', iconPath: 'creating',
      color: 'linear-gradient(135deg, #ff00aa, #3b82f6)',
      width: 400, height: 200, kind: 'external', url: FLEET.dreamJunkies, status: 'live', category: 'games',
    },
    arpg: {
      id: 'arpg', name: 'Grudge ARPG', iconPath: 'games-launcher',
      color: 'linear-gradient(135deg, #ef4444, #1e1b4b)',
      width: 400, height: 200, kind: 'external', url: FLEET.arpg, status: 'live', category: 'games',
    },
    duelyst: {
      id: 'duelyst', name: 'Duelyst Codex', iconPath: 'games-launcher',
      color: 'linear-gradient(135deg, #38bdf8, #8b5cf6)',
      width: 400, height: 200, kind: 'external', url: FLEET.duelyst, status: 'live', category: 'games',
    },
    heroes: {
      id: 'heroes', name: 'Heroes', iconPath: 'grudge-chat',
      color: 'linear-gradient(135deg, #e0b15a, #8b5cf6)',
      width: 400, height: 200, kind: 'external', url: FLEET.heroes, status: 'live', category: 'fleet',
    },
    objectinfo: {
      id: 'objectinfo', name: 'Info / ObjectStore', iconPath: 'file-manager',
      color: 'linear-gradient(135deg, #00f5ff, #3b82f6)',
      width: 400, height: 200, kind: 'external', url: FLEET.info, status: 'live', category: 'fleet',
    },
    wcs: {
      id: 'wcs', name: 'WCS', iconPath: 'cloud',
      color: 'linear-gradient(135deg, #3b82f6, #00ff88)',
      width: 400, height: 200, kind: 'external', url: FLEET.wcs, status: 'live', category: 'fleet',
    },
    dash: {
      id: 'dash', name: 'Studio Dash', iconPath: 'system-monitor',
      color: 'linear-gradient(135deg, #8b5cf6, #00f5ff)',
      width: 400, height: 200, kind: 'external', url: FLEET.dash, status: 'live', category: 'fleet',
    },
    fleetmap: {
      id: 'fleetmap', name: 'Harbor Map', iconPath: 'cloud',
      color: 'linear-gradient(135deg, #0ea5e9, #1e3a8a)',
      width: 400, height: 200, kind: 'external', url: FLEET.fleetMap, status: 'live', category: 'fleet',
    },
    grudox: {
      id: 'grudox', name: 'Grudox', iconPath: 'deploy',
      color: 'linear-gradient(135deg, #00ff88, #8b5cf6)',
      width: 400, height: 200, kind: 'external', url: FLEET.grudox, status: 'live', category: 'fleet',
    },
  };

  // the Spawn games with no desktop app of their own open on Spawn in a new tab
  for (const g of SPAWN_GAMES) {
    if (g.app) continue;
    const id = 'spawn-' + g.address.split('/')[1];
    APPS[id] = {
      id, name: g.name, iconPath: 'games-launcher',
      color: 'linear-gradient(135deg, #e0b15a, #1e1b4b)',
      width: 400, height: 200, kind: 'external', url: g.url, status: 'live', category: 'games',
    };
  }

  const DESKTOP_ICONS = [
    'aivm', 'grudchat', 'agentsquad', 'fleethub', 'spawnagent', 'pods', 'snapshots',
    'studio3d', 'wasmrunner', 'grudgecloud', 'aistudio', 'observer',
    'gameeditor', 'networktools', 'modelmanager', 'gamemanager', 'warlords', 'grudgesplay', 'socialplay', 'pokerplay', 'inkplay', 'nexusplay', 'freeai', 'openlauncher', 'forge', 'foundry',
    'warlordsclient', 'bonefield', 'dreamjunkies',
  ];

  /**
   * Latest public builds shown in Fleet Hub. Every url was checked to load (HTTP 200)
   * before it was added. Private repos are deliberately not linked here.
   */
  const RECENT_BUILDS = [
    {
      id: 'warlords-spawn', title: 'Grudge Warlords on Spawn', updated: 'Dec 2026',
      note: 'Combat port and the Gruda Legion AI companion NPC.',
      url: 'https://www.spawn.co/@racalvin/grudge-warlords',
    },
    {
      id: 'warlords-web', title: 'Grudge Warlords (web)', updated: 'Dec 2026',
      note: 'play.grudgewarlords.com now lands on /worlds/warlords. /home-island goes to the Spawn world.',
      url: 'https://grudgewarlords.com/worlds/warlords', repo: 'https://github.com/MolochDaGod/Grudge-Builder',
    },
    {
      id: 'bonefield', title: 'Warlords: Bonefield', updated: '',
      note: 'Bonefield world on Spawn, linked to the same Grudge ID.',
      url: FLEET.bonefield,
    },
    {
      id: 'character-lab', title: 'Character lab', updated: 'Dec 2026',
      note: 'Skill animation remap, weapon and tool hit capsules, debug overlay.',
      url: FLEET.characterGame, repo: 'https://github.com/MolochDaGod/grudge-character-animator',
    },
    {
      id: 'objectstore', title: 'Info and ObjectStore', updated: 'Nov 2026',
      note: 'Public game data API and docs: weapons, materials, armor, icons.',
      url: FLEET.info + '/docs', repo: 'https://github.com/MolochDaGod/ObjectStore',
    },
    {
      id: 'duelyst', title: 'Duelyst Codex', updated: 'Dec 2026',
      note: 'CC0 unit codex.',
      url: FLEET.duelyst, repo: 'https://github.com/MolochDaGod/duelyst',
    },
    {
      id: 'ai-hub', title: 'Gruda Legion AI Hub', updated: 'Nov 2026',
      note: 'Fleet LLM gateway on Cloudflare.',
      url: FLEET.aiHub, repo: 'https://github.com/MolochDaGod/grudge-ai-hub',
    },
  ];

  const PURGED = ['debug-static', 'zerotier'];

  function getLiveApps() {
    const out = {};
    for (const [id, app] of Object.entries(APPS)) {
      if (app.status === 'removed' || PURGED.includes(id)) continue;
      out[id] = app;
    }
    return out;
  }

  function openFleetApp(appId) {
    const app = APPS[appId];
    if (!app) return { ok: false, error: 'unknown_app' };
    if (app.aliasOf) return openFleetApp(app.aliasOf);
    if (app.kind === 'external' && app.url) {
      window.open(app.url, '_blank', 'noopener,noreferrer');
      return { ok: true, external: true, url: app.url };
    }
    return { ok: true, external: false, app };
  }

  function fleetHubHtml() {
    const cards = Object.values(APPS)
      .filter((a) => a.category === 'fleet' && a.status === 'live')
      .map(
        (a) => `
      <button type="button" class="fleet-card" data-fleet-app="${a.id}" style="
        text-align:left;cursor:pointer;border:1px solid rgba(0,245,255,0.25);
        background:rgba(26,26,46,0.9);border-radius:12px;padding:14px 16px;color:#e8e8ff;
        display:flex;flex-direction:column;gap:6px;min-width:0;width:100%;
      ">
        <span style="font-weight:700;font-size:15px;overflow-wrap:anywhere;">${a.name}</span>
        <span style="font-size:12px;opacity:0.7;overflow-wrap:anywhere;min-width:0;">${a.kind === 'external' ? a.url : 'In-OS'}</span>
      </button>`,
      )
      .join('');

    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const builds = RECENT_BUILDS.map((b) => `
      <li style="margin:0 0 10px;list-style:none;padding:10px 12px;border:1px solid rgba(224,177,90,0.25);border-radius:10px;background:rgba(26,26,46,0.7);min-width:0;">
        <a href="${esc(b.url)}" target="_blank" rel="noopener noreferrer" style="color:#e0b15a;font-weight:700;text-decoration:none;overflow-wrap:anywhere;">${esc(b.title)}</a>
        ${b.updated ? '<span style="opacity:0.55;font-size:11px;margin-left:6px;">' + esc(b.updated) + '</span>' : ''}
        <div style="font-size:12px;opacity:0.75;overflow-wrap:anywhere;">${esc(b.note)}${b.repo ? ' <a href="' + esc(b.repo) + '" target="_blank" rel="noopener noreferrer" style="color:#00f5ff;">source</a>' : ''}</div>
      </li>`).join('');

    const games = SPAWN_GAMES.map((g) => `
      <a href="${esc(g.url)}" target="_blank" rel="noopener noreferrer" style="display:flex;flex-direction:column;gap:4px;min-width:0;
        text-decoration:none;color:#e8e8ff;border:1px solid rgba(224,177,90,0.25);background:rgba(26,26,46,0.7);border-radius:10px;padding:10px 12px;">
        <span style="font-weight:700;color:#e0b15a;overflow-wrap:anywhere;">${esc(g.name)}${g.by ? ' <span style="opacity:0.6;font-weight:400;font-size:11px;">by ' + esc(g.by) + '</span>' : ''}</span>
        <span style="font-size:12px;opacity:0.75;overflow-wrap:anywhere;">${esc(g.line)}</span>
      </a>`).join('');

    return `
      <div style="padding:20px;font-family:system-ui,sans-serif;color:#e8e8ff;height:100%;overflow:auto;
        background:radial-gradient(ellipse at top,rgba(59,130,246,0.15),transparent 60%),#0a0a12;">
        <div style="margin-bottom:16px;">
          <h2 style="margin:0 0 6px;font-size:22px;letter-spacing:0.02em;">Fleet Hub</h2>
          <p style="margin:0;opacity:0.7;font-size:13px;">GrudgeOS v${VERSION} · Vercel + Railway + Puter + AI Hub</p>
        </div>
        <h3 style="margin:0 0 8px;font-size:16px;">Latest builds</h3>
        <ul style="margin:0 0 20px;padding:0;">${builds}</ul>
        <h3 style="margin:0 0 8px;font-size:16px;">Games on Spawn (${SPAWN_GAMES.length})</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr));gap:10px;margin-bottom:20px;">${games}</div>
        <h3 style="margin:0 0 8px;font-size:16px;">Fleet</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,180px),1fr));gap:12px;margin-bottom:20px;">${cards}</div>
        <div style="font-size:12px;opacity:0.65;line-height:1.7;">
          <div><strong>OS shell</strong> → Vercel (this app · puter-monitor-ai)</div>
          <div><strong>App users API</strong> → ${FLEET.appApi || 'Railway puter-monitor-api'}</div>
          <div><strong>Auth</strong> → Grudge ID (${FLEET.grudgeId})</div>
          <div><strong>Characters / account</strong> → Railway grudge-api</div>
          <div><strong>Chat</strong> → Forge free-ai first. Puter only if that shell is already signed in.</div>
          <div><strong>Brain</strong> → ${FLEET.aiHub}. Tool agent stays @grudagamebot.</div>
          <div><strong>Assets</strong> → ${FLEET.assets}</div>
          <div style="margin-top:10px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.08);">
            <strong>Forge projects (Puter cloud)</strong><br/>
            KV <code>${FLEET.forgePuterKv}</code> · FS <code>${FLEET.forgePuterFs}/</code><br/>
            Open the <em>Forge</em> desktop app to list cloud projects, or ${FLEET.forgeEditor}
          </div>
        </div>
      </div>`;
  }

  function install() {
    global.GrudgeFleetRegistry = {
      VERSION, FLEET, APPS, DESKTOP_ICONS, PURGED, RECENT_BUILDS, SPAWN_GAMES,
      getLiveApps, openFleetApp, fleetHubHtml,
    };
    if (global.apps && typeof global.apps === 'object') {
      for (const [id, app] of Object.entries(getLiveApps())) {
        global.apps[id] = { ...global.apps[id], ...app };
      }
      for (const id of PURGED) delete global.apps[id];
    }
    console.info(`[GrudgeFleetRegistry] v${VERSION} · ${Object.keys(getLiveApps()).length} apps`);
  }

  install();
})(typeof window !== 'undefined' ? window : globalThis);
