import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  query,
  orderBy,
  Unsubscribe,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Match, MatchInput } from '../types/matches';

/**
 * Real-time subscription to user-scoped matches collection: users/{uid}/matches
 */
export function subscribeToMatches(
  uid: string,
  onData: (matches: Match[]) => void,
  onError: (error: Error) => void
): Unsubscribe {
  const matchesRef = collection(db, 'users', uid, 'matches');
  const q = query(matchesRef, orderBy('createdAt', 'desc'));

  return onSnapshot(
    q,
    (snapshot) => {
      const matches: Match[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          title: data.title,
          venue: data.venue,
          date: data.date,
          format: data.format,
          overs: data.overs,
          status: data.status,
          teamA: data.teamA,
          teamB: data.teamB,
          teamAPlayingXI: data.teamAPlayingXI || [],
          teamBPlayingXI: data.teamBPlayingXI || [],
          tossWinnerId: data.tossWinnerId || null,
          tossDecision: data.tossDecision || null,
          battingFirstTeamId: data.battingFirstTeamId || null,
          bowlingFirstTeamId: data.bowlingFirstTeamId || null,
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        };
      });
      onData(matches);
    },
    (err) => {
      console.error('Firestore subscribeToMatches error:', err);
      onError(err);
    }
  );
}

/**
 * Fetches a single match by ID.
 */
export async function getMatch(uid: string, matchId: string): Promise<Match | null> {
  const matchRef = doc(db, 'users', uid, 'matches', matchId);
  const snap = await getDoc(matchRef);
  if (!snap.exists()) return null;

  const data = snap.data();
  return {
    id: snap.id,
    title: data.title,
    venue: data.venue,
    date: data.date,
    format: data.format,
    overs: data.overs,
    status: data.status,
    teamA: data.teamA,
    teamB: data.teamB,
    teamAPlayingXI: data.teamAPlayingXI || [],
    teamBPlayingXI: data.teamBPlayingXI || [],
    tossWinnerId: data.tossWinnerId || null,
    tossDecision: data.tossDecision || null,
    battingFirstTeamId: data.battingFirstTeamId || null,
    bowlingFirstTeamId: data.bowlingFirstTeamId || null,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

/**
 * Creates a new match under users/{uid}/matches.
 * Preserves full historical snapshots of teams and playing XIs.
 */
export async function createMatch(uid: string, input: MatchInput): Promise<string> {
  const matchesRef = collection(db, 'users', uid, 'matches');
  const now = serverTimestamp();

  const docRef = await addDoc(matchesRef, {
    title: input.title,
    venue: input.venue,
    date: input.date,
    format: input.format,
    overs: input.overs,
    status: input.status,
    teamA: input.teamA,
    teamB: input.teamB,
    teamAPlayingXI: input.teamAPlayingXI,
    teamBPlayingXI: input.teamBPlayingXI,
    tossWinnerId: input.tossWinnerId || null,
    tossDecision: input.tossDecision || null,
    battingFirstTeamId: input.battingFirstTeamId || null,
    bowlingFirstTeamId: input.bowlingFirstTeamId || null,
    createdAt: now,
    updatedAt: now,
  });

  return docRef.id;
}

/**
 * Updates an existing match document.
 */
export async function updateMatch(
  uid: string,
  matchId: string,
  input: MatchInput
): Promise<void> {
  const matchRef = doc(db, 'users', uid, 'matches', matchId);
  await updateDoc(matchRef, {
    title: input.title,
    venue: input.venue,
    date: input.date,
    format: input.format,
    overs: input.overs,
    status: input.status,
    teamA: input.teamA,
    teamB: input.teamB,
    teamAPlayingXI: input.teamAPlayingXI,
    teamBPlayingXI: input.teamBPlayingXI,
    tossWinnerId: input.tossWinnerId || null,
    tossDecision: input.tossDecision || null,
    battingFirstTeamId: input.battingFirstTeamId || null,
    bowlingFirstTeamId: input.bowlingFirstTeamId || null,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Deletes a match from users/{uid}/matches.
 */
export async function deleteMatch(uid: string, matchId: string): Promise<void> {
  const matchRef = doc(db, 'users', uid, 'matches', matchId);
  await deleteDoc(matchRef);
}
