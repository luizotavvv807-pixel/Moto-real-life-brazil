const { spawn } = require('node:child_process');
const WebSocket = require('ws');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');

(async () => {
  const dataDir = mkdtempSync(join(tmpdir(), 'mrl-smoke-'));
  const port = 31000 + Math.floor(Math.random() * 20000);
  const base = 'http://127.0.0.1:' + port;
  const child = spawn(process.execPath, ['server/server.js'], {
    cwd: process.cwd(),
    env: { ...process.env, PORT: String(port), DATA_DIR: dataDir, SESSION_SECRET: 'test-only-secret-not-for-production', NODE_ENV: 'test', WS_HEARTBEAT_MS: '100', WS_TIMEOUT_MS: '350' },
    stdio: 'ignore'
  });
  const request = async (path, options = {}) => {
    const response = await fetch(base + path, options);
    return { status: response.status, body: await response.json() };
  };
  let socket;
  try {
    let healthy = false;
    for (let i = 0; i < 40; i++) {
      if (child.exitCode !== null) throw new Error('Server exited before becoming ready.');
      try { const r = await request('/api/health'); if (r.body.ok) { healthy = true; break; } } catch {}
      await new Promise(resolve => setTimeout(resolve, 250));
    }
    if (!healthy) throw new Error('Server did not become healthy.');
    const email = 'smoke-' + Date.now() + '@example.test';
    const credentials = { email, name: 'Teste', password: 'senha-temporaria-123' };
    const registered = await request('/api/register', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(credentials) });
    if (registered.status !== 201 || !registered.body.token) throw new Error('Registration failed: ' + JSON.stringify(registered.body));
    const token = registered.body.token;
    const headers = {'Content-Type':'application/json', Authorization:'Bearer ' + token};
    const denied = await request('/api/save');
    if (denied.status !== 401) throw new Error('Unauthenticated cloud save was not rejected.');
    const sample = { money: 1234, rep: 7, jobs: 3, vehicle: 'Street 160', owned: ['Street 160'], properties: ['starter'], position: {x:12,z:-8,rotation:1.2}, weather:'rain', worldTime:2 };
    const saved = await request('/api/save', { method:'POST', headers, body:JSON.stringify({save:sample}) });
    if (saved.status !== 200 || !saved.body.ok) throw new Error('Cloud save failed: ' + JSON.stringify(saved.body));
    const loaded = await request('/api/save', { headers });
    if (loaded.status !== 200 || loaded.body.save?.money !== sample.money || loaded.body.save?.position?.x !== sample.position.x || loaded.body.save?.weather !== 'rain') {
      throw new Error('Cloud save round-trip mismatch: ' + JSON.stringify(loaded.body));
    }
    socket = await new Promise((resolve, reject) => {
      const client = new WebSocket('ws://127.0.0.1:' + port + '/?token=' + encodeURIComponent(token));
      client.once('open', () => resolve(client));
      client.once('error', reject);
    });
    await new Promise(resolve => setTimeout(resolve, 900));
    if (socket.readyState !== WebSocket.OPEN) throw new Error('Idle authenticated multiplayer session was disconnected despite heartbeat pongs.');
    console.log('Smoke test OK: health, registration, authenticated save, access control, cloud save round-trip and idle WebSocket heartbeat.');
  } finally {
    if (socket && socket.readyState === WebSocket.OPEN) socket.close();
    child.kill();
    rmSync(dataDir, { recursive: true, force: true });
  }
})().catch(err => { console.error(err); process.exitCode = 1; });
