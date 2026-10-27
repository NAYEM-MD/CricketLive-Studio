import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  getDocs,
  serverTimestamp,
  query,
  orderBy,
  Unsubscribe,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Team, TeamInput, Player, PlayerInput } from '../types/teams';

/**
 * ARCHITECTURAL BOUNDARY & CONCURRENCY NOTES:
 *
 * 1. DELETION GUARD (APPLICATION LAYER ONLY):
 * Firestore Security Rules do not query subcollections. Therefore, preventing the deletion
 * of a Team that contains Player documents is strictly enforced at the client application layer
 * (teamService.ts and UI confirmation flows) by inspecting the `players` subcollection before
 * invoking deleteDoc(). This client-side check is NOT a database-level security boundary.
 *
 * 2. JERSEY NUMBER UNIQUENESS (CONCURRENCY LIMITATION):
 * Duplicate jersey numbers within a squad are validated best-effort in the UI against currently
 * loaded squad players. In multi-tab or concurrent write scenarios, Firestore client SDK
 * cannot guarantee database-level uniqueness across subcollection documents without dedicated
 * reservation/lock documents or backend Cloud Functions.
 */

/**
 * Real-time listener for the user's teams.
 * Subscribes to `users/{uid}/teams`.
 */
export function subscribeToTeams(
  uid: string,
  onData: (teams: Team[]) => void,
  onError: (error: Error) => void
): Unsubscribe {
  const teamsRef = collection(db, 'users', uid, 'teams');
  const q = query(teamsRef, orderBy('name', 'asc'));

  return onSnapshot(
    q,
    (snapshot) => {
      const teams: Team[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          name: data.name,
          shortName: data.shortName,
          logoUrl: data.logoUrl,
          primaryColor: data.primaryColor || '#16C7B7',
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        };
      });
      onData(teams);
    },
    (err) => {
      console.error('Firestore subscribeToTeams error:', err);
      onError(err);
    }
  );
}

/**
 * Real-time listener for players in a specific team.
 * Subscribes to `users/{uid}/teams/{teamId}/players`.
 */
export function subscribeToPlayers(
  uid: string,
  teamId: string,
  onData: (players: Player[]) => void,
  onError: (error: Error) => void
): Unsubscribe {
  const playersRef = collection(db, 'users', uid, 'teams', teamId, 'players');
  const q = query(playersRef, orderBy('name', 'asc'));

  return onSnapshot(
    q,
    (snapshot) => {
      const players: Player[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          name: data.name,
          jerseyNumber: data.jerseyNumber !== undefined ? data.jerseyNumber : null,
          role: data.role,
          battingStyle: data.battingStyle,
          bowlingStyle: data.bowlingStyle,
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        };
      });
      onData(players);
    },
    (err) => {
      console.error('Firestore subscribeToPlayers error:', err);
      onError(err);
    }
  );
}

/**
 * Helper to fetch current player count of a squad.
 */
export async function getTeamPlayerCount(uid: string, teamId: string): Promise<number> {
  const playersRef = collection(db, 'users', uid, 'teams', teamId, 'players');
  const snap = await getDocs(playersRef);
  return snap.size;
}

/**
 * Creates a new team under `users/{uid}/teams`.
 * Does not store redundant playerCount field.
 */
export async function createTeam(uid: string, input: TeamInput): Promise<string> {
  const teamsRef = collection(db, 'users', uid, 'teams');
  const now = serverTimestamp();
  const docRef = await addDoc(teamsRef, {
    name: input.name,
    shortName: input.shortName,
    logoUrl: input.logoUrl || null,
    primaryColor: input.primaryColor || '#16C7B7',
    createdAt: now,
    updatedAt: now,
  });
  return docRef.id;
}

/**
 * Updates an existing team document.
 */
export async function updateTeam(
  uid: string,
  teamId: string,
  input: TeamInput
): Promise<void> {
  const teamRef = doc(db, 'users', uid, 'teams', teamId);
  await updateDoc(teamRef, {
    name: input.name,
    shortName: input.shortName,
    logoUrl: input.logoUrl || null,
    primaryColor: input.primaryColor || '#16C7B7',
    updatedAt: serverTimestamp(),
  });
}

/**
 * Client-side guard for deleting a team.
 * Queries the players subcollection and prevents deletion if players exist.
 * NOTE: This is an application-level guard, not a database security rule constraint.
 */
export async function deleteTeam(uid: string, teamId: string): Promise<void> {
  const playersRef = collection(db, 'users', uid, 'teams', teamId, 'players');
  const playersSnap = await getDocs(playersRef);

  if (!playersSnap.empty) {
    throw new Error(
      `Cannot delete team with ${playersSnap.size} registered player(s). Please remove all players from this squad first.`
    );
  }

  const teamRef = doc(db, 'users', uid, 'teams', teamId);
  await deleteDoc(teamRef);
}

/**
 * Adds a player under `users/{uid}/teams/{teamId}/players`.
 */
export async function createPlayer(
  uid: string,
  teamId: string,
  input: PlayerInput
): Promise<string> {
  const playersRef = collection(db, 'users', uid, 'teams', teamId, 'players');
  const now = serverTimestamp();
  const docRef = await addDoc(playersRef, {
    name: input.name,
    jerseyNumber: input.jerseyNumber !== undefined ? input.jerseyNumber : null,
    role: input.role,
    battingStyle: input.battingStyle,
    bowlingStyle: input.bowlingStyle,
    createdAt: now,
    updatedAt: now,
  });
  return docRef.id;
}

/**
 * Updates an existing player in a squad.
 */
export async function updatePlayer(
  uid: string,
  teamId: string,
  playerId: string,
  input: PlayerInput
): Promise<void> {
  const playerRef = doc(db, 'users', uid, 'teams', teamId, 'players', playerId);
  await updateDoc(playerRef, {
    name: input.name,
    jerseyNumber: input.jerseyNumber !== undefined ? input.jerseyNumber : null,
    role: input.role,
    battingStyle: input.battingStyle,
    bowlingStyle: input.bowlingStyle,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Deletes a player from a squad.
 */
export async function deletePlayer(
  uid: string,
  teamId: string,
  playerId: string
): Promise<void> {
  const playerRef = doc(db, 'users', uid, 'teams', teamId, 'players', playerId);
  await deleteDoc(playerRef);
}
