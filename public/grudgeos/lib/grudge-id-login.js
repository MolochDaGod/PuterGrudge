/**
 * Grudge ID smart login for GrudgeOS.
 * Silent sso-check first. Full /login only if ID has no session.
 * Stores the fleet token keys. Does not mint a second account.
 */
(function (global) {
  var KEYS = [
    "grudge.open.token",
    "grudge_auth_token",
    "grudge_session_token",
    "grudge.token",
    "sso_token",
    "grudge_token",
  ];
  var GATEWAY = "https://id.grudge-studio.com";
  var TOKEN_PARAMS = ["sso_token", "grudge_token", "token"];

  function writeToken(token, extra) {
    if (!token || String(token).length < 20) return false;
    KEYS.forEach(function (key) {
      try { localStorage.setItem(key, token); } catch (e) {}
    });
    var grudgeId = extra && (extra.grudgeId || extra.grudge_id);
    if (grudgeId) {
      try {
        localStorage.setItem("grudge_id", grudgeId);
        localStorage.setItem("grudge_account_id", grudgeId);
      } catch (e) {}
    }
    if (extra && extra.username) {
      try { localStorage.setItem("grudge_username", extra.username); } catch (e) {}
    }
    return true;
  }

  function param(url, hash, name) {
    return url.searchParams.get(name) || hash.get(name) || "";
  }

  function captureFromUrl() {
    var url = new URL(global.location.href);
    var hash = new URLSearchParams((url.hash || "").replace(/^#/, ""));
    var token = "";
    for (var i = 0; i < TOKEN_PARAMS.length; i++) {
      token = param(url, hash, TOKEN_PARAMS[i]);
      if (token) break;
    }
    if (!token) return false;
    writeToken(token, {
      grudgeId: param(url, hash, "grudge_id") || param(url, hash, "grudgeId"),
      username: param(url, hash, "username"),
    });
    TOKEN_PARAMS.concat(["grudge_id", "grudgeId", "username"]).forEach(function (key) {
      url.searchParams.delete(key);
    });
    url.hash = "";
    global.history.replaceState({}, "", url.pathname + url.search);
    return true;
  }

  function safeNext(nextPath) {
    var next = nextPath || "/";
    if (next.charAt(0) !== "/" || next.indexOf("//") === 0 || next.indexOf("\\") !== -1) return "/";
    return next;
  }

  function loginUrl(nextPath) {
    var callback = global.location.origin + "/auth/callback?next=" + encodeURIComponent(safeNext(nextPath));
    return GATEWAY + "/auth/sso-check?return=" + encodeURIComponent(callback);
  }

  function login(nextPath) {
    global.location.assign(loginUrl(nextPath));
  }

  function sessionLabel() {
    try {
      var id = localStorage.getItem("grudge_id") || "";
      var name = localStorage.getItem("grudge_username") || "";
      if (name && id) return name + " · " + id;
      return name || id || "";
    } catch (e) {
      return "";
    }
  }

  var DOORS = {
    warlords: "https://warlords.grudge.studio",
    grudges: "https://grudges.grudge.studio",
    social: "https://links.grudge.studio",
    poker: "https://spoker.grudge-studio.com",
    ink: "https://ink.grudge.studio",
    nexus: "https://www.spawn.co/@survival/nexus-nemesis-season-1/play",
  };

  var ERA_APPS = {
    warlords: "warlords",
    grudges: "grudgesplay",
    social: "socialplay",
    poker: "pokerplay",
    ink: "inkplay",
    nexus: "nexusplay",
  };

  function eraOf(value) {
    var era = String(value || "warlords").toLowerCase();
    if (era === "links") return "social";
    if (era === "nemesis") return "nexus";
    return DOORS[era] ? era : "warlords";
  }

  var UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  async function shareUuid(accountString) {
    var raw = String(accountString || "").trim();
    if (!raw) return "";
    if (UUID_RE.test(raw)) return raw.toLowerCase();
    var data = new TextEncoder().encode("grudge-account:v1:" + raw.toUpperCase());
    var digest = new Uint8Array(await crypto.subtle.digest("SHA-256", data));
    var b = digest.slice(0, 16);
    b[6] = (b[6] & 0x0f) | 0x80;
    b[8] = (b[8] & 0x3f) | 0x80;
    var hex = Array.from(b).map(function (n) { return n.toString(16).padStart(2, "0"); }).join("");
    return hex.slice(0, 8) + "-" + hex.slice(8, 12) + "-" + hex.slice(12, 16) + "-" + hex.slice(16, 20) + "-" + hex.slice(20);
  }

  async function playUrl(character) {
    var era = eraOf(character && character.era);
    var url = new URL(DOORS[era]);
    url.searchParams.set("go", "1");
    url.searchParams.set("era", era);
    if (character && character.id && UUID_RE.test(character.id)) url.searchParams.set("characterId", character.id);
    try {
      var gid = localStorage.getItem("grudge_id") || "";
      var share = await shareUuid(gid);
      if (share) url.searchParams.set("share", share);
    } catch (e) {}
    return url.toString();
  }

  function bearer() {
    var keys = ["grudge.open.token", "sso_token", "grudge_auth_token", "grudge_session_token", "grudge.token", "grudge_token"];
    try {
      for (var i = 0; i < keys.length; i++) {
        var value = localStorage.getItem(keys[i]);
        if (value && value.length > 20) return value;
      }
    } catch (e) {}
    return "";
  }

  async function loadCharacters() {
    var token = bearer();
    if (!token) return [];
    var res = await fetch("/api/fleet/characters", {
      headers: { Authorization: "Bearer " + token, Accept: "application/json" },
      cache: "no-store",
    });
    if (res.status === 401 || res.status === 403) return [];
    if (!res.ok) throw new Error("characters " + res.status);
    var data = await res.json();
    var rows = Array.isArray(data) ? data : (data && (data.characters || data.items || data.data)) || [];
    return rows.map(function (row) {
      return {
        id: row.id || row.characterId || "",
        name: row.name || row.displayName || "Hero",
        era: eraOf(row.gameEra || row.game_era || row.era),
      };
    }).filter(function (row) { return row.id; });
  }

  global.GrudgeIdLogin = {
    captureFromUrl: captureFromUrl,
    login: login,
    loginUrl: loginUrl,
    sessionLabel: sessionLabel,
    writeToken: writeToken,
    loadCharacters: loadCharacters,
    playUrl: playUrl,
    shareUuid: shareUuid,
    appIdForEra: function (era) { return ERA_APPS[eraOf(era)] || "warlords"; },
  };
})(window);
