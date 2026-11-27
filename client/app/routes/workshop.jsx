import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import WorkshopCard from '../components/WorkshopCard.jsx';

/**
 * La page d'un atelier.
 *
 * Partie A
 */
export default function Workshop() {
  const { id } = useParams();
  const [workshop, setWorkshop] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      const response = await fetch(`/api/workshops/${id}`);
      if (!response.ok) return setError('Atelier introuvable.');
      setWorkshop(await response.json());
    }
    load();
  }, [id]);

  if (error) {
    return (
      <main className="screen">
        <p className="error">{error}</p>
      </main>
    );
  }
  if (!workshop) {
    return (
      <main className="screen">
        <p>Chargement…</p>
      </main>
    );
  }

  return (
    <main className="screen">
      <WorkshopCard key={workshop.id} initial={workshop} />
    </main>
  );
}
