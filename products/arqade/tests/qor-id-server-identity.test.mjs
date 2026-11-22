// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createServerIdentityProjection } from './qor-id-server-identity.fixture.mjs';
import {
  accounts, accountNamespace, createLibraryFixture, localNamespace, responseFor,
} from './qor-id-library-state.fixture.mjs';

const policy = Object.freeze({ issuer: accounts.A.authority, clientId: 'fixture-confidential-arqade' });
const profileA = () => ({ sub: accounts.A.subject, qor_id: 'fixture_a' });

function setup() {
  // Models server-private context provenance, not a token verifier. A browser
  // sending an identical-looking object cannot insert it into this WeakMap.
  const contexts = new WeakMap();
  return {
    project: createServerIdentityProjection(policy, handle => contexts.get(handle)),
    context(userinfo = profileA(), overrides = {}) {
      const handle = Object.freeze({});
      contexts.set(handle, {
        source: '/oauth/userinfo', issuer: policy.issuer, issuerVerified: true,
        clientId: policy.clientId, confidentialClientAuthenticated: true,
        userinfo, ...overrides,
      });
      return handle;
    },
    revoke(handle) { contexts.delete(handle); },
  };
}

test('trusted server userinfo projects a UUID owner key and display-only qor_id', () => {
  const { project, context } = setup();
  assert.deepEqual(project(context()), {
    authority: policy.issuer, subject: accounts.A.subject,
    ownerKey: accountNamespace(accounts.A), qorId: 'fixture_a',
  });
});

test('display changes and unrelated id fields never change ownership', () => {
  const { project, context } = setup();
  const first = project(context());
  const renamed = project(context({ ...profileA(), qor_id: 'fixture_renamed', id: accounts.B.subject }));
  assert.equal(renamed.ownerKey, first.ownerKey);
  assert.equal(renamed.qorId, 'fixture_renamed');
  const other = project(context({ sub: accounts.B.subject, qor_id: renamed.qorId }));
  assert.notEqual(other.ownerKey, first.ownerKey);
});

test('UUID case normalization cannot split one account into two owners', () => {
  const { project, context } = setup();
  assert.equal(project(context({ ...profileA(), sub: accounts.A.subject.toUpperCase() })).ownerKey,
    accountNamespace(accounts.A));
});

test('missing, inherited, nil and malformed subjects fail closed without handle or id fallback', () => {
  const { project, context } = setup();
  for (const sub of [undefined, null, '', 1, 'fixture_a', ` ${accounts.A.subject}`,
    `${accounts.A.subject} `, `${accounts.A.subject}\n`, `${accounts.A.subject}\r\n`,
    '00000000-0000-0000-0000-000000000000', 'not-a-uuid']) {
    assert.equal(project(context({ sub, id: accounts.A.subject, qor_id: 'fixture_a' })), null);
  }
  assert.equal(project(context(Object.create({ sub: accounts.A.subject }))), null);
  assert.equal(project(context(null)), null);
  assert.equal(project(context([])), null);
});

test('api/auth/me is not a substitute for oauth/userinfo, even if augmented with sub', () => {
  const { project, context } = setup();
  assert.equal(project(context({ id: accounts.A.subject, qor_id: 'fixture_a' },
    { source: '/api/auth/me' })), null);
  assert.equal(project(context(profileA(), { source: '/api/auth/me' })), null);
  assert.equal(project(context({ id: accounts.A.subject, qor_id: 'fixture_a' })), null);
});

test('issuer must be verified in trusted server context and exactly match policy', () => {
  const { project, context } = setup();
  for (const overrides of [{ issuer: undefined }, { issuer: 'other-synthetic-issuer' },
    { issuerVerified: undefined }, { issuerVerified: false }, { issuerVerified: 'true' }]) {
    assert.equal(project(context({ ...profileA(), iss: policy.issuer }, overrides)), null);
  }
});

test('expected client_id and confidential client authentication cannot come from payload claims', () => {
  const { project, context } = setup();
  for (const overrides of [{ clientId: undefined }, { clientId: 'other-fixture-client' },
    { confidentialClientAuthenticated: undefined }, { confidentialClientAuthenticated: false },
    { confidentialClientAuthenticated: 'true' }]) {
    assert.equal(project(context({ ...profileA(), client_id: policy.clientId,
      confidentialClientAuthenticated: true }, overrides)), null);
  }
});

test('missing or forged context and JSON copies of a handle are not trusted evidence', () => {
  const { project, context } = setup();
  for (const forged of [undefined, null, {}, JSON.parse(JSON.stringify(context())),
    { source: '/oauth/userinfo', issuer: policy.issuer, issuerVerified: true,
      clientId: policy.clientId, confidentialClientAuthenticated: true, userinfo: profileA() }]) {
    assert.equal(project(forged), null);
  }
});

test('context lookup failure produces no projected identity', () => {
  const project = createServerIdentityProjection(policy, () => { throw new Error('synthetic lookup failure'); });
  assert.equal(project({}), null);
});

test('missing server policy or resolver cannot create a projection', () => {
  for (const invalid of [undefined, {}, { ...policy, issuer: '' }, { ...policy, clientId: '' },
    { ...policy, issuer: ` ${policy.issuer}` }]) {
    assert.throws(() => createServerIdentityProjection(invalid, () => undefined), TypeError);
  }
  assert.throws(() => createServerIdentityProjection(policy), TypeError);
});

test('projection whitelists identity/display data and never reads credential fields', () => {
  const { project, context } = setup();
  const userinfo = profileA();
  for (const name of ['client_secret', 'access_token', 'refresh_token']) {
    Object.defineProperty(userinfo, name, { enumerable: true, get() { throw new Error('must not read this field'); } });
  }
  assert.deepEqual(Object.keys(project(context(userinfo))).sort(), ['authority', 'ownerKey', 'qorId', 'subject']);
});

test('projected A/B accounts preserve library selection and reject late A data', () => {
  const { project, context } = setup();
  const library = createLibraryFixture(() => 1000);
  library.selectSession({ ...project(context()), expiresAt: 2000 });
  const oldA = library.beginRequest();
  library.selectSession({ ...project(context({ sub: accounts.B.subject, qor_id: 'fixture_a' })), expiresAt: 2000 });
  const requestB = library.beginRequest();
  assert.equal(library.applyResponse(requestB, responseFor(requestB)), true);
  assert.equal(library.snapshot().entries[0].saveSlot, 'synthetic-B');
  assert.equal(library.applyResponse(oldA, responseFor(oldA)), false);
});

test('rejected/revoked context resets to local; session expiry still rejects pending data', () => {
  const { project, context, revoke } = setup();
  let now = 1000;
  const library = createLibraryFixture(() => now);
  const select = handle => {
    const identity = project(handle);
    library.selectSession(identity ? { ...identity, expiresAt: 2000 } : null);
  };
  const handle = context();
  select(handle);
  const oldA = library.beginRequest();
  revoke(handle);
  select(handle);
  assert.equal(library.snapshot().namespace, localNamespace);
  assert.equal(library.applyResponse(oldA, responseFor(oldA)), false);
  select(context());
  select(context(profileA(), { issuerVerified: false }));
  assert.equal(library.snapshot().namespace, localNamespace);
  select(context());
  const next = library.beginRequest();
  now = 2000;
  assert.equal(library.applyResponse(next, responseFor(next)), false);
  assert.equal(library.snapshot().namespace, localNamespace);
});
