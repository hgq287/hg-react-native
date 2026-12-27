import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {after, before, describe, it} from 'node:test';
import {fileURLToPath} from 'node:url';

import {createMockServer} from '../mock-server.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..', '..');

let server;
let baseUrl;

before(async () => {
  server = createMockServer({quiet: true, accessTokenTtlMs: 250});
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}/v1`;
});

after(async () => {
  await new Promise(resolve => server.close(resolve));
});

async function api(route, options = {}) {
  const res = await fetch(`${baseUrl}/${route}`, {
    method: options.method || 'GET',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(options.token ? {Authorization: `Bearer ${options.token}`} : {}),
      ...(options.headers || {}),
    },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = null;
  }
  return {status: res.status, headers: res.headers, json, text};
}

describe('Mock backend API contract', () => {
  it('serves health check', async () => {
    const res = await api('health');
    assert.equal(res.status, 200);
    assert.equal(res.json.status, 'ok');
  });

  it('handles sign-in validation errors, wrong credentials, and locked account', async () => {
    const invalid = await api('accounts/signin', {
      method: 'POST',
      body: {email: 'bad', password: '123'},
    });
    assert.equal(invalid.status, 422);
    assert.ok(invalid.json.errors.email);
    assert.ok(invalid.json.errors.password);

    const wrong = await api('accounts/signin', {
      method: 'POST',
      body: {email: 'demo@example.com', password: 'WrongPassword!'},
    });
    assert.equal(wrong.status, 401);
    assert.equal(wrong.json.code, 'INVALID_CREDENTIALS');

    const locked = await api('accounts/signin', {
      method: 'POST',
      body: {email: 'locked@example.com', password: 'Password123!'},
    });
    assert.equal(locked.status, 403);
    assert.equal(locked.json.code, 'ACCOUNT_LOCKED');
  });

  it('signs in, expires access token, rotates refresh token, and blocks reuse', async () => {
    const signIn = await api('accounts/signin', {
      method: 'POST',
      body: {email: 'demo@example.com', password: 'Password123!'},
    });
    assert.equal(signIn.status, 200);
    assert.ok(signIn.json.idToken);
    assert.ok(signIn.json.refreshToken);

    const meBefore = await api('me', {token: signIn.json.idToken});
    assert.equal(meBefore.status, 200);
    assert.equal(meBefore.json.email, 'demo@example.com');

    // Wait for short test access token TTL to expire
    await new Promise(resolve => setTimeout(resolve, 300));
    const expired = await api('me', {token: signIn.json.idToken});
    assert.equal(expired.status, 401);
    assert.equal(expired.json.code, 'TOKEN_EXPIRED');

    // Rotate refresh token
    const refreshed = await api('accounts/token/refresh', {
      method: 'POST',
      body: {refreshToken: signIn.json.refreshToken},
    });
    assert.equal(refreshed.status, 200);
    assert.notEqual(refreshed.json.refreshToken, signIn.json.refreshToken);

    // Reusing the old refresh token must fail with 401 REFRESH_TOKEN_REUSED
    const reused = await api('accounts/token/refresh', {
      method: 'POST',
      body: {refreshToken: signIn.json.refreshToken},
    });
    assert.equal(reused.status, 401);
    assert.equal(reused.json.code, 'REFRESH_TOKEN_REUSED');
  });

  it('supports profile update, notifications pagination/read, and items CRUD', async () => {
    const signIn = await api('accounts/signin', {
      method: 'POST',
      body: {email: 'demo@example.com', password: 'Password123!'},
    });
    const token = signIn.json.idToken;

    // Update profile
    const updated = await api('profile', {
      method: 'PATCH',
      token,
      body: {displayName: 'Alex Updated', bio: 'Testing live mock.'},
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.json.displayName, 'Alex Updated');

    // Paginated notifications + mark read
    const notifs = await api('notifications?page=1&limit=2', {token});
    assert.equal(notifs.status, 200);
    assert.equal(notifs.json.items.length, 2);
    assert.equal(notifs.json.unreadCount, 2);

    const marked = await api('notifications/notif_1/read', {
      method: 'PATCH',
      token,
    });
    assert.equal(marked.status, 200);
    assert.equal(marked.json.read, true);

    // Items CRUD
    const created = await api('items', {
      method: 'POST',
      token,
      body: {title: 'Contract test item', category: 'QA'},
    });
    assert.equal(created.status, 201);
    const id = created.json.id;

    const patched = await api(`items/${id}`, {
      method: 'PATCH',
      token,
      body: {status: 'done'},
    });
    assert.equal(patched.status, 200);
    assert.equal(patched.json.status, 'done');

    const deleted = await api(`items/${id}`, {method: 'DELETE', token});
    assert.equal(deleted.status, 200);
    assert.equal(deleted.json.deleted, true);

    // Sign out revokes refresh token
    const signOut = await api('accounts/signout', {
      method: 'POST',
      token,
      body: {refreshToken: signIn.json.refreshToken},
    });
    assert.equal(signOut.status, 200);

    const afterSignOut = await api('accounts/token/refresh', {
      method: 'POST',
      body: {refreshToken: signIn.json.refreshToken},
    });
    assert.equal(afterSignOut.status, 401);
  });

  it('supports live signup, forgot password, and empty seeded account', async () => {
    const signUp = await api('accounts/signup', {
      method: 'POST',
      body: {
        displayName: 'Sam Lee',
        email: 'sam@example.com',
        password: 'Password123!',
      },
    });
    assert.equal(signUp.status, 201);

    const duplicate = await api('accounts/signup', {
      method: 'POST',
      body: {
        displayName: 'Sam Lee',
        email: 'sam@example.com',
        password: 'Password123!',
      },
    });
    assert.equal(duplicate.status, 409);

    const forgot = await api('accounts/password/forgot', {
      method: 'POST',
      body: {email: 'sam@example.com'},
    });
    assert.equal(forgot.status, 200);
    assert.equal(forgot.json.sent, true);

    const emptySignIn = await api('accounts/signin', {
      method: 'POST',
      body: {email: 'empty@example.com', password: 'Password123!'},
    });
    const emptyNotifs = await api('notifications', {
      token: emptySignIn.json.idToken,
    });
    assert.equal(emptyNotifs.json.items.length, 0);
  });

  it('supports failure simulation headers (429 Retry-After, 500, delay, invalid JSON)', async () => {
    const rateLimited = await api('health', {
      headers: {'x-mock-status': '429', 'x-mock-retry-after': '3'},
    });
    assert.equal(rateLimited.status, 429);
    assert.equal(rateLimited.headers.get('retry-after'), '3');

    const invalidJson = await api('health', {
      headers: {'x-mock-error': 'invalid_json'},
    });
    assert.equal(invalidJson.status, 200);
    assert.equal(invalidJson.json, null);
    assert.equal(invalidJson.text, '{broken-json');

    const start = Date.now();
    await api('health', {headers: {'x-mock-delay-ms': '60'}});
    assert.ok(Date.now() - start >= 50);
  });

  it('serves remote config, push device registration, and account deletion', async () => {
    const cfgRes = await api('app/config');
    assert.equal(cfgRes.status, 200);
    assert.equal(cfgRes.json.maintenanceMode, false);
    assert.equal(cfgRes.json.minSupportedVersion, '0.0.1');

    const simRes = await api('app/config?maintenance=true&minVersion=9.9.9');
    assert.equal(simRes.status, 200);
    assert.equal(simRes.json.maintenanceMode, true);
    assert.equal(simRes.json.minSupportedVersion, '9.9.9');

    const email = `delete-${Date.now()}@example.com`;
    const signUp = await api('accounts/signup', {
      method: 'POST',
      body: {email, password: 'Password123!', displayName: 'Temp User'},
    });
    assert.equal(signUp.status, 201);
    const authHeader = {Authorization: `Bearer ${signUp.json.idToken}`};

    const reg = await api('devices', {
      method: 'POST',
      headers: authHeader,
      body: {token: 'mock-push-token-ios', platform: 'ios'},
    });
    assert.equal(reg.status, 201);

    const unreg = await api('devices/mock-push-token-ios', {
      method: 'DELETE',
      headers: authHeader,
    });
    assert.equal(unreg.status, 200);
    assert.equal(unreg.json.deleted, true);

    const del = await api('me', {method: 'DELETE', headers: authHeader});
    assert.equal(del.status, 200);
    assert.equal(del.json.deleted, true);

    const afterDel = await api('me', {headers: authHeader});
    assert.equal(afterDel.status, 401);
  });

  it('supports cursor pagination, search filtering, and Idempotency-Key deduplication', async () => {
    const signIn = await api('accounts/signin', {
      method: 'POST',
      body: {email: 'demo@example.com', password: 'Password123!'},
    });
    assert.equal(signIn.status, 200);
    const authHeader = {Authorization: `Bearer ${signIn.json.idToken}`};

    const page1 = await api('items?limit=10', {headers: authHeader});
    assert.equal(page1.status, 200);
    assert.equal(page1.json.items.length, 10);
    assert.equal(page1.json.hasMore, true);
    assert.ok(page1.json.nextCursor);

    const page2 = await api(`items?limit=10&cursor=${page1.json.nextCursor}`, {
      headers: authHeader,
    });
    assert.equal(page2.status, 200);
    assert.equal(page2.json.items.length, 10);
    assert.notEqual(page2.json.items[0].id, page1.json.items[0].id);

    const searchRes = await api('items?q=deep-linking&status=open', {
      headers: authHeader,
    });
    assert.equal(searchRes.status, 200);
    assert.ok(searchRes.json.items.some(i => i.title.includes('deep-linking')));

    const notifPage1 = await api('notifications?limit=5', {
      headers: authHeader,
    });
    assert.equal(notifPage1.status, 200);
    assert.equal(notifPage1.json.items.length, 5);
    assert.equal(notifPage1.json.hasMore, true);
    assert.ok(notifPage1.json.nextCursor);

    const notifPage2 = await api(
      `notifications?limit=5&cursor=${notifPage1.json.nextCursor}`,
      {headers: authHeader},
    );
    assert.equal(notifPage2.status, 200);
    assert.equal(notifPage2.json.items.length, 5);
    assert.notEqual(notifPage2.json.items[0].id, notifPage1.json.items[0].id);

    const idemKey = `idem-${Date.now()}`;
    const firstCreate = await api('items', {
      method: 'POST',
      headers: {...authHeader, 'Idempotency-Key': idemKey},
      body: {title: 'Idempotent task', category: 'Sync'},
    });
    assert.equal(firstCreate.status, 201);

    const retryCreate = await api('items', {
      method: 'POST',
      headers: {...authHeader, 'Idempotency-Key': idemKey},
      body: {title: 'Idempotent task', category: 'Sync'},
    });
    assert.equal(retryCreate.status, 200);
    assert.equal(retryCreate.json.id, firstCreate.json.id);
  });

  it('keeps Postman collection v2.1, environments, and OpenAPI 3.1 valid and aligned', () => {
    const collection = JSON.parse(
      fs.readFileSync(
        path.join(ROOT, 'postman', 'HG-React-Native.postman_collection.json'),
        'utf8',
      ),
    );
    assert.equal(
      collection.info.schema,
      'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
    );
    assert.ok(collection.item.length >= 5);

    for (const envFile of [
      'local.postman_environment.json',
      'mock.postman_environment.json',
      'staging.postman_environment.json',
    ]) {
      const env = JSON.parse(
        fs.readFileSync(
          path.join(ROOT, 'postman', 'environments', envFile),
          'utf8',
        ),
      );
      assert.ok(env.values.some(v => v.key === 'baseUrl'));
    }

    const openapi = fs.readFileSync(
      path.join(ROOT, 'postman', 'openapi.yaml'),
      'utf8',
    );
    for (const expectedPath of [
      '/health:',
      '/accounts/signin:',
      '/accounts/signup:',
      '/accounts/token/refresh:',
      '/accounts/signout:',
      '/accounts/password/forgot:',
      '/me:',
      '/profile:',
      '/notifications:',
      '/items:',
    ]) {
      assert.ok(
        openapi.includes(expectedPath),
        `OpenAPI missing path ${expectedPath}`,
      );
    }
  });
});
