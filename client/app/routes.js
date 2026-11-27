/** Les pages. Une ligne par URL : le chemin, puis le fichier qui rend la page. */
import { index, route } from '@react-router/dev/routes';

export default [
  index('routes/home.jsx'),                      // la liste des ateliers
  route('workshops/:id', 'routes/workshop.jsx'), // un atelier
];
