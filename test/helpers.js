/**
 * Ce que les tests de correction partagent : démarrer l'API sur un port
 * libre avec une base en mémoire, démarrer le serveur du client, ouvrir une
 * connexion Socket.IO.
 *
 * Ne modifiez pas les fichiers de ce dossier : la correction utilise les
 * originaux.
 */
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:net';
import { fileURLToPath } from 'node:url';
import { io } from 'socket.io-client';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

/** Attend `ms` millisecondes. */
export function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Démarre l'API (Express et Socket.IO) sur un port libre, avec une base en
 * mémoire remplie par seed.sql. Chaque fichier de test a la sienne.
 */
export async function startApi() {
  // À fixer AVANT d'importer app.js : db.js lit cette variable au chargement.
  process.env.DATABASE_FILE = ':memory:';

  const { app } = await import('../server/src/app.js');
  const { attachRealtime } = await import('../server/src/realtime.js');
  const repository = await import('../server/src/repository.js');

  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  attachRealtime(server);
  const base = `http://127.0.0.1:${server.address().port}`;
  const sockets = [];

  // Les requêtes HTTP reçues, « GET /api/... », dans l'ordre.
  const requests = [];
  server.on('request', (req) => requests.push(`${req.method} ${req.url}`));

  return {
    base,
    repository,
    requests,

    /** Une requête à l'API : retourne { status, data }. */
    async request(method, path) {
      const response = await fetch(base + path, { method });
      let data = null;
      try {
        data = await response.json();
      } catch {
        // pas de corps JSON
      }
      return { status: response.status, data };
    },

    /** Ouvre une connexion Socket.IO, comme le fait le navigateur. */
    async connect() {
      const socket = io(base, { transports: ['websocket'], forceNew: true });
      sockets.push(socket);
      await once(socket, 'connect');
      return socket;
    },

    async close() {
      for (const socket of sockets) socket.disconnect();
      server.closeAllConnections();
      server.close();
    },
  };
}

/** Demande à suivre un atelier. Retourne la réponse (l'ack) du serveur. */
export async function join(socket, id) {
  try {
    return await socket.timeout(1000).emitWithAck('workshop:join', id);
  } catch {
    throw new Error("Le serveur n'a pas répondu (ack) à 'workshop:join' en une seconde.");
  }
}

/** Les 'workshop:update' que reçoit cette connexion, dans l'ordre. */
export function updatesOf(socket) {
  const updates = [];
  socket.on('workshop:update', (workshop) => updates.push(workshop));
  return updates;
}

/** Un port libre sur ce poste. */
async function freePort() {
  const probe = createServer();
  probe.listen(0, '127.0.0.1');
  await once(probe, 'listening');
  const { port } = probe.address();
  probe.close();
  await once(probe, 'close');
  return port;
}

/**
 * Démarre le serveur du client (react-router dev) sur un port libre. Ses
 * loader appellent l'API de test par la variable d'environnement API_URL.
 */
export async function startClient(apiUrl) {
  const port = await freePort();
  const bin = fileURLToPath(new URL('../node_modules/@react-router/dev/bin.js', import.meta.url));
  const args = [bin, 'dev', '--host', '127.0.0.1', '--port', String(port), '--strictPort'];
  const child = spawn(process.execPath, args, {
    cwd: `${ROOT}client`,
    env: { ...process.env, API_URL: apiUrl, VITE_CACHE_DIR: 'node_modules/.vite-test' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let output = '';
  child.stdout.on('data', (chunk) => (output += chunk));
  child.stderr.on('data', (chunk) => (output += chunk));

  const base = `http://127.0.0.1:${port}`;
  const client = {
    base,

    /** Le HTML d'une page, tel que le serveur l'envoie : { status, html }. */
    async page(path) {
      const response = await fetch(base + path);
      // React sépare deux textes voisins par <!-- --> : on le retire.
      const html = (await response.text()).replaceAll('<!-- -->', '');
      return { status: response.status, html };
    },

    async close() {
      if (child.exitCode !== null) return;
      child.kill();
      await once(child, 'exit');
    },
  };

  // Le serveur est prêt quand il répond à une première requête.
  const deadline = Date.now() + 90_000;
  for (;;) {
    if (child.exitCode !== null) {
      throw new Error(`Le serveur du client s'est arrêté.\n${output}`);
    }
    try {
      await fetch(base);
      return client;
    } catch {
      if (Date.now() > deadline) {
        await client.close();
        throw new Error(`Le serveur du client ne répond pas.\n${output}`);
      }
      await wait(250);
    }
  }
}
