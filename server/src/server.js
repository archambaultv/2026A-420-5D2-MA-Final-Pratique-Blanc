/** Démarre l'API et le temps réel sur le même port. */
import { app } from './app.js';
import { attachRealtime } from './realtime.js';

const PORT = process.env.PORT ?? 3000;

const server = app.listen(PORT, () => {
  console.log(`API des ateliers : http://localhost:${PORT}`);
});
attachRealtime(server);
