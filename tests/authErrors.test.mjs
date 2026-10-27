import test from 'node:test';
import assert from 'node:assert/strict';
import { formatAuthError } from '../src/utils/authErrors.ts';

test('maps Firebase invalid-credential error to friendly message', () => {
  const err = { code: 'auth/invalid-credential', message: 'Firebase error' };
  assert.equal(formatAuthError(err), 'Invalid email or password. Please verify and try again.');
});

test('maps Firebase user-not-found error to friendly message', () => {
  const err = { code: 'auth/user-not-found', message: 'Firebase error' };
  assert.equal(formatAuthError(err), 'No account found with this email address.');
});

test('maps Firebase email-already-in-use error to friendly message', () => {
  const err = { code: 'auth/email-already-in-use', message: 'Firebase error' };
  assert.equal(formatAuthError(err), 'An account with this email address already exists.');
});

test('maps Firebase weak-password error to friendly message', () => {
  const err = { code: 'auth/weak-password', message: 'Firebase error' };
  assert.equal(formatAuthError(err), 'Password must be at least 6 characters long.');
});

test('falls back gracefully on unknown errors', () => {
  const err = { code: 'auth/unknown-error', message: 'Custom unknown error' };
  assert.equal(formatAuthError(err), 'Custom unknown error');
});

test('handles undefined/null errors safely', () => {
  assert.equal(formatAuthError(null), 'An unexpected error occurred. Please try again.');
  assert.equal(formatAuthError(undefined), 'An unexpected error occurred. Please try again.');
});
