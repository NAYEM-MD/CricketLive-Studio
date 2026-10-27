import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rulesPath = path.resolve(__dirname, '../firestore.rules');
const rulesContent = fs.readFileSync(rulesPath, 'utf8');

// Check emulator host
const emulatorHost = process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080';

let isEmulatorActive = false;
try {
  const [host, port] = emulatorHost.split(':');
  const res = await fetch(`http://${host}:${port}/`, { method: 'GET' }).catch(() => null);
  if (res && (res.status === 200 || res.status === 404)) {
    isEmulatorActive = true;
  }
} catch {
  isEmulatorActive = false;
}

if (!isEmulatorActive) {
  test('Firebase Emulator security rules tests (requires FIRESTORE_EMULATOR_HOST)', (t) => {
    t.skip(
      'Firestore emulator is not active on ' +
        emulatorHost +
        '. Run "firebase emulators:start --only firestore" to execute emulator tests live.'
    );
  });
} else {
  const {
    initializeTestEnvironment,
    assertSucceeds,
    assertFails,
  } = await import('@firebase/rules-unit-testing');

  const testEnv = await initializeTestEnvironment({
    projectId: 'demo-cricketlive-studio',
    firestore: {
      rules: rulesContent,
      host: emulatorHost.split(':')[0],
      port: Number(emulatorHost.split(':')[1]),
    },
  });

  test.after(async () => {
    await testEnv.cleanup();
  });

  test.beforeEach(async () => {
    await testEnv.clearFirestore();
  });

  const USER_A = 'user_alice';
  const USER_B = 'user_bob';

  // --- 1. OWNER TEAM CRUD ---
  test('1. Owner can create a valid team', async () => {
    const aliceDb = testEnv.authenticatedContext(USER_A).firestore();
    const teamRef = aliceDb.collection('users').doc(USER_A).collection('teams').doc('team1');

    await assertSucceeds(
      teamRef.set({
        name: 'Dhaka Dynamites',
        shortName: 'DD',
        primaryColor: '#16C7B7',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );
  });

  test('2. Owner can read and update their own team', async () => {
    const now = new Date();
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await context.firestore().collection('users').doc(USER_A).collection('teams').doc('team1').set({
        name: 'Dhaka Dynamites',
        shortName: 'DD',
        primaryColor: '#16C7B7',
        createdAt: now,
        updatedAt: now,
      });
    });

    const aliceDb = testEnv.authenticatedContext(USER_A).firestore();
    const teamRef = aliceDb.collection('users').doc(USER_A).collection('teams').doc('team1');

    await assertSucceeds(teamRef.get());
    await assertSucceeds(
      teamRef.update({
        name: 'Dhaka Gladiators',
        shortName: 'DG',
        updatedAt: new Date(),
      })
    );
  });

  test('3. Owner can delete their team at rule level', async () => {
    const now = new Date();
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await context.firestore().collection('users').doc(USER_A).collection('teams').doc('team1').set({
        name: 'Dhaka Dynamites',
        shortName: 'DD',
        createdAt: now,
        updatedAt: now,
      });
    });

    const aliceDb = testEnv.authenticatedContext(USER_A).firestore();
    const teamRef = aliceDb.collection('users').doc(USER_A).collection('teams').doc('team1');

    await assertSucceeds(teamRef.delete());
  });

  // --- 2. CROSS-USER DENIAL ---
  test('4. Cross-user read is denied: User B cannot read User A team', async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await context.firestore().collection('users').doc(USER_A).collection('teams').doc('team1').set({
        name: 'Alice Private Team',
        shortName: 'APT',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    });

    const bobDb = testEnv.authenticatedContext(USER_B).firestore();
    const teamRef = bobDb.collection('users').doc(USER_A).collection('teams').doc('team1');

    await assertFails(teamRef.get());
  });

  test('5. Cross-user write is denied: User B cannot write to User A teams', async () => {
    const bobDb = testEnv.authenticatedContext(USER_B).firestore();
    const teamRef = bobDb.collection('users').doc(USER_A).collection('teams').doc('team1');

    await assertFails(
      teamRef.set({
        name: 'Unauthorized Team',
        shortName: 'UT',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );
  });

  test('6. Cross-user delete is denied: User B cannot delete User A team', async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await context.firestore().collection('users').doc(USER_A).collection('teams').doc('team1').set({
        name: 'Alice Team',
        shortName: 'AT',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    });

    const bobDb = testEnv.authenticatedContext(USER_B).firestore();
    const teamRef = bobDb.collection('users').doc(USER_A).collection('teams').doc('team1');

    await assertFails(teamRef.delete());
  });

  test('7. Unauthenticated user cannot read or write teams', async () => {
    const unauthedDb = testEnv.unauthenticatedContext().firestore();
    const teamRef = unauthedDb.collection('users').doc(USER_A).collection('teams').doc('team1');

    await assertFails(teamRef.get());
    await assertFails(
      teamRef.set({
        name: 'Unauthed Team',
        shortName: 'UT',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );
  });

  // --- 3. INVALID FIELDS & SCHEMA VALIDATION ---
  test('8. Team creation fails if unexpected fields are present (hasOnly)', async () => {
    const aliceDb = testEnv.authenticatedContext(USER_A).firestore();
    const teamRef = aliceDb.collection('users').doc(USER_A).collection('teams').doc('team1');

    await assertFails(
      teamRef.set({
        name: 'Dhaka Dynamites',
        shortName: 'DD',
        createdAt: new Date(),
        updatedAt: new Date(),
        hackedField: 'exploit',
      })
    );
  });

  test('9. Team creation fails if shortName length is invalid (< 2 or > 5)', async () => {
    const aliceDb = testEnv.authenticatedContext(USER_A).firestore();
    const teamRef = aliceDb.collection('users').doc(USER_A).collection('teams').doc('team1');

    await assertFails(
      teamRef.set({
        name: 'Dhaka Dynamites',
        shortName: 'D',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );
  });

  test('10. Team update fails if attempting to mutate immutable createdAt', async () => {
    const originalTime = new Date('2025-01-01T00:00:00Z');
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await context.firestore().collection('users').doc(USER_A).collection('teams').doc('team1').set({
        name: 'Dhaka Dynamites',
        shortName: 'DD',
        createdAt: originalTime,
        updatedAt: originalTime,
      });
    });

    const aliceDb = testEnv.authenticatedContext(USER_A).firestore();
    const teamRef = aliceDb.collection('users').doc(USER_A).collection('teams').doc('team1');

    await assertFails(
      teamRef.update({
        createdAt: new Date(), // Attempted mutation
        updatedAt: new Date(),
      })
    );
  });

  test('11. Direct write to /users/{uid} document is denied (unused document)', async () => {
    const aliceDb = testEnv.authenticatedContext(USER_A).firestore();
    const userDocRef = aliceDb.collection('users').doc(USER_A);

    await assertFails(
      userDocRef.set({
        displayName: 'Alice',
      })
    );
  });

  // --- 4. PLAYER CRUD & VALIDATION ---
  test('12. Owner can create and delete players under their team', async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await context.firestore().collection('users').doc(USER_A).collection('teams').doc('team1').set({
        name: 'Dhaka Dynamites',
        shortName: 'DD',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    });

    const aliceDb = testEnv.authenticatedContext(USER_A).firestore();
    const playerRef = aliceDb
      .collection('users')
      .doc(USER_A)
      .collection('teams')
      .doc('team1')
      .collection('players')
      .doc('p1');

    await assertSucceeds(
      playerRef.set({
        name: 'Shakib Al Hasan',
        role: 'All-rounder',
        jerseyNumber: 75,
        battingStyle: 'Left',
        bowlingStyle: 'Spin',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );

    await assertSucceeds(playerRef.delete());
  });

  test('13. Player creation fails if invalid role or styles are provided', async () => {
    const aliceDb = testEnv.authenticatedContext(USER_A).firestore();
    const playerRef = aliceDb
      .collection('users')
      .doc(USER_A)
      .collection('teams')
      .doc('team1')
      .collection('players')
      .doc('p1');

    await assertFails(
      playerRef.set({
        name: 'Player',
        role: 'Striker', // Invalid role
        battingStyle: 'Right',
        bowlingStyle: 'Pace',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );
  });

  test('14. Player creation fails if jersey number is out of bounds (< 0 or > 99)', async () => {
    const aliceDb = testEnv.authenticatedContext(USER_A).firestore();
    const playerRef = aliceDb
      .collection('users')
      .doc(USER_A)
      .collection('teams')
      .doc('team1')
      .collection('players')
      .doc('p1');

    await assertFails(
      playerRef.set({
        name: 'Player',
        role: 'Batsman',
        jerseyNumber: 105, // > 99
        battingStyle: 'Right',
        bowlingStyle: 'None',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );
  });
}
