import { isFull, seatsLabel } from '../format.js';
import { useWorkshop } from '../useWorkshop.js';

/**
 * Un atelier, ses places et le bouton pour en réserver une.
 * `initial` : l'atelier au moment du rendu. Le crochet useWorkshop le tient
 * ensuite à jour.
 *
 * Vous n'avez pas à modifier ce fichier.
 */
export default function WorkshopCard({ initial }) {
  const { workshop, error, reserve } = useWorkshop(initial);
  const full = isFull(workshop);

  return (
    <section className="card workshop">
      <h1>{workshop.title}</h1>
      <p className="room">{`Local ${workshop.room}`}</p>
      <p className={full ? 'seats full' : 'seats'}>{seatsLabel(workshop)}</p>
      <button onClick={reserve} disabled={full}>
        {full ? 'Complet' : 'Réserver une place'}
      </button>
      {error && <p className="error">{error}</p>}
    </section>
  );
}
