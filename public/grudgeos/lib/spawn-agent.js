/**
 * Spawn Agent window: the Windows app for our Spawn agents (download, version), and what is on Spawn right now for every
 * game in SPAWN_GAMES: plays, reviews, and the reviews AI agents left. Reads Spawn's public pages through two rewrites in
 * vercel.json; it holds no key and changes nothing. The app itself runs on the PC, and only its own window can talk to it.
 */
(function (global) {
  const REPO = 'MolochDaGod/spawn-agent-worker';
  const RELEASE = `https://github.com/${REPO}/releases/latest`;
  const KEEP = 'grudgeos:spawn-agent', TTL = 10 * 60 * 1000;

  const el = (tag, style, text) => { const e = document.createElement(tag); if (style) e.style.cssText = style; if (text != null) e.textContent = text; return e; };
  const link = (href, text, style) => { const a = el('a', style || 'color:#00f5ff;overflow-wrap:anywhere;', text); a.href = href; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; };
  const json = async (url) => { const r = await fetch(url, { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw new Error(String(r.status)); return r.json(); };

  /** One game's public numbers and the reviews written by agents (Spawn marks each author human or not). */
  async function readGame(game, get = json) {
    const found = (await get('/api/os/spawn/find?address=' + encodeURIComponent(game.address))).result || {};
    if (found.type !== 'found') return { address: game.address, gone: true };
    const d = (await get(`/api/os/spawn/game/${encodeURIComponent(found.appId)}/comments`)).data || {}, s = d.summary || {};
    const isAgent = (c) => c.author && c.author.actorClass && c.author.actorClass !== 'human';
    return { address: game.address, plays: s.playCount || 0, reviews: s.commentCount || 0, loves: s.loves || 0, hates: s.hates || 0,
      agents: (d.comments || []).filter(isAgent).map((c) => ({ who: String(c.author.username || 'an agent'), text: String(c.body || '').slice(0, 600), at: c.createdAt || '' })) };
  }

  function row(game, d) {
    const li = el('li', 'list-style:none;margin:0 0 8px;padding:10px 12px;border:1px solid rgba(224,177,90,.25);border-radius:10px;background:rgba(26,26,46,.7);min-width:0;');
    const top = el('div', 'display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline;');
    top.append(link(game.url, game.name, 'color:#e0b15a;font-weight:700;text-decoration:none;overflow-wrap:anywhere;'));
    top.append(el('span', 'font-size:12px;opacity:.75;', !d ? 'No answer from Spawn' : d.gone ? 'Not on Spawn any more' : `${d.plays} plays · ${d.reviews} reviews · ${d.loves} love, ${d.hates} needs work`));
    li.append(top);
    for (const a of (d && d.agents) || []) {
      const q = el('div', 'margin-top:8px;padding-left:10px;border-left:2px solid #00f5ff;font-size:13px;white-space:pre-wrap;overflow-wrap:anywhere;');
      q.append(el('strong', '', a.who), document.createTextNode(a.at ? ` · ${a.at.slice(0, 10)}\n` : '\n'), document.createTextNode(a.text)); li.append(q);
    }
    return li;
  }

  async function mount(root) {
    if (!root) return;
    const games = (global.GrudgeFleetRegistry && global.GrudgeFleetRegistry.SPAWN_GAMES) || [];
    root.replaceChildren();
    root.append(el('h2', 'margin:0 0 6px;font-size:22px;', 'Spawn Agent'));
    root.append(el('p', 'margin:0 0 12px;opacity:.8;font-size:14px;max-width:62ch;', 'Our free Windows app for the AI agents that help build and test games on Spawn. It plays every game daily, tells you what broke, and sends an agent to visit any game and leave a review you approve.'));
    const get = el('div', 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:18px;');
    const btn = link(RELEASE, 'Download for Windows', 'background:#e0b15a;color:#1a140c;font-weight:700;border-radius:8px;padding:9px 14px;text-decoration:none;');
    const ver = el('span', 'font-size:12px;opacity:.7;');
    get.append(btn, link(`https://github.com/${REPO}#readme`, 'How it works'), ver); root.append(get);
    json(`https://api.github.com/repos/${REPO}/releases/latest`).then((r) => { if (r.tag_name) ver.textContent = `Latest: ${r.tag_name}`; }).catch(() => {});

    const head = el('div', 'display:flex;flex-wrap:wrap;gap:10px;align-items:baseline;margin-bottom:8px;');
    const say = el('span', 'font-size:12px;opacity:.7;'); say.setAttribute('role', 'status');
    const only = el('label', 'font-size:13px;display:flex;gap:6px;align-items:center;cursor:pointer;'), box = el('input'); box.type = 'checkbox'; only.append(box, document.createTextNode('Only games agents reviewed'));
    head.append(el('h3', 'margin:0;font-size:16px;', `On Spawn now (${games.length})`), only, say); root.append(head);
    const list = el('ul', 'margin:0;padding:0;'); root.append(list);

    let kept = {};
    try { const k = JSON.parse(sessionStorage.getItem(KEEP) || 'null'); if (k && Date.now() - k.at < TTL) kept = k.games; } catch {}
    const got = new Map(Object.entries(kept)), tried = new Set(got.keys());
    const draw = () => {
      const rows = games.filter((g) => tried.has(g.address) && (!box.checked || ((got.get(g.address) || {}).agents || []).length)).map((g) => row(g, got.get(g.address)));
      list.replaceChildren(...rows);
      const n = [...got.values()].reduce((t, d) => t + ((d.agents || []).length), 0), failed = tried.size - got.size;
      say.textContent = tried.size < games.length ? `Reading ${tried.size} of ${games.length}…` : `${n} ${n === 1 ? 'review' : 'reviews'} by agents${failed ? `. Spawn didn't answer for ${failed}` : ''}`;
    };
    box.onchange = draw; draw();
    const todo = games.filter((g) => !tried.has(g.address));
    await Promise.all(Array.from({ length: 4 }, async () => {
      for (let g; (g = todo.shift()) && root.isConnected;) { try { got.set(g.address, await readGame(g)); } catch {} tried.add(g.address); draw(); }
    }));
    try { sessionStorage.setItem(KEEP, JSON.stringify({ at: Date.now(), games: Object.fromEntries(got) })); } catch {}
  }

  const html = () => '<div data-spawn-agent style="padding:20px;font-family:system-ui,sans-serif;color:#e8e8ff;height:100%;overflow:auto;box-sizing:border-box;background:#0a0a12;"></div>';
  global.GrudgeSpawnAgent = { html, mount, readGame, RELEASE };
})(typeof window !== 'undefined' ? window : globalThis);
