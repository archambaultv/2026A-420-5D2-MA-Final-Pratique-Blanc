/**
 * Partie B : le temps réel.
 *
 * Ces tests ouvrent de vraies connexions Socket.IO, comme le navigateur.
 */
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { join, startApi, updatesOf, wait } from './helpers.js';

describe('Partie B : Socket.IO', () => {
  let api;

  before(async () => {
    api = await startApi();
  });

  after(async () => {
    await api?.close();
  });

  /** Un atelier neuf, avec des places libres. */
  function newWorkshop() {
    return api.repository.createWorkshop({ title: 'Atelier de test', room: 'T-1', capacity: 5 });
  }

  test("B.1 'workshop:join' répond avec l'atelier", async () => {
    const workshop = await newWorkshop();
    const socket = await api.connect();

    const reply = await join(socket, workshop.id);
    assert.deepEqual(reply, { workshop });
  });

  test("B.2 'workshop:join' refuse un atelier qui n'existe pas", async () => {
    const socket = await api.connect();

    const reply = await join(socket, 999999);
    assert.equal(typeof reply.error, 'string', 'La réponse attendue : { error }.');
    assert.equal(reply.workshop, undefined);
  });

  test("B.3 'workshop:join' refuse un id qui n'est pas un nombre", async () => {
    const socket = await api.connect();

    for (const id of ['abc', null, { id: 1 }]) {
      const reply = await join(socket, id);
      assert.equal(typeof reply.error, 'string', `La réponse attendue pour ${JSON.stringify(id)} : { error }.`);
    }
  });

  test("B.4 une réservation envoie 'workshop:update' au salon de l'atelier", async () => {
    const workshop = await newWorkshop();
    const first = await api.connect();
    const second = await api.connect();
    await join(first, workshop.id);
    await join(second, workshop.id);
    const firstUpdates = updatesOf(first);
    const secondUpdates = updatesOf(second);

    const { status } = await api.request('POST', `/api/workshops/${workshop.id}/seats`);
    assert.equal(status, 201);
    await wait(300);

    const expected = [{ ...workshop, taken: 1 }];
    assert.deepEqual(firstUpdates, expected);
    assert.deepEqual(secondUpdates, expected);
  });

  test("B.5 seul le salon de l'atelier reçoit 'workshop:update'", async () => {
    const workshop = await newWorkshop();
    const other = await newWorkshop();
    const inRoom = await api.connect();
    const inOtherRoom = await api.connect();
    const inNoRoom = await api.connect();
    await join(inRoom, workshop.id);
    await join(inOtherRoom, other.id);
    const roomUpdates = updatesOf(inRoom);
    const otherRoomUpdates = updatesOf(inOtherRoom);
    const noRoomUpdates = updatesOf(inNoRoom);

    await api.request('POST', `/api/workshops/${workshop.id}/seats`);
    await wait(300);

    assert.equal(roomUpdates.length, 1, "Le salon de l'atelier doit recevoir un 'workshop:update'.");
    assert.equal(otherRoomUpdates.length, 0, "Le salon d'un autre atelier ne reçoit rien.");
    assert.equal(noRoomUpdates.length, 0, 'Une connexion qui ne suit aucun atelier ne reçoit rien.');
  });
});
