import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateTeamInput,
  validatePlayerInput,
} from '../src/utils/teamValidation.ts';

test('validates team input with valid required fields', () => {
  const result = validateTeamInput({
    name: '  Dhaka Dynamites  ',
    shortName: '  dd  ',
    logoUrl: 'https://example.com/logo.png',
  });

  assert.equal(result.isValid, true);
  assert.equal(result.data?.name, 'Dhaka Dynamites');
  assert.equal(result.data?.shortName, 'DD');
  assert.equal(result.data?.primaryColor, '#16C7B7');
});

test('rejects team input when name is missing or empty', () => {
  const result = validateTeamInput({
    name: '   ',
    shortName: 'BAN',
  });

  assert.equal(result.isValid, false);
  assert.match(result.error || '', /Team name is required/);
});

test('rejects team shortName when length is invalid (<2 or >5)', () => {
  const shortResult = validateTeamInput({ name: 'Bangladesh', shortName: 'B' });
  assert.equal(shortResult.isValid, false);
  assert.match(shortResult.error || '', /between 2 and 5 characters/);

  const longResult = validateTeamInput({ name: 'Bangladesh', shortName: 'BANGLA' });
  assert.equal(longResult.isValid, false);
  assert.match(longResult.error || '', /between 2 and 5 characters/);
});

test('rejects invalid team logo URL format', () => {
  const result = validateTeamInput({
    name: 'Barishal Bulls',
    shortName: 'BB',
    logoUrl: 'not-a-valid-url',
  });

  assert.equal(result.isValid, false);
  assert.match(result.error || '', /valid http/);
});

test('validates player input with valid fields', () => {
  const result = validatePlayerInput({
    name: '  Tamim Iqbal  ',
    jerseyNumber: 28,
    role: 'Batsman',
    battingStyle: 'Left',
    bowlingStyle: 'None',
  });

  assert.equal(result.isValid, true);
  assert.equal(result.data?.name, 'Tamim Iqbal');
  assert.equal(result.data?.jerseyNumber, 28);
  assert.equal(result.data?.role, 'Batsman');
  assert.equal(result.data?.battingStyle, 'Left');
  assert.equal(result.data?.bowlingStyle, 'None');
});

test('rejects player input when name is missing', () => {
  const result = validatePlayerInput({
    name: '  ',
    role: 'Bowler',
  });

  assert.equal(result.isValid, false);
  assert.match(result.error || '', /Player full name is required/);
});

test('rejects invalid jersey number (< 0 or > 99 or non-integer)', () => {
  const negative = validatePlayerInput({ name: 'Player', jerseyNumber: -1 });
  assert.equal(negative.isValid, false);

  const overLimit = validatePlayerInput({ name: 'Player', jerseyNumber: 100 });
  assert.equal(overLimit.isValid, false);

  const nonInt = validatePlayerInput({ name: 'Player', jerseyNumber: '75.5' });
  assert.equal(nonInt.isValid, false);
});

test('prevents duplicate jersey numbers in the same team squad', () => {
  const existingPlayers = [
    {
      id: 'p1',
      name: 'Shakib Al Hasan',
      jerseyNumber: 75,
      role: 'All-rounder',
      battingStyle: 'Left',
      bowlingStyle: 'Spin',
    },
    {
      id: 'p2',
      name: 'Mashrafe Mortaza',
      jerseyNumber: 2,
      role: 'Bowler',
      battingStyle: 'Right',
      bowlingStyle: 'Pace',
    },
  ];

  const result = validatePlayerInput(
    {
      name: 'New Player',
      jerseyNumber: 75,
      role: 'Bowler',
    },
    existingPlayers
  );

  assert.equal(result.isValid, false);
  assert.match(result.error || '', /Jersey number #75 is already assigned to Shakib Al Hasan/);
});

test('allows editing current player keeping same jersey number without duplicate conflict', () => {
  const existingPlayers = [
    {
      id: 'p1',
      name: 'Shakib Al Hasan',
      jerseyNumber: 75,
      role: 'All-rounder',
      battingStyle: 'Left',
      bowlingStyle: 'Spin',
    },
  ];

  const result = validatePlayerInput(
    {
      name: 'Shakib Al Hasan',
      jerseyNumber: 75,
      role: 'All-rounder',
    },
    existingPlayers,
    'p1' // currentPlayerId being edited
  );

  assert.equal(result.isValid, true);
});
