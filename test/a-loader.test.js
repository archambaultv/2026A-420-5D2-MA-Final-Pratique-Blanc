/**
 * Partie A : le loader de la page d'un atelier.
 *
 * Ces tests démarrent l'API et le serveur du client, puis lisent le HTML
 * que le serveur envoie, comme le fait Ctrl+U dans le navigateur.
 */
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { startApi, startClient } from './helpers.js';

describe('Partie A : le loader', () => {
  let api;
  let client;
  let workshop;

  before(
    async () => {
      api = await startApi();
      workshop = await api.repository.createWorkshop({
        title: `Atelier de test ${Date.now()}`,
        room: 'T-1234',
        capacity: 23,
        taken: 17,
      });
      client = await startClient(api.base);
    },
    { timeout: 120_000 },
  );

  after(async () => {
    await client?.close();
    await api?.close();
  });

  test("A.1 le serveur du client appelle l'API donnée par API_URL", async () => {
    api.requests.length = 0;
    await client.page(`/workshops/${workshop.id}`);
    assert.ok(
      api.requests.includes(`GET /api/workshops/${workshop.id}`),
      "L'API donnée par la variable d'environnement API_URL n'a pas reçu GET /api/workshops/:id.",
    );
  });

  test("A.2 le HTML de la page contient le titre de l'atelier", async () => {
    const { status, html } = await client.page(`/workshops/${workshop.id}`);
    assert.equal(status, 200);
    assert.ok(
      html.includes(workshop.title),
      "Le titre n'est pas dans le HTML envoyé par le serveur : la page a-t-elle un loader ?",
    );
  });

  test('A.3 le HTML de la page contient le local et les places', async () => {
    const { html } = await client.page(`/workshops/${workshop.id}`);
    assert.ok(html.includes('Local T-1234'), "Le local n'est pas dans le HTML.");
    assert.ok(
      html.includes('17 places réservées sur 23'),
      'Les places ne sont pas dans le HTML.',
    );
    assert.ok(!html.includes('Chargement'), 'Le HTML contient encore « Chargement… ».');
  });

  test("A.4 un atelier qui n'existe pas répond 404", async () => {
    const { status } = await client.page('/workshops/999999');
    assert.equal(status, 404);
  });
});
