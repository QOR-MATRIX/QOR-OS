// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
// Test-only normalized sessions and arbitrary library memberships, not auth,
// entitlements, a service implementation or a production account store.
export const accounts = Object.freeze({
  A: Object.freeze({ authority: 'synthetic-only', subject: '00000000-0000-4000-8000-00000000000a' }),
  B: Object.freeze({ authority: 'synthetic-only', subject: '00000000-0000-4000-8000-00000000000b' }),
});
export const localNamespace = 'local-only';
export const accountNamespace = account => JSON.stringify([account.authority, account.subject]);

const copyEntries = entries => Object.freeze(entries.map(entry => Object.freeze({ ...entry })));
const libraries = new Map([
  [localNamespace, copyEntries([{ gameId: 'ever-rift', saveSlot: 'synthetic-local' }])],
  [accountNamespace(accounts.A), copyEntries([{ gameId: 'ever-rift', saveSlot: 'synthetic-A' }])],
  [accountNamespace(accounts.B), copyEntries([{ gameId: 'ever-rift', saveSlot: 'synthetic-B' }])],
]);

// A delayed response supplied by the in-memory fixture, never by a transport.
export function responseFor(ticket) {
  if (!libraries.has(ticket.namespace)) throw new Error('Unknown fixture namespace');
  return Object.freeze({ namespace: ticket.namespace, entries: libraries.get(ticket.namespace) });
}

export function createLibraryFixture(now) {
  let session = null;
  let generation = 0;
  let namespace = localNamespace;
  let entries = libraries.get(localNamespace);

  function selectSession(next) {
    ++generation;
    const known = next && Object.values(accounts).some(account =>
      account.authority === next.authority && account.subject === next.subject);
    session = known && Number.isSafeInteger(next.expiresAt) && next.expiresAt > now()
      ? { authority: next.authority, subject: next.subject, expiresAt: next.expiresAt } : null;
    namespace = session ? accountNamespace(session) : localNamespace;
    // Clear the previous account immediately, including while its replacement loads.
    entries = session ? Object.freeze([]) : libraries.get(localNamespace);
  }

  function expire() {
    if (session && session.expiresAt <= now()) selectSession(null);
  }

  return Object.freeze({
    selectSession,
    logout() { selectSession(null); },
    beginRequest() {
      expire();
      return Object.freeze({ generation, namespace });
    },
    applyResponse(ticket, response) {
      expire();
      if (ticket?.generation !== generation || ticket?.namespace !== namespace
          || response?.namespace !== namespace || !Array.isArray(response.entries)
          || !response.entries.every(entry => typeof entry?.gameId === 'string'
            && typeof entry?.saveSlot === 'string')) return false;
      entries = copyEntries(response.entries);
      return true;
    },
    snapshot() {
      expire();
      return Object.freeze({ namespace, entries });
    },
  });
}
