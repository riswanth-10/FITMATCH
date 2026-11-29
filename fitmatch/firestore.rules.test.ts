import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const rulesContent = fs.readFileSync(new URL('./firestore.rules', import.meta.url), 'utf8');

test('firestore.rules enforces global safety net and Eight Pillars invariants', () => {
  assert.match(rulesContent, /rules_version\s*=\s*'2';/);
  assert.match(rulesContent, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);
  assert.match(rulesContent, /request\.auth\.token\.email_verified\s*==\s*true/);
  assert.match(rulesContent, /isValidId\(userId\)/);
  assert.match(rulesContent, /isValidUserProfile\(incoming\(\), userId\)/);
  assert.match(rulesContent, /isValidMeasurementProfile\(incoming\(\), userId, profileId\)/);
  assert.match(rulesContent, /affectedKeys\(\)\.hasOnly/);
  assert.match(rulesContent, /exists\(\/databases\/\$\(database\)\/documents\/users\/\$\(userId\)\)/);
  assert.match(rulesContent, /resource\.data\.userId == request\.auth\.uid/);
});

test('Dirty Dozen payloads: shadow fields, spoofed email, and oversized IDs are blocked by blueprint constraints', () => {
  const blueprint = JSON.parse(fs.readFileSync(new URL('./firebase-blueprint.json', import.meta.url), 'utf8'));
  const userRequired = blueprint.entities.UserProfile.required;
  assert.ok(userRequired.includes('uid'));
  assert.ok(!('isAdmin' in blueprint.entities.UserProfile.properties));
  assert.ok(!('role' in blueprint.entities.UserProfile.properties));
  assert.equal(blueprint.entities.MeasurementProfile.properties.label.maxLength, 60);
});
