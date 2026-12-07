// Treaty room wire. Same nostr-tools build and the same public relays as Zellous.
// The private key stays in this browser. Notes are kind 1 with one indexed t tag.

import { SimplePool, finalizeEvent, generateSecretKey, getPublicKey } from './nostr-tools-2.25.2.js';

export const RELAYS = [
  'wss://relay.primal.net',
  'wss://nostr.sathoarder.com',
  'wss://x.kojira.io',
  'wss://relay.nostr.net',
];

const MARK = 'grudgeos-treaty';

export function roomTag(channel) {
  const id = String(channel || 'general').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 32) || 'general';
  return MARK + '-' + id;
}

function hex(bytes) {
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function unhex(value) {
  const out = new Uint8Array(value.length / 2);
  for (let i = 0; i < out.length; i += 1) out[i] = Number.parseInt(value.slice(i * 2, i * 2 + 2), 16);
  return out;
}

export function secretKey() {
  const stored = localStorage.getItem('treaty:nostr:sk');
  if (stored && /^[0-9a-f]{64}$/.test(stored)) return unhex(stored);
  const created = generateSecretKey();
  localStorage.setItem('treaty:nostr:sk', hex(created));
  return created;
}

export function pubkey() {
  return getPublicKey(secretKey());
}

export function packNote(message) {
  const content = String(message.content || '').slice(0, 2000);
  if (!content || content.includes('sak_') || content.includes('sbk_')) return '';
  return JSON.stringify({
    v: 1,
    ch: message.ch,
    role: message.role === 'assistant' ? 'assistant' : 'user',
    author: String(message.author || '').slice(0, 40),
    agent: String(message.agent || '').slice(0, 24),
    content,
  });
}

export function unpackNote(event) {
  if (!event || event.kind !== 1 || typeof event.content !== 'string') return null;
  let body;
  try { body = JSON.parse(event.content); } catch { return null; }
  if (!body || body.v !== 1 || typeof body.content !== 'string') return null;
  if (body.content.includes('sak_') || body.content.includes('sbk_')) return null;
  return {
    nostrId: event.id,
    pubkey: event.pubkey,
    role: body.role === 'assistant' ? 'assistant' : 'user',
    author: body.author || String(event.pubkey || '').slice(0, 8),
    agent: body.agent || '',
    content: body.content,
    ch: body.ch,
    ts: (event.created_at || 0) * 1000,
  };
}

export function openRoom(channel, handlers) {
  const pool = new SimplePool();
  const tag = roomTag(channel);
  const since = Math.floor(Date.now() / 1000) - 60 * 60 * 24;
  let closed = false;
  const sub = pool.subscribeMany(
    RELAYS,
    { kinds: [1], '#t': [tag], since, limit: 40 },
    {
      onevent(event) {
        const row = unpackNote(event);
        if (row && row.ch === channel) handlers.onEvent(row);
      },
      oneose() {
        if (!closed) handlers.onStatus('Nostr · ' + tag);
      },
    },
  );
  handlers.onStatus('Nostr · connecting');
  return {
    tag,
    async publish(message, onId) {
      const content = packNote({ ...message, ch: channel });
      if (!content) return '';
      const signed = finalizeEvent({
        kind: 1,
        created_at: Math.floor(Date.now() / 1000),
        tags: [['t', tag]],
        content,
      }, secretKey());
      message.nostrId = signed.id;
      if (onId) onId(signed.id);
      const sent = pool.publish(RELAYS, signed);
      const waits = Array.isArray(sent) ? sent : [sent];
      await Promise.any(waits);
      return signed.id;
    },
    close() {
      closed = true;
      try { sub.close(); } catch { /* already closed */ }
      try { pool.close(RELAYS); } catch { /* pool already shut */ }
    },
  };
}
