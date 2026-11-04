#!/usr/bin/env node
// Runs the goose desktop UI in a normal browser tab at http://localhost:5199.
//
//   pnpm playground
//
// Two real `goose` backends run side by side:
//   - "home":  your real goose settings (the Goose app tab, chat works)
//   - "fresh": throwaway settings in ~/.goose-playground/fresh, used by the
//              onboarding tabs. Wiped on every launch and by the Reset button.
//
// No Rust build needed: the backend is copied from your downloaded Goose.app
// the first time.

import { spawn, execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const desktopDir = path.resolve(import.meta.dirname, '..');
const binDir = path.join(desktopDir, 'src', 'bin');
const gooseBinary = path.join(binDir, 'goose');
const secret = randomBytes(24).toString('hex');
const version = JSON.parse(fs.readFileSync(path.join(desktopDir, 'package.json'), 'utf8')).version;
const workingDir = os.homedir();
const freshRoot = path.join(os.homedir(), '.goose-playground', 'fresh');

const PORTS = { home: 3284, fresh: 3285, control: 3290, mesh: 9337 };

function ensureGooseBinary() {
  if (fs.existsSync(gooseBinary)) return;
  const candidates = [
    '/Applications/Goose.app',
    path.join(os.homedir(), 'Applications', 'Goose.app'),
    path.join(os.homedir(), 'Downloads', 'Goose.app'),
  ].map((app) => path.join(app, 'Contents', 'Resources', 'bin', 'goose'));
  const source = candidates.find((p) => fs.existsSync(p));
  if (!source) {
    console.error(
      'Could not find the goose backend. Install the Goose desktop app (or run `just release-binary`), then try again.'
    );
    process.exit(1);
  }
  // Copy to a temp name and rename, so we never overwrite a binary in place.
  const tmp = `${gooseBinary}.tmp-${process.pid}`;
  fs.copyFileSync(source, tmp);
  fs.chmodSync(tmp, 0o755);
  fs.renameSync(tmp, gooseBinary);
  console.log(`Copied goose backend from ${source}`);
}

function backendEnv(kind) {
  const env = {
    ...process.env,
    GOOSE_SERVER__SECRET_KEY: secret,
    PATH: [process.env.PATH, binDir].filter(Boolean).join(path.delimiter),
  };
  if (kind === 'fresh') {
    env.GOOSE_PATH_ROOT = freshRoot;
    // Keep API keys typed into the throwaway onboarding out of the real macOS
    // Keychain, which is shared with your installed Goose app.
    env.GOOSE_DISABLE_KEYRING = '1';
  }
  return env;
}

async function waitForBackend(port) {
  const statusUrl = `http://127.0.0.1:${port}/status`;
  for (let i = 0; i < 120; i++) {
    try {
      if ((await fetch(statusUrl)).ok) return;
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`goose backend did not start on port ${port}`);
}

let shuttingDown = false;
const backends = {};
const children = new Set();

function shutdown(code = 0) {
  shuttingDown = true;
  for (const child of children) child.kill('SIGTERM');
  process.exit(code);
}
process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

async function startBackend(kind) {
  if (kind === 'fresh') {
    fs.rmSync(freshRoot, { recursive: true, force: true });
    fs.mkdirSync(freshRoot, { recursive: true });
  }
  const child = spawn(
    gooseBinary,
    ['serve', '--platform', 'desktop', '--host', '127.0.0.1', '--port', String(PORTS[kind])],
    { cwd: workingDir, env: backendEnv(kind), stdio: ['ignore', 'ignore', 'inherit'] }
  );
  children.add(child);
  backends[kind] = child;
  child.on('exit', (code) => {
    children.delete(child);
    if (!shuttingDown && backends[kind] === child) {
      console.error(`goose ${kind} backend exited (code ${code})`);
      shutdown(1);
    }
  });
  await waitForBackend(PORTS[kind]);
}

async function resetFreshBackend() {
  const old = backends.fresh;
  backends.fresh = null;
  if (old) {
    const exited = new Promise((r) => old.once('exit', r));
    old.kill('SIGTERM');
    await exited;
  }
  await startBackend('fresh');
}

// Tiny control server so the playground's "Reset" button can wipe the
// throwaway onboarding settings without restarting everything.
function startControlServer() {
  let resetting = null;
  http
    .createServer(async (req, res) => {
      if (req.method === 'POST' && req.url === '/__playground/reset-fresh') {
        try {
          resetting ??= resetFreshBackend().finally(() => (resetting = null));
          await resetting;
          res.writeHead(200).end('ok');
        } catch (error) {
          res.writeHead(500).end(String(error));
        }
        return;
      }
      res.writeHead(404).end();
    })
    .listen(PORTS.control, '127.0.0.1');
}

async function isListening(port) {
  try {
    await fetch(`http://127.0.0.1:${port}/`, { signal: AbortSignal.timeout(1000) });
    return true;
  } catch (error) {
    return error?.cause?.code !== 'ECONNREFUSED';
  }
}

function findOnPath(command) {
  try {
    return execFileSync('/usr/bin/which', [command], { encoding: 'utf8' }).trim() || null;
  } catch {
    return null;
  }
}

// The new onboarding's "start instantly" option runs on the public Mesh LLM
// network. Join it in client-only mode (uses the mesh, doesn't share this
// computer's compute) if Mesh LLM is installed and not already running.
async function startMeshClient() {
  if (await isListening(PORTS.mesh)) {
    console.log(`Mesh LLM already running on port ${PORTS.mesh}`);
    return;
  }
  const meshBinary = findOnPath('mesh-llm');
  if (!meshBinary) {
    console.log('Mesh LLM not installed; the new onboarding will show install steps.');
    return;
  }
  console.log('Joining the public Mesh LLM network (client only)...');
  const mesh = spawn(meshBinary, ['client', '--auto', '--port', String(PORTS.mesh)], {
    stdio: 'ignore',
  });
  children.add(mesh);
  mesh.on('exit', () => children.delete(mesh));
}

ensureGooseBinary();

console.log('Starting goose backends...');
await Promise.all([startBackend('home'), startBackend('fresh'), startMeshClient()]);
startControlServer();
execFileSync('node', ['scripts/i18n-compile.js'], { cwd: desktopDir, stdio: 'ignore' });

const acpUrl = (port) => `ws://127.0.0.1:${port}/acp?token=${secret}`;
const vite = spawn('pnpm', ['exec', 'vite', '--config', 'playground/vite.config.mts'], {
  cwd: desktopDir,
  stdio: 'inherit',
  env: {
    ...process.env,
    VITE_PLAYGROUND_ACP_URL_HOME: acpUrl(PORTS.home),
    VITE_PLAYGROUND_ACP_URL_FRESH: acpUrl(PORTS.fresh),
    VITE_PLAYGROUND_CONTROL_PORT: String(PORTS.control),
    VITE_PLAYGROUND_WORKING_DIR: workingDir,
    VITE_PLAYGROUND_VERSION: version,
  },
});
children.add(vite);
vite.on('exit', (code) => shutdown(code ?? 0));

console.log('\n  Goose playground: http://localhost:5199\n');
