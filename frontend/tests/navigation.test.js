import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getCanonicalPath,
  getTabFromPath,
  isSettingsPath,
  TAB_ROUTES
} from '../src/navigation.js';

test('direct application paths resolve to their existing tabs', () => {
  for (const [tab, route] of Object.entries(TAB_ROUTES)) {
    assert.equal(getTabFromPath(route), tab);
  }
});

test('dashboard and homepage paths canonicalize to the properties page', () => {
  assert.equal(getCanonicalPath('/'), '/properties');
  assert.equal(getCanonicalPath('/dashboard'), '/properties');
  assert.equal(getCanonicalPath('/deals'), null);
});

test('settings is recognized as a direct modal route', () => {
  assert.equal(isSettingsPath('/settings'), true);
  assert.equal(isSettingsPath('/properties'), false);
});
