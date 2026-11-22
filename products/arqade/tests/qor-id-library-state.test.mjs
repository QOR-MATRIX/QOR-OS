// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  accounts, accountNamespace, createLibraryFixture, localNamespace, responseFor,
} from './qor-id-library-state.fixture.mjs';

function setup() {
  let time = 1000;
  const library = createLibraryFixture(() => time);
  return { library, at(value) { time = value; } };
}
const sessionFor = account => ({ ...account, expiresAt: 2000 });
function load(library) {
  const ticket = library.beginRequest();
  assert.equal(library.applyResponse(ticket, responseFor(ticket)), true);
  return library.snapshot();
}
function expectLocal(library) {
  assert.deepEqual(library.snapshot(), {
    namespace: localNamespace,
    entries: [{ gameId: 'ever-rift', saveSlot: 'synthetic-local' }],
  });
}

test('A, B and local keep distinct libraries even for the same bundled game', () => {
  const { library } = setup();
  expectLocal(library);
  for (const name of ['A', 'B']) {
    library.selectSession(sessionFor(accounts[name]));
    assert.deepEqual(library.snapshot(), { namespace: accountNamespace(accounts[name]), entries: [] });
    assert.deepEqual(load(library), {
      namespace: accountNamespace(accounts[name]),
      entries: [{ gameId: 'ever-rift', saveSlot: `synthetic-${name}` }],
    });
  }
  library.logout();
  expectLocal(library);
});

test('stable subject selects the library independently of handle or display name', () => {
  const { library } = setup();
  for (const handle of ['fixture_original', 'fixture_renamed']) {
    library.selectSession({ ...sessionFor(accounts.A), handle, displayName: 'Same fixture label' });
    assert.equal(load(library).entries[0].saveSlot, 'synthetic-A');
  }
  library.selectSession({ ...sessionFor(accounts.B), handle: 'fixture_renamed', displayName: 'Same fixture label' });
  assert.equal(load(library).entries[0].saveSlot, 'synthetic-B');
});

test('late A response cannot replace B while loading or after B completes', () => {
  const { library } = setup();
  library.selectSession(sessionFor(accounts.A));
  const oldA = library.beginRequest();
  library.selectSession(sessionFor(accounts.B));
  assert.equal(library.applyResponse(oldA, responseFor(oldA)), false);
  assert.deepEqual(library.snapshot().entries, []);
  const selectedB = load(library);
  assert.equal(library.applyResponse(oldA, responseFor(oldA)), false);
  assert.deepEqual(library.snapshot(), selectedB);
});

test('A to B to A rejects the earlier A generation despite matching subject', () => {
  const { library } = setup();
  library.selectSession(sessionFor(accounts.A));
  const oldA = library.beginRequest();
  library.selectSession(sessionFor(accounts.B));
  library.selectSession(sessionFor(accounts.A));
  assert.equal(library.applyResponse(oldA, responseFor(oldA)), false);
  assert.deepEqual(library.snapshot().entries, []);
  assert.equal(load(library).entries[0].saveSlot, 'synthetic-A');
});

test('a delayed local response cannot overwrite the newly selected account', () => {
  const { library } = setup();
  const oldLocal = library.beginRequest();
  library.selectSession(sessionFor(accounts.A));
  const selectedA = load(library);
  assert.equal(library.applyResponse(oldLocal, responseFor(oldLocal)), false);
  assert.deepEqual(library.snapshot(), selectedA);
});

test('logout clears account data and rejects responses before and after reselecting A', () => {
  const { library } = setup();
  library.selectSession(sessionFor(accounts.A));
  load(library);
  const oldA = library.beginRequest();
  library.logout();
  expectLocal(library);
  assert.equal(library.applyResponse(oldA, responseFor(oldA)), false);
  library.selectSession(sessionFor(accounts.A));
  assert.equal(library.applyResponse(oldA, responseFor(oldA)), false);
  assert.equal(load(library).entries[0].saveSlot, 'synthetic-A');
});

test('expiry at the exact boundary rejects completion without a prior UI read', () => {
  const { library, at } = setup();
  library.selectSession(sessionFor(accounts.A));
  load(library);
  const oldA = library.beginRequest();
  at(2000);
  assert.equal(library.applyResponse(oldA, responseFor(oldA)), false);
  expectLocal(library);
  at(1000); // Moving the fixture clock back must not resurrect a cleared session.
  expectLocal(library);
  assert.equal(library.applyResponse(oldA, responseFor(oldA)), false);
});

test('snapshot and new requests each reset expired sessions to local', () => {
  for (const operation of ['snapshot', 'beginRequest']) {
    const { library, at } = setup();
    library.selectSession(sessionFor(accounts.B));
    load(library);
    at(2001);
    assert.equal(library[operation]().namespace, localNamespace);
    expectLocal(library);
  }
});

test('missing or unusable session clears the account and invalidates pending work', () => {
  for (const missing of [null, undefined, {}, accounts.A,
    { ...sessionFor(accounts.A), subject: undefined },
    { ...sessionFor(accounts.A), authority: undefined },
    { ...sessionFor(accounts.A), authority: 'other-fixture-authority' },
    { ...sessionFor(accounts.A), expiresAt: 999 },
    { ...sessionFor(accounts.A), expiresAt: 1000 },
    { ...sessionFor(accounts.A), expiresAt: NaN },
    { ...sessionFor(accounts.A), expiresAt: '2000' }]) {
    const { library } = setup();
    library.selectSession(sessionFor(accounts.A));
    load(library);
    const oldA = library.beginRequest();
    library.selectSession(missing);
    expectLocal(library);
    assert.equal(library.applyResponse(oldA, responseFor(oldA)), false);
  }
});

test('a response for another namespace is refused even with the current request', () => {
  const { library } = setup();
  library.selectSession(sessionFor(accounts.A));
  const requestA = library.beginRequest();
  library.selectSession(sessionFor(accounts.B));
  const requestB = library.beginRequest();
  assert.equal(library.applyResponse(requestB, responseFor(requestA)), false);
  assert.deepEqual(library.snapshot().entries, []);
  assert.equal(load(library).entries[0].saveSlot, 'synthetic-B');
});
