# Ateliers M9

Examen blanc du cours 420-5D2-MA, volet pratique. L'énoncé est le document
PDF remis avec l'examen.

Les outils d'intelligence artificielle générative sont interdits.

## Démarrer

Il faut Node 24 ou plus récent.

```bash
npm install
npm run dev
```

- L'application : http://localhost:5173
- L'API : http://localhost:3000

`npm run reset` remet les ateliers de départ.

## Les tests de correction

```bash
npm test          # tous les tests
npm run test:a    # partie A : le loader
npm run test:b    # partie B : Socket.IO
npm run test:c    # partie C : la concurrence
```

Au départ, aucun test ne réussit. Les tests démarrent leurs propres
serveurs, sur d'autres ports, avec une base en mémoire : `npm run dev` peut
rester ouvert.

## Le code

```
server/src/server.js       démarre l'API et le temps réel (port 3000)
server/src/app.js          les routes de l'API (Express)
server/src/realtime.js     le temps réel (Socket.IO)
server/src/repository.js   tout le SQL
server/src/db.js           la base SQLite
client/app/routes/         les pages (React Router)
client/app/useWorkshop.js  le crochet qui tient un atelier à jour
test/                      les tests de correction
```
