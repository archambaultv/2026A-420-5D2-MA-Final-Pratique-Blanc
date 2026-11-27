/** « 9 places réservées sur 12 », en une seule chaîne. */
export function seatsLabel(workshop) {
  return `${workshop.taken} places réservées sur ${workshop.capacity}`;
}

/** Vrai s'il ne reste aucune place. */
export function isFull(workshop) {
  return workshop.taken >= workshop.capacity;
}
