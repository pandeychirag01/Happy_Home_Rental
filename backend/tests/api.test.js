import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../src/app.js';
import { calculateMatchScore } from '../src/shared/utils/matchmaking.js';
import { normalizePgConnectionString } from '../src/shared/database/db.js';
import { isCloudinaryConfigured } from '../src/features/media/media.service.js';
import { buildStaffPerformanceReport } from '../src/features/deals/deals.service.js';
import { upsertDealSchema } from '../src/features/deals/deals.schema.js';
import { getAuthCookieOptions, requireAdmin } from '../src/shared/middleware/auth.middleware.js';
import { env } from '../src/config/env.js';

let server;
let baseUrl;

test.before(async () => {
  server = http.createServer(app);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}/api`;
});

test.after(async () => {
  if (server) {
    await new Promise(resolve => server.close(resolve));
  }
});

test('GET /api/health returns ok with security headers', async () => {
  const res = await fetch(`${baseUrl}/health`);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  const body = await res.json();
  assert.equal(body.success, true);
  assert.equal(body.status, 'ok');
});

test(
  'production routes serve the frontend application for direct client-side navigation',
  { skip: !env.IS_PROD },
  async () => {
    const appUrl = baseUrl.replace(/\/api$/, '');
    const appRoutes = [
      '/',
      '/dashboard',
      '/properties',
      '/clients',
      '/visits',
      '/deals',
      '/settings',
      '/workflow',
      '/admin/staff',
      '/login'
    ];

    for (const route of appRoutes) {
      const res = await fetch(`${appUrl}${route}`);
      assert.equal(res.status, 200, `${route} should serve the frontend`);
      assert.match(
        res.headers.get('content-type') || '',
        /text\/html/,
        `${route} should return HTML`
      );
      assert.match(await res.text(), /<div id="root"><\/div>/, `${route} should return the app shell`);
    }

    const health = await fetch(`${baseUrl}/health`);
    assert.equal(health.status, 200);
    assert.equal((await health.json()).status, 'ok');

    const unknownApi = await fetch(`${baseUrl}/not-a-real-api-route`);
    assert.equal(unknownApi.status, 404);
    assert.doesNotMatch(await unknownApi.text(), /<div id="root"><\/div>/);
  }
);

test('removed insecure auth endpoints return 404', async () => {
  const regRes = await fetch(`${baseUrl}/auth/register`, { method: 'POST' });
  assert.equal(regRes.status, 404);

  const resetRes = await fetch(`${baseUrl}/auth/reset-password`, { method: 'POST' });
  assert.equal(resetRes.status, 404);
  const resetDataRes = await fetch(`${baseUrl}/reset`, { method: 'POST' });
  assert.equal(resetDataRes.status, 404);
});

test('protected endpoints reject unauthenticated requests with 401', async () => {
  const protectedRoutes = [
    ['GET', '/bootstrap'],
    ['GET', '/properties'],
    ['GET', '/clients'],
    ['GET', '/visits'],
    ['GET', '/deals'],
    ['GET', '/staff-requests'],
    ['GET', '/users'],
    ['DELETE', '/users/usr-staff-1'],
    ['GET', '/backup'],
    ['POST', '/media/upload']
  ];

  for (const [method, path] of protectedRoutes) {
    const res = await fetch(`${baseUrl}${path}`, { method });
    assert.equal(res.status, 401, `${method} ${path} should require authentication`);
  }
});

test('POST /api/auth/login validates email format', async () => {
  const res = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'not-an-email', password: 'secret' })
  });
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.equal(body.success, false);
});

test('normalizePgConnectionString encodes special characters in password', () => {
  const encoded = normalizePgConnectionString('postgresql://user:pass#1+2@localhost:5432/db');
  assert.equal(encoded, 'postgresql://user:pass%231%2B2@localhost:5432/db');
});

test('calculateMatchScore scores matching client and property accurately', () => {
  const result = calculateMatchScore(
    {
      budget_max: 25000,
      preferred_location: ['Arera Colony'],
      bhk_required: '2 BHK',
      category: 'Family',
      furnishing_preference: 'Fully Furnished',
      veg_preference: 'Vegetarian Family Only'
    },
    {
      monthly_rent: 22000,
      location: 'Arera Colony, Bhopal',
      bhk: '2 BHK',
      preferred_tenant: 'Family',
      furnishing: 'Fully Furnished',
      veg_policy: 'Vegetarian Family Only'
    }
  );
  assert.ok(result.score >= 90);
});

test('staff target achievement uses received brokerage credited to the confirming staff member', () => {
  const report = buildStaffPerformanceReport(
    [
      { id: 'staff-1', name: 'Alex', role: 'Property Consultant', target_amount: '20000' },
      { id: 'staff-2', name: 'Bea', role: 'Property Consultant', target_amount: '10000' }
    ],
    [
      {
        visit_by: 'Alex',
        line_up_by: 'Bea',
        deal_confirmed_by: 'Alex',
        brokerage_status: 'Paid',
        brokerage_amount: 11000
      },
      {
        visit_by: 'Alex',
        line_up_by: 'Alex',
        deal_confirmed_by: 'Alex',
        brokerage_status: 'Pending',
        brokerage_amount: 7000
      },
      {
        visit_by: 'Alex',
        line_up_by: 'Bea',
        deal_confirmed_by: 'Bea',
        brokerage_status: 'Received',
        brokerage_amount: 5000
      }
    ]
  );

  assert.equal(report.staff[0].achievedAmount, 11000);
  assert.equal(report.staff[0].attainmentPercent, 55);
  assert.equal(report.staff[1].achievedAmount, 5000);
  assert.equal(report.agency.achievedAmount, 16000);
  assert.equal(report.agency.targetAmount, 30000);
  assert.equal(report.agency.attainmentPercent, 53);
});

test('unconfigured staff targets remain unset instead of generating achievement targets', () => {
  const report = buildStaffPerformanceReport(
    [{ id: 'staff-1', name: 'Alex', role: 'Property Consultant', target_amount: null }],
    []
  );

  assert.equal(report.staff[0].targetAmount, null);
  assert.equal(report.staff[0].attainmentPercent, null);
  assert.equal(report.agency.targetAmount, null);
  assert.equal(report.agency.configuredTargetCount, 0);
});

test('deal confirmation requires an existing selected client id', () => {
  assert.equal(upsertDealSchema.safeParse({ client_name: 'Existing Client' }).success, false);
  assert.equal(upsertDealSchema.safeParse({ client_id: '' }).success, false);
  assert.equal(upsertDealSchema.safeParse({ client_id: 'client-123' }).success, true);
});

test('isCloudinaryConfigured reflects missing credentials cleanly', () => {
  assert.equal(typeof isCloudinaryConfigured(), 'boolean');
});

test('CORS rejects disallowed origins with 403 and allows configured origin with trailing slash normalized', async () => {
  const disallowed = await fetch(`${baseUrl}/health`, {
    headers: { Origin: 'https://evil.example.com' }
  });
  assert.equal(disallowed.status, 403);

  const allowed = await fetch(`${baseUrl}/health`, {
    headers: { Origin: 'http://localhost:3000/' }
  });
  assert.equal(allowed.status, 200);
  assert.equal(allowed.headers.get('access-control-allow-origin'), 'http://localhost:3000/');
});

test('getAuthCookieOptions returns valid httpOnly cookie flags', () => {
  const opts = getAuthCookieOptions();
  assert.equal(opts.httpOnly, true);
  assert.equal(opts.path, '/');
  assert.ok(['lax', 'strict', 'none'].includes(opts.sameSite));
  if (opts.sameSite === 'none') {
    assert.equal(opts.secure, true);
  }
});

test('requireAdmin rejects staff users and allows administrators', async () => {
  const invoke = user =>
    new Promise(resolve => {
      const response = {
        statusCode: 200,
        body: null,
        status(code) {
          this.statusCode = code;
          return this;
        },
        json(body) {
          this.body = body;
          resolve({ statusCode: this.statusCode, body: this.body, passed: false });
        }
      };
      requireAdmin({ user }, response, () => resolve({ statusCode: 200, passed: true }));
    });

  const staffResult = await invoke({ id: 'staff-1', role: 'staff' });
  assert.equal(staffResult.statusCode, 403);
  assert.equal(staffResult.body.success, false);

  const adminResult = await invoke({ id: 'admin-1', role: 'admin' });
  assert.equal(adminResult.passed, true);
});
