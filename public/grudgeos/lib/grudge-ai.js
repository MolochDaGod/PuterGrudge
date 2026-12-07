/**
 * GrudgeOS browser door for chat.
 *
 * Order: Forge free-ai (worker holds the guest key) with a Grudge ID
 * Bearer only when one is already stored, then Puter only if that
 * shell is already signed in. Railway /api/ai/chat is not called.
 * This file does not mint, store, or log tokens.
 */
(function () {
  var FORGE_CHAT = 'https://forge.grudge-studio.com/api/free-ai/chat?provider=grudge-ai';
  var TOKEN_KEYS = [
    'grudge.open.token',
    'grudge_auth_token',
    'grudge_session_token',
    'grudge.token',
    'sso_token',
    'grudge_token'
  ];
  var SESSION_KEY = 'grudge.auth.session';

  function tokenExpired(token) {
    if (!token) return true;
    try {
      var part = String(token).split('.')[1];
      if (!part) return false;
      var json = atob(part.replace(/-/g, '+').replace(/_/g, '/'));
      var payload = JSON.parse(json);
      if (!payload.exp) return false;
      return Date.now() / 1000 >= payload.exp - 60;
    } catch (e) {
      return false;
    }
  }

  function readBearer() {
    try {
      var raw = localStorage.getItem(SESSION_KEY);
      if (raw) {
        var data = JSON.parse(raw);
        var sessionToken = data && data.token;
        if (typeof sessionToken === 'string' && sessionToken.length > 20 && !tokenExpired(sessionToken)) {
          return sessionToken;
        }
      }
    } catch (e) {}
    try {
      var stores = [sessionStorage, localStorage];
      for (var s = 0; s < stores.length; s++) {
        for (var i = 0; i < TOKEN_KEYS.length; i++) {
          var value = stores[s].getItem(TOKEN_KEYS[i]);
          if (value && value.length > 20 && !tokenExpired(value)) return value;
        }
      }
    } catch (e2) {}
    return null;
  }

  function asText(value) {
    if (typeof value === 'string') return value;
    if (Array.isArray(value)) {
      return value.map(function (part) {
        if (typeof part === 'string') return part;
        return (part && (part.text || part.content)) || '';
      }).join('');
    }
    if (value && typeof value.content === 'string') return value.content;
    return '';
  }

  function textFrom(data) {
    if (!data) return '';
    if (typeof data === 'string') return data;
    var direct = asText(data.response) || asText(data.content);
    if (direct) return direct;
    if (typeof data.message === 'string') return data.message;
    var choice = data.choices && data.choices[0] && data.choices[0].message;
    var fromChoice = asText(choice && choice.content);
    if (fromChoice) return fromChoice;
    return asText(data.message && data.message.content);
  }

  function toMessages(prompt, options) {
    var messages = [];
    if (options && options.system) {
      messages.push({ role: 'system', content: String(options.system) });
    }
    if (Array.isArray(prompt)) {
      prompt.forEach(function (item) {
        if (!item) return;
        if (typeof item === 'string') {
          messages.push({ role: 'user', content: item });
          return;
        }
        if (item.role && item.content != null) {
          var content = asText(item.content) || String(item.content);
          messages.push({ role: item.role, content: content });
        }
      });
    } else if (prompt != null && String(prompt).length) {
      messages.push({ role: 'user', content: String(prompt) });
    }
    if (!messages.length) messages.push({ role: 'user', content: '' });
    return messages;
  }

  function roleFrom(options) {
    var role = options && typeof options.role === 'string' ? options.role.trim() : '';
    if (!role || role.length > 32 || /[:\s/]/.test(role)) return '';
    return role;
  }

  function safeErr(text) {
    return String(text || '').replace(/Bearer\s+\S+/gi, 'Bearer [redacted]').slice(0, 180);
  }

  var SAME_ORIGIN_CHAT = '/api/os/free-ai-chat';
  var FALLBACK_KEY = 'grudgeos.model.fallback';
  var MODEL_ID = /^[A-Za-z0-9._-]{1,64}$/;

  function sessionModel() {
    try {
      var id = sessionStorage.getItem(FALLBACK_KEY);
      if (id && MODEL_ID.test(id)) return id;
    } catch (e) {}
    return '';
  }

  function fallbackModel(next) {
    if (arguments.length) {
      try {
        if (next && MODEL_ID.test(String(next))) sessionStorage.setItem(FALLBACK_KEY, String(next));
        else sessionStorage.removeItem(FALLBACK_KEY);
      } catch (e) {}
    }
    return sessionModel() || 'gpt-4o-mini';
  }

  async function forgeChatOnce(url, messages, options, headers) {
    var body = { messages: messages };
    var role = roleFrom(options);
    if (role) body.role = role;
    var res = await fetch(url, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(body)
    });
    var raw = await res.text();
    var data = null;
    try { data = raw ? JSON.parse(raw) : null; } catch (e) { data = null; }
    if (!res.ok) {
      var detail = data && data.error ? data.error : raw;
      throw new Error('Forge free-ai ' + res.status + (detail ? ': ' + safeErr(detail) : ''));
    }
    var content = textFrom(data);
    if (!content) throw new Error('Forge free-ai returned no text');
    return {
      content: content,
      provider: (data && data.provider) || 'grudge-ai-legion',
      auth: (data && data.auth) || (headers.Authorization ? 'grudge_jwt' : 'guest'),
      role: (data && data.role) || role || 'dev'
    };
  }

  async function forgeChat(messages, options) {
    var headers = { 'Content-Type': 'application/json' };
    var token = readBearer();
    if (token) headers.Authorization = 'Bearer ' + token;
    try {
      return await forgeChatOnce(SAME_ORIGIN_CHAT, messages, options, headers);
    } catch (sameOriginErr) {
      console.warn('[GrudgeAI] same-origin free-ai failed:', sameOriginErr && sameOriginErr.message);
      return forgeChatOnce(FORGE_CHAT, messages, options, headers);
    }
  }

  async function puterSignedIn() {
    if (typeof puter === 'undefined' || !puter || !puter.ai || typeof puter.ai.chat !== 'function') return false;
    try {
      if (puter.auth && typeof puter.auth.isSignedIn === 'function') {
        return !!(await puter.auth.isSignedIn());
      }
      if (puter.auth && typeof puter.auth.getUser === 'function') {
        var user = await puter.auth.getUser();
        var name = user && user.username ? String(user.username) : '';
        return !!name && name.indexOf('anonymous') === -1 && name.indexOf('anon') !== 0;
      }
    } catch (e) {}
    return false;
  }

  async function puterChat(messages, options) {
    var model = (options && options.model) || sessionModel() || 'gpt-4o-mini';
    var result = await puter.ai.chat(messages, { model: model });
    var text = textFrom(result);
    if (text) return text;
    if (result && typeof result.message === 'string') return result.message;
    return result ? String(result) : '';
  }

  async function complete(prompt, options) {
    var opts = options || {};
    var messages = toMessages(prompt, opts);
    try {
      return await forgeChat(messages, opts);
    } catch (err) {
      console.warn('[GrudgeAI] Forge free-ai failed:', err && err.message);
      if (await puterSignedIn()) {
        var content = await puterChat(messages, opts);
        return { content: content, provider: 'puter', auth: 'puter', role: null };
      }
      throw err;
    }
  }

  async function chat(prompt, options) {
    var result = await complete(prompt, options);
    return result.content;
  }

  window.GrudgeAI = {
    chat: chat,
    complete: complete,
    hasFleetSession: function () { return !!readBearer(); },
    fallbackModel: fallbackModel,
    endpoint: FORGE_CHAT
  };
})();
