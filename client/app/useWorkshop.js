/**
 * Le crochet qui tient un atelier à jour dans le navigateur.
 *
 * Il ouvre une connexion Socket.IO, demande à suivre l'atelier
 * ('workshop:join'), puis applique chaque 'workshop:update' reçu. Tant que
 * le serveur ne répond pas à ces événements, la page garde l'atelier
 * qu'elle avait au départ.
 *
 * Vous n'avez pas à modifier ce fichier.
 */
import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

/**
 * Le nombre de places réservées ne fait que monter : entre deux versions
 * d'un atelier, la plus récente est celle qui en compte le plus.
 */
function newest(current, received) {
  return received.taken > current.taken ? received : current;
}

export function useWorkshop(initial) {
  const [workshop, setWorkshop] = useState(initial);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Même hôte que la page : io() sans adresse. Le relais de Vite ne laisse
    // passer que le WebSocket.
    const socket = io({ transports: ['websocket'] });

    // 'connect' arrive à la première connexion et à chaque reconnexion : on
    // redit quel atelier on suit, et la réponse rattrape ce qu'on a manqué.
    socket.on('connect', () => {
      socket.emit('workshop:join', initial.id, (reply) => {
        if (reply.error) return setError(reply.error);
        setWorkshop((current) => newest(current, reply.workshop));
      });
    });

    socket.on('workshop:update', (received) => {
      setWorkshop((current) => newest(current, received));
    });

    // On quitte la page : on raccroche.
    return () => {
      socket.disconnect();
    };
  }, [initial.id]);

  /** Réserve une place, par HTTP. */
  async function reserve() {
    const response = await fetch(`/api/workshops/${initial.id}/seats`, { method: 'POST' });
    const body = await response.json();
    if (!response.ok) return setError(body.error);
    setError(null);
    setWorkshop((current) => newest(current, body));
  }

  return { workshop, error, reserve };
}
