/**
 * La base de données : SQLite (node:sqlite), dans le fichier
 * server/data/ateliers.db. Elle est créée et remplie au premier démarrage.
 *
 * `pool.query(sql, [valeurs])` s'utilise comme celui de pg dans Quiz M9 :
 * des paramètres $1, $2, etc., et une réponse { rows, rowCount }.
 *
 * Vous n'avez pas à modifier ce fichier.
 */
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Les tests utilisent une base en mémoire : DATABASE_FILE=:memory:
const file =
  process.env.DATABASE_FILE ?? fileURLToPath(new URL('../data/ateliers.db', import.meta.url));
const db = new DatabaseSync(file);

/** Le délai d'une base jointe par le réseau, comme PostgreSQL. */
const LATENCY_MS = 10;

function readSql(name) {
  return readFileSync(new URL(`../data/${name}`, import.meta.url), 'utf8');
}

/** Crée la table, puis la remplit (seed.sql) si elle est vide. */
function initialize() {
  db.exec(readSql('schema.sql'));
  const { n } = db.prepare('SELECT COUNT(*) AS n FROM workshop').get();
  if (n === 0) db.exec(readSql('seed.sql'));
}

/** Remet les ateliers de départ. Voir `npm run reset`. */
export function resetDatabase() {
  db.exec('DELETE FROM workshop');
  db.exec(readSql('seed.sql'));
}

/** Exécute une requête SQL et répond comme pg : { rows, rowCount }. */
async function query(sql, params = []) {
  await new Promise((resolve) => setTimeout(resolve, LATENCY_MS));
  const statement = db.prepare(sql.replace(/\$(\d+)/g, '?$1'));

  // Une requête qui produit des lignes se lit avec all() ; une écriture se
  // lance avec run(), qui compte les lignes touchées.
  if (/^\s*SELECT\b/i.test(sql) || /\bRETURNING\b/i.test(sql)) {
    const rows = statement.all(...params).map((row) => ({ ...row }));
    return { rows, rowCount: rows.length };
  }
  const { changes } = statement.run(...params);
  return { rows: [], rowCount: Number(changes) };
}

export const pool = { query };

initialize();
