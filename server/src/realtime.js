/**
 * Le temps réel, avec Socket.IO : greffé au serveur HTTP d'Express (même
 * port, chemin /socket.io).
 *
 * Chaque atelier a son salon. Une page qui affiche un atelier entre dans
 * son salon, puis reçoit l'atelier à jour à chaque réservation.
 *
 * Les événements :
 *
 *   navigateur → serveur   'workshop:join', id, ack   suivre cet atelier
 *                                                     ack({ workshop }) ou ack({ error })
 *   serveur → navigateur   'workshop:update', workshop
 *                                                     l'atelier à jour, à tout son salon
 */
import { Server } from 'socket.io';
import * as repository from './repository.js';

/** Le serveur Socket.IO ; null tant que attachRealtime n'a pas été appelé. */
let io = null;

/** Le nom du salon d'un atelier. */
function roomOf(id) {
  return `workshop:${id}`;
}

/** Greffe Socket.IO au serveur HTTP. Retourne le serveur Socket.IO. */
export function attachRealtime(server) {
  io = new Server(server);

  io.on('connection', (socket) => {
    // Partie B, question 2
  });

  return io;
}

// Partie B, question 3
