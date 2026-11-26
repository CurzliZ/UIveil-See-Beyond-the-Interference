import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveScanPayload, quickScanUrls } from './siteProfiles.js';

test('resolves known scam-style URL to mock elements', () => {
  const profile = resolveScanPayload('https://secure-verify-now.live/claim');
  assert.equal(profile.name, 'secure-verify-now.live');
  assert.ok(profile.elements.length > 0);
  assert.equal(profile.elements[0].id, 'headline');
});

test('lists a quick demo URL for presentation', () => {
  assert.ok(quickScanUrls.length >= 2);
  assert.ok(quickScanUrls.some((item) => item.value.includes('uiveil-demo.local')));
});
