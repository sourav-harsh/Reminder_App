/**
 * ReminderApp WhatsApp sidecar.
 *
 * Owns exactly one WhatsApp Web session (Baileys, no Chromium) and exposes a tiny HTTP
 * surface the Spring Boot backend polls:
 *
 *   GET    /health          -> {ok:true}
 *   GET    /status          -> {connection, qrAvailable, phoneNumber, lastError, restartRequired}
 *   GET    /qr              -> {qr:"<raw string>", expiresInMs}
 *   POST   /refresh         -> rebuilds the socket, returns the fresh QR
 *   POST   /send {to,text}  -> {ok:true, messageId}
 *   DELETE /session         -> logs out and wipes auth_info
 *
 * The raw QR string is returned (not a PNG) so the extension renders it with `qrcode`.
 */

import { createServer } from 'node:http';
import { mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import {
  makeWASocket,
  useMultiFileAuthState,
  fetchLatestBaileysVersion,
  DisconnectReason,
} from '@whiskeysockets/baileys';
import QRCode from 'qrcode';

const PORT = Number(process.env.PORT || 3000);
const AUTH_DIR = process.env.AUTH_DIR || join(process.cwd(), 'auth_info');
const QR_TTL_MS = 60_000;

mkdirSync(AUTH_DIR, { recursive: true });

/** @type {null | ReturnType<typeof makeWASocket>} */
let sock = null;
let currentQr = null;
let qrIssuedAt = 0;
let reconnectTimer = null;
let reconnectAttempts = 0;
let shuttingDown = false;

let status = {
  connection: 'close',
  qrAvailable: false,
  phoneNumber: null,
  lastError: null,
  restartRequired: false,
};

function setStatus(patch) {
  status = { ...status, ...patch };
}

function scheduleReconnect() {
  if (shuttingDown || reconnectTimer) {
    return;
  }
  reconnectAttempts += 1;
  const delay = Math.min(1000 * 2 ** Math.min(reconnectAttempts, 5), 30_000);
  console.log(`[sidecar] reconnecting in ${delay}ms (attempt ${reconnectAttempts})`);
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    start().catch((err) => {
      console.error('[sidecar] start failed:', err?.message || err);
      setStatus({ connection: 'close', lastError: String(err?.message || err) });
      scheduleReconnect();
    });
  }, delay);
  reconnectTimer.unref?.();
}

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
  const { version } = await fetchLatestBaileysVersion();

  setStatus({
    connection: 'connecting',
    qrAvailable: false,
    lastError: null,
    restartRequired: false,
  });
  currentQr = null;

  const next = makeWASocket({
    version,
    auth: state,
    browser: ['ReminderApp', 'Chrome', '1.0'],
    printQRInTerminal: false,
    markOnlineOnConnect: false,
    syncFullHistory: false,
    connectTimeoutMs: 30_000,
    defaultQueryTimeoutMs: 30_000,
  });

  sock = next;
  next.ev.on('creds.update', saveCreds);

  next.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      currentQr = qr;
      qrIssuedAt = Date.now();
      setStatus({ connection: 'qr', qrAvailable: true, lastError: null });
      console.log('[sidecar] QR ready');
    }

    if (connection === 'open') {
      const number = next.user?.id?.split(':')[0] ?? null;
      currentQr = null;
      reconnectAttempts = 0;
      setStatus({
        connection: 'open',
        qrAvailable: false,
        phoneNumber: number,
        lastError: null,
        restartRequired: false,
      });
      console.log(`[sidecar] connected as ${number}`);
    }

    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode;
      currentQr = null;
      setStatus({ qrAvailable: false });

      if (code === DisconnectReason.loggedOut) {
        console.warn('[sidecar] logged out, wiping session');
        setStatus({
          connection: 'close',
          phoneNumber: null,
          lastError: 'loggedOut',
          restartRequired: false,
        });
        wipeAuth();
        return;
      }

      const restartRequired = code === DisconnectReason.restartRequired;
      setStatus({
        connection: 'close',
        phoneNumber: null,
        lastError: code ? String(code) : 'connectionClosed',
        restartRequired,
      });
      console.warn(`[sidecar] closed (code=${code}, restartRequired=${restartRequired})`);
      scheduleReconnect();
    }
  });
}

function wipeAuth() {
  try {
    rmSync(AUTH_DIR, { recursive: true, force: true });
    mkdirSync(AUTH_DIR, { recursive: true });
  } catch (err) {
    console.error('[sidecar] failed to wipe auth dir:', err?.message || err);
  }
}

async function restart() {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  try {
    sock?.end?.(undefined);
  } catch {
    // ignore
  }
  sock = null;
  reconnectAttempts = 0;
  await start();
  // Give the socket a moment to emit the QR.
  for (let i = 0; i < 20 && !currentQr; i += 1) {
    await new Promise((r) => setTimeout(r, 250));
  }
  return currentQr;
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 64_000) {
        reject(new Error('payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('invalid json'));
      }
    });
    req.on('error', reject);
  });
}

function send(res, code, body) {
  const payload = JSON.stringify(body);
  res.writeHead(code, {
    'content-type': 'application/json',
    'content-length': Buffer.byteLength(payload),
  });
  res.end(payload);
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const path = url.pathname;

  try {
    if (req.method === 'GET' && path === '/health') {
      send(res, 200, { ok: true });
      return;
    }

    if (req.method === 'GET' && path === '/status') {
      send(res, 200, status);
      return;
    }

    if (req.method === 'GET' && path === '/qr') {
      if (!currentQr) {
        send(res, 404, { error: 'no QR available' });
        return;
      }
      send(res, 200, {
        qr: currentQr,
        expiresInMs: Math.max(0, QR_TTL_MS - (Date.now() - qrIssuedAt)),
      });
      return;
    }

    if (req.method === 'POST' && path === '/refresh') {
      const qr = await restart();
      send(res, 200, { qr, expiresInMs: QR_TTL_MS });
      return;
    }

    if (req.method === 'POST' && path === '/send') {
      if (status.connection !== 'open' || !sock) {
        send(res, 409, { error: 'WhatsApp is not connected' });
        return;
      }
      const body = await readJson(req);
      const to = String(body.to || '').trim();
      const text = String(body.text || '').trim();
      if (!to || !text) {
        send(res, 400, { error: 'to and text are required' });
        return;
      }
      const jid = to.includes('@') ? to : `${to.replace(/[^0-9]/g, '')}@s.whatsapp.net`;
      const result = await sock.sendMessage(jid, { text });
      send(res, 200, { ok: true, messageId: result?.key?.id ?? null });
      return;
    }

    if (req.method === 'DELETE' && path === '/session') {
      try {
        await sock?.logout?.();
      } catch {
        // ignore
      }
      try {
        sock?.end?.(undefined);
      } catch {
        // ignore
      }
      sock = null;
      currentQr = null;
      reconnectAttempts = 0;
      wipeAuth();
      setStatus({
        connection: 'close',
        qrAvailable: false,
        phoneNumber: null,
        lastError: null,
        restartRequired: false,
      });
      send(res, 200, { ok: true });
      return;
    }

    send(res, 404, { error: 'not found' });
  } catch (err) {
    console.error('[sidecar] request failed:', err?.message || err);
    send(res, 500, { error: String(err?.message || err) });
  }
});

server.listen(PORT, () => {
  console.log(`[sidecar] listening on :${PORT}, auth dir ${AUTH_DIR}`);
  start().catch((err) => {
    console.error('[sidecar] initial start failed:', err?.message || err);
    setStatus({ connection: 'close', lastError: String(err?.message || err) });
    scheduleReconnect();
  });
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    console.log(`[sidecar] ${signal} received, shutting down`);
    shuttingDown = true;
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
    }
    try {
      sock?.end?.(undefined);
    } catch {
      // ignore
    }
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 3000).unref();
  });
}

// Expire a QR nobody scanned.
setInterval(() => {
  if (currentQr && Date.now() - qrIssuedAt > QR_TTL_MS) {
    currentQr = null;
    setStatus({ qrAvailable: false });
  }
}, 5000).unref();