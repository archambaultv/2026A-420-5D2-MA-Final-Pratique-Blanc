-- Un atelier des portes ouvertes. taken : le nombre de places déjà réservées.
CREATE TABLE IF NOT EXISTS workshop (
  id       INTEGER PRIMARY KEY,
  title    TEXT    NOT NULL,
  room     TEXT    NOT NULL,
  capacity INTEGER NOT NULL,
  taken    INTEGER NOT NULL DEFAULT 0
);
