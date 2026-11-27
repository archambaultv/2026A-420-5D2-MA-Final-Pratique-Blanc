/** `npm run reset` : remet les quatre ateliers de départ. */
import { resetDatabase } from './db.js';

resetDatabase();
console.log('Les ateliers de départ sont de retour.');
