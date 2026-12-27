#!/usr/bin/env node
/**
 * Zero-dependency stateful local mock backend for hg-react-native.
 *
 * Run:
 *   npm run mock
 *
 * Default port: 4106 (override with PORT=4106)
 * Access token TTL: 15 minutes (override with MOCK_ACCESS_TTL_MS=1000 for testing expiry)
 *
 * Seeded accounts:
 *   demo@example.com   / Password123!  (normal account with sample items & notifications)
 *   locked@example.com / Password123!  (returns 403 ACCOUNT_LOCKED)
 *   empty@example.com  / Password123!  (signed-in account with zero items & notifications)
 *
 * Failure simulation headers:
 *   x-mock-status: 429 | 500 | 403 | 404 ...
 *   x-mock-delay-ms: 2000
 *   x-mock-retry-after: 2
 *   x-mock-error: invalid_json
 */
import crypto from 'node:crypto';
import http from 'node:http';
import {fileURLToPath} from 'node:url';

function randomToken(prefix) {
  return `${prefix}_${crypto.randomBytes(16).toString('hex')}`;
}

function createInitialState() {
  const users = new Map();
  const itemsByUid = new Map();
  const notificationsByUid = new Map();

  users.set('demo@example.com', {
    uid: 'usr_demo_1',
    email: 'demo@example.com',
    password: 'Password123!',
    displayName: 'Alex Nguyen',
    bio: 'Mobile engineer building clean React Native apps.',
    avatarUrl: null,
    locked: false,
  });

  users.set('locked@example.com', {
    uid: 'usr_locked_2',
    email: 'locked@example.com',
    password: 'Password123!',
    displayName: 'Locked Account',
    bio: '',
    avatarUrl: null,
    locked: true,
  });

  users.set('empty@example.com', {
    uid: 'usr_empty_3',
    email: 'empty@example.com',
    password: 'Password123!',
    displayName: 'Fresh User',
    bio: 'Just getting started.',
    avatarUrl: null,
    locked: false,
  });

  itemsByUid.set('usr_demo_1', [
    {
      id: 'item_1',
      title: 'Connect staging API environment',
      category: 'Setup',
      status: 'done',
      createdAt: '2026-12-20T09:00:00.000Z',
    },
    {
      id: 'item_2',
      title: 'Review deep-linking routes on iOS and Android',
      category: 'Navigation',
      status: 'open',
      createdAt: '2026-12-21T14:30:00.000Z',
    },
    {
      id: 'item_3',
      title: 'Test rotating refresh token recovery',
      category: 'Security',
      status: 'open',
      createdAt: '2026-12-22T11:15:00.000Z',
    },
    ...Array.from({length: 22}, (_, index) => {
      const n = index + 4;
      const categories = ['Setup', 'Navigation', 'Security', 'UI', 'Release'];
      return {
        id: `item_${n}`,
        title: `Starter checklist task #${n}`,
        category: categories[index % categories.length],
        status: index % 3 === 0 ? 'done' : 'open',
        createdAt: new Date(
          Date.UTC(2026, 11, 20, 8, 0) - n * 3600000,
        ).toISOString(),
      };
    }),
  ]);

  itemsByUid.set('usr_empty_3', []);

  notificationsByUid.set('usr_demo_1', [
    {
      id: 'notif_1',
      title: 'Welcome to the starter',
      body: 'Your local stateful mock backend is running on port 4106.',
      read: false,
      createdAt: '2026-12-22T08:00:00.000Z',
    },
    {
      id: 'notif_2',
      title: 'Token rotation enabled',
      body: 'Try parallel requests after expiry to see single-flight refresh in action.',
      read: false,
      createdAt: '2026-12-22T12:00:00.000Z',
    },
    {
      id: 'notif_3',
      title: 'Release checklist ready',
      body: 'Check README.md for the native iOS and Android setup steps.',
      read: true,
      createdAt: '2026-12-21T17:45:00.000Z',
    },
    ...Array.from({length: 12}, (_, index) => {
      const n = index + 4;
      return {
        id: `notif_${n}`,
        title: `Activity update #${n}`,
        body: `Background sync completed for workspace batch ${n}.`,
        read: true,
        createdAt: new Date(
          Date.UTC(2026, 11, 21, 16, 0) - n * 3600000,
        ).toISOString(),
      };
    }),
  ]);

  notificationsByUid.set('usr_empty_3', []);

  return {
    users,
    itemsByUid,
    notificationsByUid,
    accessTokens: new Map(), // token -> { uid, expiresAt }
    refreshTokens: new Map(), // token -> { uid, used: boolean, revoked: boolean }
    devices: new Map(), // token -> { uid, platform, registeredAt }
    idempotencyKeys: new Map(), // "${uid}:${key}" -> created item
  };
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
    });
    req.on('end', () => {
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, payload, extraHeaders = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers':
      'Content-Type,Authorization,Accept,X-Request-Id,Idempotency-Key,x-mock-status,x-mock-delay-ms,x-mock-error,x-mock-retry-after',
    ...extraHeaders,
  });
  res.end(JSON.stringify(payload));
}

function sendError(
  res,
  status,
  code,
  message,
  requestId,
  errors = undefined,
  extraHeaders = {},
) {
  const body = {code, message, requestId};
  if (errors) {
    body.errors = errors;
  }
  sendJson(res, status, body, extraHeaders);
}

export function createMockServer(options = {}) {
  const namespace = (options.namespace ?? 'v1').replace(/^\/+|\/+$/g, '');
  const accessTokenTtlMs =
    options.accessTokenTtlMs ??
    Number(process.env.MOCK_ACCESS_TTL_MS || 15 * 60 * 1000);
  const quiet = options.quiet ?? false;

  const state = createInitialState();

  function issueTokens(uid) {
    const idToken = randomToken('id');
    const refreshToken = randomToken('ref');
    state.accessTokens.set(idToken, {
      uid,
      expiresAt: Date.now() + accessTokenTtlMs,
    });
    state.refreshTokens.set(refreshToken, {
      uid,
      used: false,
      revoked: false,
    });
    return {idToken, refreshToken};
  }

  function findUserByUid(uid) {
    for (const user of state.users.values()) {
      if (user.uid === uid) {
        return user;
      }
    }
    return null;
  }

  function authenticate(req, res, requestId) {
    const authHeader = req.headers.authorization || '';
    const match = /^Bearer\s+(.+)$/i.exec(authHeader);
    if (!match) {
      sendError(
        res,
        401,
        'UNAUTHORIZED',
        'Missing or invalid Authorization header.',
        requestId,
      );
      return null;
    }
    const token = match[1].trim();
    const record = state.accessTokens.get(token);
    if (!record) {
      sendError(
        res,
        401,
        'TOKEN_INVALID',
        'Access token is invalid.',
        requestId,
      );
      return null;
    }
    if (Date.now() > record.expiresAt) {
      sendError(
        res,
        401,
        'TOKEN_EXPIRED',
        'Access token has expired.',
        requestId,
      );
      return null;
    }
    const user = findUserByUid(record.uid);
    if (!user) {
      sendError(
        res,
        401,
        'USER_NOT_FOUND',
        'User no longer exists.',
        requestId,
      );
      return null;
    }
    return user;
  }

  const server = http.createServer(async (req, res) => {
    const requestId =
      String(req.headers['x-request-id'] || '') || randomToken('srv');

    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
        'Access-Control-Allow-Headers':
          'Content-Type,Authorization,Accept,X-Request-Id,x-mock-status,x-mock-delay-ms,x-mock-error,x-mock-retry-after',
      });
      res.end();
      return;
    }

    const parsedUrl = new URL(req.url || '/', 'http://localhost');
    const pathname = parsedUrl.pathname.replace(/\/+$/, '') || '/';

    if (!quiet) {
      console.log(
        `[mock] ${req.method} ${pathname}${parsedUrl.search} (${requestId})`,
      );
    }

    // Failure simulation headers
    const delayMs = Number(req.headers['x-mock-delay-ms'] || 0);
    if (Number.isFinite(delayMs) && delayMs > 0) {
      await new Promise(resolve => setTimeout(resolve, delayMs));
    }

    if (req.headers['x-mock-error'] === 'invalid_json') {
      res.writeHead(200, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      });
      res.end('{broken-json');
      return;
    }

    const forcedStatus = Number(req.headers['x-mock-status'] || 0);
    if (Number.isFinite(forcedStatus) && forcedStatus >= 400) {
      const extraHeaders = {};
      if (req.headers['x-mock-retry-after']) {
        extraHeaders['Retry-After'] = String(req.headers['x-mock-retry-after']);
      }
      sendError(
        res,
        forcedStatus,
        `SIMULATED_${forcedStatus}`,
        `Simulated HTTP ${forcedStatus} error.`,
        requestId,
        undefined,
        extraHeaders,
      );
      return;
    }

    // Health check (both /health and /<ns>/health)
    if (
      req.method === 'GET' &&
      (pathname === '/health' || pathname === `/${namespace}/health`)
    ) {
      sendJson(res, 200, {
        status: 'ok',
        service: 'hg-react-native-mock',
        namespace,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const prefix = `/${namespace}`;
    if (!pathname.startsWith(`${prefix}/`)) {
      sendError(res, 404, 'NOT_FOUND', 'Route not found.', requestId);
      return;
    }

    const route = pathname.slice(prefix.length + 1);

    let body = {};
    if (
      req.method === 'POST' ||
      req.method === 'PUT' ||
      req.method === 'PATCH'
    ) {
      try {
        body = await readJsonBody(req);
      } catch {
        sendError(
          res,
          400,
          'INVALID_JSON_BODY',
          'Request body must be valid JSON.',
          requestId,
        );
        return;
      }
    }

    // POST accounts/signin
    if (req.method === 'POST' && route === 'accounts/signin') {
      const email = String(body.email || '')
        .trim()
        .toLowerCase();
      const password = String(body.password || '');
      const errors = {};
      if (!email || !email.includes('@')) {
        errors.email = 'Please enter a valid email address.';
      }
      if (!password || password.length < 8) {
        errors.password = 'Password must be at least 8 characters.';
      }
      if (Object.keys(errors).length > 0) {
        sendError(
          res,
          422,
          'VALIDATION_ERROR',
          'Please check the highlighted fields.',
          requestId,
          errors,
        );
        return;
      }

      const user = state.users.get(email);
      if (!user || user.password !== password) {
        sendError(
          res,
          401,
          'INVALID_CREDENTIALS',
          'Wrong email or password.',
          requestId,
        );
        return;
      }

      if (user.locked) {
        sendError(
          res,
          403,
          'ACCOUNT_LOCKED',
          'This account is locked. Contact support.',
          requestId,
        );
        return;
      }

      const tokens = issueTokens(user.uid);
      sendJson(res, 200, {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        idToken: tokens.idToken,
        refreshToken: tokens.refreshToken,
      });
      return;
    }

    // POST accounts/signup
    if (req.method === 'POST' && route === 'accounts/signup') {
      const email = String(body.email || '')
        .trim()
        .toLowerCase();
      const password = String(body.password || '');
      const displayName = String(body.displayName || '').trim() || 'New User';
      const errors = {};
      if (!email || !email.includes('@')) {
        errors.email = 'Please enter a valid email address.';
      }
      if (!password || password.length < 8) {
        errors.password = 'Password must be at least 8 characters.';
      }
      if (Object.keys(errors).length > 0) {
        sendError(
          res,
          422,
          'VALIDATION_ERROR',
          'Please check the highlighted fields.',
          requestId,
          errors,
        );
        return;
      }

      if (state.users.has(email)) {
        sendError(
          res,
          409,
          'EMAIL_TAKEN',
          'An account with this email already exists.',
          requestId,
          {email: 'This email is already registered.'},
        );
        return;
      }

      const uid = randomToken('usr');
      const newUser = {
        uid,
        email,
        password,
        displayName,
        bio: '',
        avatarUrl: null,
        locked: false,
      };
      state.users.set(email, newUser);
      state.itemsByUid.set(uid, []);
      state.notificationsByUid.set(uid, [
        {
          id: randomToken('notif'),
          title: 'Account created',
          body: 'Welcome! Your new account is ready to use.',
          read: false,
          createdAt: new Date().toISOString(),
        },
      ]);

      const tokens = issueTokens(uid);
      sendJson(res, 201, {
        uid,
        email,
        displayName,
        idToken: tokens.idToken,
        refreshToken: tokens.refreshToken,
      });
      return;
    }

    // POST accounts/token/refresh (rotating refresh tokens)
    if (req.method === 'POST' && route === 'accounts/token/refresh') {
      const refreshToken = String(body.refreshToken || '');
      const record = state.refreshTokens.get(refreshToken);

      if (!record || record.revoked) {
        sendError(
          res,
          401,
          'INVALID_REFRESH_TOKEN',
          'Refresh token is invalid or revoked.',
          requestId,
        );
        return;
      }

      if (record.used) {
        // Reuse detected: revoke all refresh tokens for this user.
        for (const entry of state.refreshTokens.values()) {
          if (entry.uid === record.uid) {
            entry.revoked = true;
          }
        }
        sendError(
          res,
          401,
          'REFRESH_TOKEN_REUSED',
          'Refresh token was already used. Please sign in again.',
          requestId,
        );
        return;
      }

      record.used = true;
      const next = issueTokens(record.uid);
      sendJson(res, 200, {
        idToken: next.idToken,
        refreshToken: next.refreshToken,
      });
      return;
    }

    // POST accounts/signout
    if (req.method === 'POST' && route === 'accounts/signout') {
      const refreshToken = String(body.refreshToken || '');
      const record = state.refreshTokens.get(refreshToken);
      if (record) {
        record.revoked = true;
      }
      sendJson(res, 200, {signedOut: true});
      return;
    }

    // POST accounts/password/forgot
    if (req.method === 'POST' && route === 'accounts/password/forgot') {
      const email = String(body.email || '')
        .trim()
        .toLowerCase();
      if (!email || !email.includes('@')) {
        sendError(
          res,
          422,
          'VALIDATION_ERROR',
          'Please enter a valid email address.',
          requestId,
          {email: 'Please enter a valid email address.'},
        );
        return;
      }
      sendJson(res, 200, {
        sent: true,
        message:
          'If an account exists for that email, a reset link has been sent.',
      });
      return;
    }

    // GET app/config (unauthenticated remote config & gate)
    if (req.method === 'GET' && route === 'app/config') {
      const maintenanceParam = parsedUrl.searchParams.get('maintenance');
      const minVersionParam = parsedUrl.searchParams.get('minVersion');
      const maintenanceMode = maintenanceParam === 'true';
      sendJson(res, 200, {
        minSupportedVersion: minVersionParam || '0.0.1',
        latestVersion: '0.0.1',
        maintenanceMode,
        maintenanceMessage: maintenanceMode
          ? 'Scheduled maintenance is in progress.'
          : null,
        storeUrl: {
          ios: 'https://apps.apple.com',
          android: 'https://play.google.com',
        },
        flags: {
          enableCrashReporting: true,
          enableMockBanner: true,
          enableForgotPassword: true,
        },
      });
      return;
    }

    // Protected routes
    const user = authenticate(req, res, requestId);
    if (!user) {
      return;
    }

    // GET me
    if (req.method === 'GET' && route === 'me') {
      sendJson(res, 200, {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        bio: user.bio,
        avatarUrl: user.avatarUrl,
      });
      return;
    }

    // DELETE me (permanent account deletion)
    if (req.method === 'DELETE' && route === 'me') {
      state.users.delete(user.email);
      state.itemsByUid.delete(user.uid);
      state.notificationsByUid.delete(user.uid);
      for (const [token, entry] of state.accessTokens.entries()) {
        if (entry.uid === user.uid) {
          state.accessTokens.delete(token);
        }
      }
      for (const entry of state.refreshTokens.values()) {
        if (entry.uid === user.uid) {
          entry.revoked = true;
        }
      }
      for (const [token, dev] of state.devices.entries()) {
        if (dev.uid === user.uid) {
          state.devices.delete(token);
        }
      }
      sendJson(res, 200, {deleted: true});
      return;
    }

    // POST devices (push notification token registration)
    if (req.method === 'POST' && route === 'devices') {
      const token = String(body.token || '').trim();
      const platform = String(body.platform || 'ios').trim();
      if (!token) {
        sendError(
          res,
          422,
          'VALIDATION_ERROR',
          'Device token is required.',
          requestId,
          {token: 'Device token is required.'},
        );
        return;
      }
      const record = {
        uid: user.uid,
        token,
        platform,
        registeredAt: new Date().toISOString(),
      };
      state.devices.set(token, record);
      sendJson(res, 201, record);
      return;
    }

    // DELETE devices/:token
    const deviceMatch = /^devices\/([^/]+)$/.exec(route);
    if (req.method === 'DELETE' && deviceMatch) {
      const token = decodeURIComponent(deviceMatch[1]);
      state.devices.delete(token);
      sendJson(res, 200, {deleted: true, token});
      return;
    }

    // PATCH profile
    if (req.method === 'PATCH' && route === 'profile') {
      if (typeof body.displayName === 'string' && body.displayName.trim()) {
        user.displayName = body.displayName.trim();
      }
      if (typeof body.bio === 'string') {
        user.bio = body.bio.trim();
      }
      sendJson(res, 200, {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        bio: user.bio,
        avatarUrl: user.avatarUrl,
      });
      return;
    }

    // GET notifications (cursor or page paginated)
    if (req.method === 'GET' && route === 'notifications') {
      const all = state.notificationsByUid.get(user.uid) || [];
      const cursor = parsedUrl.searchParams.get('cursor');
      const page = Math.max(1, Number(parsedUrl.searchParams.get('page') || 1));
      const limit = Math.max(
        1,
        Math.min(50, Number(parsedUrl.searchParams.get('limit') || 20)),
      );
      let start = (page - 1) * limit;
      if (cursor) {
        const cursorIdx = all.findIndex(n => n.id === cursor);
        start = cursorIdx >= 0 ? cursorIdx + 1 : all.length;
      }
      const items = all.slice(start, start + limit);
      const hasMore = start + items.length < all.length;
      const nextCursor =
        hasMore && items.length > 0 ? items[items.length - 1].id : null;
      const unreadCount = all.filter(n => !n.read).length;
      sendJson(res, 200, {
        items,
        page,
        limit,
        total: all.length,
        unreadCount,
        nextCursor,
        hasMore,
      });
      return;
    }

    // PATCH notifications/:id/read
    const notifMatch = /^notifications\/([^/]+)\/read$/.exec(route);
    if (req.method === 'PATCH' && notifMatch) {
      const list = state.notificationsByUid.get(user.uid) || [];
      const target = list.find(n => n.id === notifMatch[1]);
      if (!target) {
        sendError(
          res,
          404,
          'NOTIFICATION_NOT_FOUND',
          'Notification not found.',
          requestId,
        );
        return;
      }
      target.read = true;
      sendJson(res, 200, target);
      return;
    }

    // GET items (cursor pagination, search q, status filter)
    if (req.method === 'GET' && route === 'items') {
      const all = state.itemsByUid.get(user.uid) || [];
      const q = String(parsedUrl.searchParams.get('q') || '')
        .trim()
        .toLowerCase();
      const status = String(parsedUrl.searchParams.get('status') || 'all');
      const filtered = all.filter(item => {
        if (status === 'open' && item.status !== 'open') {
          return false;
        }
        if (status === 'done' && item.status !== 'done') {
          return false;
        }
        if (q) {
          const hay = `${item.title} ${item.category}`.toLowerCase();
          return hay.includes(q);
        }
        return true;
      });

      const cursor = parsedUrl.searchParams.get('cursor');
      const rawLimit = parsedUrl.searchParams.get('limit');
      const limit = rawLimit
        ? Math.max(1, Math.min(100, Number(rawLimit) || 20))
        : null;

      let start = 0;
      if (cursor) {
        const cursorIdx = filtered.findIndex(i => i.id === cursor);
        start = cursorIdx >= 0 ? cursorIdx + 1 : filtered.length;
      }

      const items =
        limit !== null
          ? filtered.slice(start, start + limit)
          : filtered.slice(start);
      const hasMore = limit !== null && start + items.length < filtered.length;
      const nextCursor =
        hasMore && items.length > 0 ? items[items.length - 1].id : null;

      sendJson(res, 200, {
        items,
        nextCursor,
        hasMore,
        total: filtered.length,
      });
      return;
    }

    // POST items (supports Idempotency-Key deduplication)
    if (req.method === 'POST' && route === 'items') {
      const idempotencyKey = String(
        req.headers['idempotency-key'] || '',
      ).trim();
      if (idempotencyKey) {
        const scopedKey = `${user.uid}:${idempotencyKey}`;
        const existing = state.idempotencyKeys.get(scopedKey);
        if (existing) {
          sendJson(res, 200, existing);
          return;
        }
      }

      const title = String(body.title || '').trim();
      if (!title) {
        sendError(
          res,
          422,
          'VALIDATION_ERROR',
          'Item title is required.',
          requestId,
          {title: 'Title is required.'},
        );
        return;
      }
      const list = state.itemsByUid.get(user.uid) || [];
      const created = {
        id: randomToken('item'),
        title,
        category: String(body.category || '').trim() || 'General',
        status: 'open',
        createdAt: new Date().toISOString(),
      };
      list.unshift(created);
      state.itemsByUid.set(user.uid, list);
      if (idempotencyKey) {
        state.idempotencyKeys.set(`${user.uid}:${idempotencyKey}`, created);
      }
      sendJson(res, 201, created);
      return;
    }

    // PATCH / DELETE items/:id
    const itemMatch = /^items\/([^/]+)$/.exec(route);
    if (itemMatch) {
      const list = state.itemsByUid.get(user.uid) || [];
      const idx = list.findIndex(i => i.id === itemMatch[1]);
      if (idx === -1) {
        sendError(res, 404, 'ITEM_NOT_FOUND', 'Item not found.', requestId);
        return;
      }

      if (req.method === 'PATCH') {
        const current = list[idx];
        if (typeof body.title === 'string' && body.title.trim()) {
          current.title = body.title.trim();
        }
        if (typeof body.category === 'string' && body.category.trim()) {
          current.category = body.category.trim();
        }
        if (body.status === 'open' || body.status === 'done') {
          current.status = body.status;
        }
        sendJson(res, 200, current);
        return;
      }

      if (req.method === 'DELETE') {
        const [removed] = list.splice(idx, 1);
        sendJson(res, 200, {deleted: true, id: removed.id});
        return;
      }
    }

    sendError(res, 404, 'NOT_FOUND', 'Route not found.', requestId);
  });

  return server;
}

const isDirectRun =
  process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];

if (isDirectRun) {
  const port = Number(process.env.PORT || 4106);
  const server = createMockServer();
  server.listen(port, () => {
    console.log(
      `[mock] hg-react-native mock backend listening on http://localhost:${port}`,
    );
    console.log('[mock] Demo login: demo@example.com / Password123!');
  });
}
