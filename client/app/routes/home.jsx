import { Link, useLoaderData } from 'react-router';
import { API_URL } from '../api-url.js';
import { isFull, seatsLabel } from '../format.js';

/**
 * Le loader s'exécute sur le serveur du client, avant le rendu : le HTML
 * arrive avec la liste des ateliers.
 */
export async function loader() {
  const response = await fetch(`${API_URL}/api/workshops`);
  if (!response.ok) throw new Error('L’API ne répond pas.');
  return response.json();
}

/** La liste des ateliers. */
export default function Home() {
  const workshops = useLoaderData();

  return (
    <main className="screen">
      <h1>Les ateliers</h1>
      <ul className="workshops">
        {workshops.map((workshop) => (
          <li key={workshop.id} className="card">
            <Link to={`/workshops/${workshop.id}`}>{workshop.title}</Link>
            <span className="room">{workshop.room}</span>
            <span className={isFull(workshop) ? 'seats full' : 'seats'}>{seatsLabel(workshop)}</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
