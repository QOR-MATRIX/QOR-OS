// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
// Staged clean-room fixture, not production wiring or token verification.
// Only a trusted server adapter may supply readVerifiedContext. Its record must
// describe server-fetched /oauth/userinfo and previously verified session/client
// evidence. Request bodies and userinfo's own iss/client_id are not that evidence.
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const nilUuid = '00000000-0000-0000-0000-000000000000';
const configured = value => typeof value === 'string' && value.length > 0 && value === value.trim();

export function createServerIdentityProjection(policy, readVerifiedContext) {
  const expectedIssuer = policy?.issuer;
  const expectedClientId = policy?.clientId;
  if (!configured(expectedIssuer) || !configured(expectedClientId)
      || typeof readVerifiedContext !== 'function') {
    throw new TypeError('Explicit server policy and trusted context resolver required');
  }

  return function projectIdentity(contextHandle) {
    let context;
    try {
      context = readVerifiedContext(contextHandle);
    } catch {
      return null; // No identity projection when the trusted context is unavailable.
    }
    if (context?.source !== '/oauth/userinfo' || context.issuerVerified !== true
        || context.issuer !== expectedIssuer || context.clientId !== expectedClientId
        || context.confidentialClientAuthenticated !== true) return null;

    const userinfo = context.userinfo;
    if (!userinfo || typeof userinfo !== 'object' || Array.isArray(userinfo)
        || !Object.hasOwn(userinfo, 'sub') || typeof userinfo.sub !== 'string'
        || !uuid.test(userinfo.sub) || userinfo.sub.toLowerCase() === nilUuid) return null;
    const subject = userinfo.sub.toLowerCase();
    return Object.freeze({
      authority: expectedIssuer,
      subject,
      ownerKey: JSON.stringify([expectedIssuer, subject]),
      // Presentation only; never substituted for sub in an ownership key.
      qorId: typeof userinfo.qor_id === 'string' ? userinfo.qor_id : null,
    });
  };
}
