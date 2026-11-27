import { defineConfig } from 'vite';
import { reactRouter } from '@react-router/dev/vite';

// L'adresse de l'API. Les tests en démarrent une autre, sur un autre port.
const API_URL = process.env.API_URL ?? 'http://localhost:3000';

// Le client (port 5173) relaie au serveur Express les appels /api du
// navigateur et ses connexions Socket.IO (ws: true laisse passer l'Upgrade
// du WebSocket).
export default defineConfig({
  plugins: [reactRouter()],
  cacheDir: process.env.VITE_CACHE_DIR,
  server: {
    proxy: {
      '/api': API_URL,
      '/socket.io': { target: API_URL, ws: true },
    },
  },
});
