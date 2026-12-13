/**
 * Lightweight Model Manager and Game Manager.
 * Models come from GrudgeProductionSSOT. Games come from GrudgeFleetRegistry doors.
 * No second catalog, bag, or chat brain.
 */
(function (global) {
  var STYLE = [
    '.os-mgr{height:100%;min-height:0;overflow:auto;box-sizing:border-box;background:#12100c;color:#f3e6cf;font:14px/1.45 "Segoe UI",sans-serif;padding:14px}',
    '.os-mgr h2{margin:0 0 4px;font-size:18px;color:#e0b15a}',
    '.os-mgr .os-mgr-note{margin:0 0 12px;color:#cbbfa8;font-size:12px}',
    '.os-mgr table{width:100%;border-collapse:collapse;margin:0 0 14px}',
    '.os-mgr th,.os-mgr td{text-align:left;padding:6px 8px;border-bottom:1px solid rgba(224,177,90,.22);vertical-align:top;overflow-wrap:anywhere}',
    '.os-mgr th{color:#e0b15a;font-size:12px;font-weight:700}',
    '.os-mgr button{background:#e0b15a;color:#1a140c;border:0;border-radius:6px;font-weight:700;padding:4px 8px;cursor:pointer}',
    '.os-mgr button[aria-pressed="true"]{outline:2px solid #f3e6cf}',
    '.os-mgr .ok{color:#86efac}.os-mgr .down{color:#fca5a5}',
    '.os-mgr .os-pills{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}',
    '.os-mgr .os-pill{border:1px solid rgba(224,177,90,.35);border-radius:999px;padding:2px 8px;font-size:12px}'
  ].join('');

  function ensureStyle() {
    if (document.getElementById('os-managers-style')) return;
    var node = document.createElement('style');
    node.id = 'os-managers-style';
    node.textContent = STYLE;
    document.head.appendChild(node);
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function currentFallback(ssot) {
    if (global.GrudgeAI && typeof global.GrudgeAI.fallbackModel === 'function') {
      return global.GrudgeAI.fallbackModel();
    }
    return (ssot.MODELS && ssot.MODELS.default) || 'gpt-4o-mini';
  }

  function mountModelManager(root) {
    if (!root || root.dataset.live === '1') return;
    root.dataset.live = '1';
    ensureStyle();
    var ssot = global.GrudgeProductionSSOT || {};
    var catalog = ssot.MODEL_CATALOG || {};
    var tasks = ssot.TASK_MODELS || {};

    root.appendChild(el('h2', '', 'Model Manager'));
    root.appendChild(el('p', 'os-mgr-note', 'Catalog is the production SSOT. Chat goes to Forge free-ai first. The picked id is only the Puter fallback when that shell is already signed in. This window does not hold a provider key.'));
    var status = el('p', 'os-mgr-note', 'Reading Forge status…');
    var pills = el('div', 'os-pills');
    root.appendChild(status);
    root.appendChild(pills);

    var table = document.createElement('table');
    var headRow = document.createElement('tr');
    ['Model', 'Provider', 'Role', 'Fallback'].forEach(function (label) {
      headRow.appendChild(el('th', '', label));
    });
    var head = document.createElement('thead');
    head.appendChild(headRow);
    table.appendChild(head);
    var body = document.createElement('tbody');
    Object.keys(catalog).forEach(function (id) {
      var meta = catalog[id] || {};
      var row = document.createElement('tr');
      row.appendChild(el('td', '', (meta.label || id) + ' · ' + id));
      row.appendChild(el('td', '', meta.provider || ''));
      row.appendChild(el('td', '', meta.role || ''));
      var cell = document.createElement('td');
      var button = document.createElement('button');
      button.type = 'button';
      button.dataset.model = id;
      cell.appendChild(button);
      row.appendChild(cell);
      body.appendChild(row);
    });
    table.appendChild(body);
    root.appendChild(table);

    function paint() {
      var active = currentFallback(ssot);
      body.querySelectorAll('button').forEach(function (button) {
        var on = button.dataset.model === active;
        button.textContent = on ? 'In use' : 'Use';
        button.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    body.addEventListener('click', function (event) {
      var button = event.target.closest('button');
      if (!button || !button.dataset.model) return;
      if (global.GrudgeAI && typeof global.GrudgeAI.fallbackModel === 'function') {
        global.GrudgeAI.fallbackModel(button.dataset.model);
      }
      paint();
    });
    paint();

    root.appendChild(el('h2', '', 'Task routes'));
    root.appendChild(el('p', 'os-mgr-note', 'Task routes stay on the production catalog. This window does not add models.'));
    var taskTable = document.createElement('table');
    var taskBody = document.createElement('tbody');
    Object.keys(tasks).forEach(function (task) {
      var row = document.createElement('tr');
      row.appendChild(el('td', '', task));
      row.appendChild(el('td', '', String(tasks[task])));
      taskBody.appendChild(row);
    });
    taskTable.appendChild(taskBody);
    root.appendChild(taskTable);

    fetch('/api/os/free-ai', { cache: 'no-store' }).then(function (res) {
      if (!res.ok) throw new Error('Forge status ' + res.status);
      return res.json();
    }).then(function (forge) {
      var bits = [];
      if (forge.service) bits.push(String(forge.service));
      if (forge.version) bits.push('v' + forge.version);
      bits.push(forge.grudgeAi ? 'grudge-ai up' : 'grudge-ai down');
      if (forge.legion) bits.push('Legion ' + (forge.legionVersion || 'up'));
      status.textContent = bits.join(' · ');
      var providers = forge.providers || {};
      Object.keys(providers).forEach(function (name) {
        var up = !!providers[name];
        pills.appendChild(el('span', 'os-pill ' + (up ? 'ok' : 'down'), name + (up ? ' up' : ' down')));
      });
    }).catch(function () {
      status.textContent = 'Forge status offline. The catalog above is still the production list.';
    });
  }

  function mountGameManager(root, hooks) {
    if (!root || root.dataset.live === '1') return;
    root.dataset.live = '1';
    ensureStyle();
    var openApp = hooks && hooks.openApp;
    var openHero = hooks && hooks.openHero;
    var apps = (global.GrudgeFleetRegistry && global.GrudgeFleetRegistry.APPS) || {};

    root.appendChild(el('h2', '', 'Game Manager'));
    root.appendChild(el('p', 'os-mgr-note', 'Doors are the fleet registry. Play stays on Spawn. Heroes stay on Railway. This window does not keep a second bag.'));

    var table = document.createElement('table');
    var headRow = document.createElement('tr');
    ['Game', 'Door', ''].forEach(function (label) {
      headRow.appendChild(el('th', '', label));
    });
    var head = document.createElement('thead');
    head.appendChild(headRow);
    table.appendChild(head);
    var body = document.createElement('tbody');
    Object.keys(apps).forEach(function (id) {
      var app = apps[id];
      if (!app || app.status === 'removed' || app.aliasOf) return;
      if (app.kind !== 'spawndoor' && !(app.kind === 'external' && app.category === 'games')) return;
      var row = document.createElement('tr');
      row.appendChild(el('td', '', app.name || id));
      row.appendChild(el('td', '', app.embed || app.url || ''));
      var cell = document.createElement('td');
      var button = document.createElement('button');
      button.type = 'button';
      button.textContent = 'Open';
      button.addEventListener('click', function () {
        if (typeof openApp === 'function') openApp(id);
      });
      cell.appendChild(button);
      row.appendChild(cell);
      body.appendChild(row);
    });
    table.appendChild(body);
    root.appendChild(table);

    root.appendChild(el('h2', '', 'Heroes'));
    var heroes = el('div', '');
    root.appendChild(heroes);
    var login = global.GrudgeIdLogin;
    if (!login || typeof login.loadCharacters !== 'function') {
      heroes.appendChild(el('p', 'os-mgr-note', 'Grudge ID login is not loaded.'));
      return;
    }
    heroes.appendChild(el('p', 'os-mgr-note', 'Loading heroes…'));
    login.loadCharacters().then(function (rows) {
      heroes.replaceChildren();
      if (!rows || !rows.length) {
        heroes.appendChild(el('p', 'os-mgr-note', 'No heroes in this browser session.'));
        var link = document.createElement('a');
        link.href = typeof login.loginUrl === 'function' ? login.loginUrl('/') : 'https://id.grudge-studio.com';
        link.textContent = 'Sign in with Grudge ID';
        link.style.color = '#e0b15a';
        heroes.appendChild(link);
        return;
      }
      rows.forEach(function (hero) {
        var row = el('p', 'os-mgr-note', '');
        var button = document.createElement('button');
        button.type = 'button';
        button.textContent = 'Play';
        button.addEventListener('click', function () {
          if (typeof openHero === 'function') openHero(hero);
        });
        row.appendChild(button);
        row.appendChild(document.createTextNode(' ' + (hero.name || 'Hero') + ' · ' + (hero.era || 'warlords')));
        heroes.appendChild(row);
      });
    }).catch(function (err) {
      heroes.replaceChildren(el('p', 'os-mgr-note', err && err.message ? err.message : 'Hero list failed'));
    });
  }

  global.GrudgeOsManagers = {
    mountModelManager: mountModelManager,
    mountGameManager: mountGameManager
  };
})(typeof window !== 'undefined' ? window : globalThis);
