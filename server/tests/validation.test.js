// Unit tests for the shared validation helpers.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  firstError,
  validateClassCode,
  validateDateTime,
  validateEmail,
  validateEnum,
  validateInteger,
  validateName,
  validatePassword,
  validateText,
} from '../middleware/validate.js';

test('validateEmail accepts a normal address and rejects the rest', () => {
  assert.equal(validateEmail('a@b.co'), null);
  assert.ok(validateEmail('nope'));
  assert.ok(validateEmail(''));
  assert.ok(validateEmail(undefined));
});

test('validatePassword enforces a minimum length', () => {
  assert.equal(validatePassword('masar1234'), null);
  assert.ok(validatePassword('short'));
});

test('validateName trims and bounds the name', () => {
  assert.equal(validateName('مدرسة النور'), null);
  assert.ok(validateName('م'));
  assert.ok(validateName('x'.repeat(101)));
});

test('validateText reports the field name', () => {
  assert.equal(validateText('مراجعة الوحدة', { field: 'Title', min: 3, max: 20 }), null);
  assert.match(validateText('ab', { field: 'Title', min: 3, max: 20 }), /Title/);
});

test('validateInteger rejects fractions and out-of-range values', () => {
  assert.equal(validateInteger(10, { field: 'duration', min: 1, max: 240 }), null);
  assert.ok(validateInteger(10.5, { field: 'duration', min: 1, max: 240 }));
  assert.ok(validateInteger(0, { field: 'duration', min: 1, max: 240 }));
});

test('validateEnum checks membership', () => {
  assert.equal(validateEnum('pro', { field: 'plan', values: ['basic', 'pro'] }), null);
  assert.ok(validateEnum('gold', { field: 'plan', values: ['basic', 'pro'] }));
});

test('validateClassCode accepts 3A style codes', () => {
  assert.equal(validateClassCode('3A'), null);
  assert.ok(validateClassCode('A3'));
  assert.ok(validateClassCode('3a'));
});

test('validateDateTime rejects junk', () => {
  assert.equal(validateDateTime('2026-12-04T10:00:00.000Z', { field: 'scheduledAt' }), null);
  assert.ok(validateDateTime('tomorrow', { field: 'scheduledAt' }));
});

test('firstError keeps one message per field and returns null when clean', () => {
  assert.equal(firstError({ a: null, b: null }), null);
  assert.deepEqual(firstError({ a: 'bad', b: null, c: 'worse' }), { a: 'bad', c: 'worse' });
});
