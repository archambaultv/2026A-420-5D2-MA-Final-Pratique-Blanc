/**
 * Partie C : la concurrence.
 *
 * Une course ne se produit pas à chaque essai : ces tests lancent dix
 * réservations en même temps (Promise.all) pour la provoquer.
 */
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { startApi } from './helpers.js';

describe('Partie C : la concurrence', () => {
  let api;
  let repository;

  before(async () => {
    api = await startApi();
    repository = api.repository;
  });

  after(async () => {
    await api?.close();
  });

  /** Un atelier de `capacity` places, dont `taken` sont déjà réservées. */
  function newWorkshop(capacity, taken) {
    return repository.createWorkshop({ title: 'Atelier de test', room: 'T-1', capacity, taken });
  }

  /** Le nombre de places réservées, relu dans la base. */
  async function takenOf(workshop) {
    return (await repository.findWorkshop(workshop.id)).taken;
  }

  test('C.1 reserveSeat retourne true, puis false quand l’atelier est complet', async () => {
    assert.ok(typeof repository.reserveSeat === 'function', 'repository.js doit exporter reserveSeat.');
    const workshop = await newWorkshop(2, 0);

    assert.equal(await repository.reserveSeat(workshop.id), true);
    assert.equal(await repository.reserveSeat(workshop.id), true);
    assert.equal(await repository.reserveSeat(workshop.id), false);
    assert.equal(await takenOf(workshop), 2);
  });

  test('C.2 dix reserveSeat en même temps, une seule place : un seul true', async () => {
    assert.ok(typeof repository.reserveSeat === 'function', 'repository.js doit exporter reserveSeat.');
    const workshop = await newWorkshop(8, 7);

    const results = await Promise.all(
      Array.from({ length: 10 }, () => repository.reserveSeat(workshop.id)),
    );

    assert.equal(results.filter((reserved) => reserved === true).length, 1);
    assert.equal(results.filter((reserved) => reserved === false).length, 9);
    assert.equal(await takenOf(workshop), 8);
  });

  test('C.3 dix POST en même temps, trois places : trois 201 et sept 409', async () => {
    const workshop = await newWorkshop(5, 2);

    const replies = await Promise.all(
      Array.from({ length: 10 }, () => api.request('POST', `/api/workshops/${workshop.id}/seats`)),
    );

    const statuses = replies.map((reply) => reply.status);
    assert.equal(statuses.filter((status) => status === 201).length, 3, `Reçu : ${statuses.join(' ')}`);
    assert.equal(statuses.filter((status) => status === 409).length, 7, `Reçu : ${statuses.join(' ')}`);
    assert.equal(await takenOf(workshop), 5, "L'atelier ne doit jamais dépasser sa capacité.");
  });
});
