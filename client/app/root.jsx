import { Link, Links, Meta, Outlet, Scripts, ScrollRestoration, isRouteErrorResponse } from 'react-router';
import './styles.css';

/**
 * L'enveloppe de toutes les pages : le document HTML et la barre du haut.
 * <Outlet /> est remplacé par la page de la route courante.
 */
export function Layout({ children }) {
  return (
    <html lang="fr">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Ateliers M9</title>
        <Meta />
        <Links />
      </head>
      <body>
        <nav className="topnav">
          <Link to="/">Ateliers des portes ouvertes</Link>
        </nav>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function Root() {
  return <Outlet />;
}

/** La page d'erreur. */
export function ErrorBoundary({ error }) {
  const message = isRouteErrorResponse(error) ? error.data || error.statusText : error?.message;
  return (
    <main className="screen">
      <h1>Oups.</h1>
      <p className="error">{message || 'Erreur inconnue.'}</p>
    </main>
  );
}
