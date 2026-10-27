import { PlayerRole, BattingStyle, BowlingStyle } from './teamValidation';

export type MatchFormat = 'T10' | 'T20' | 'ODI' | 'Custom';
export type MatchStatus = 'draft' | 'ready' | 'cancelled';
export type TossDecision = 'bat' | 'bowl';

export interface TeamSnapshot {
  id: string;
  name: string;
  shortName: string;
  logoUrl?: string | null;
  primaryColor?: string;
}

export interface PlayerSnapshot {
  id: string;
  name: string;
  jerseyNumber?: number | null;
  role: PlayerRole;
  battingStyle: BattingStyle;
  bowlingStyle: BowlingStyle;
}

export interface MatchInput {
  title: string;
  venue: string;
  date: string; // ISO string or readable datetime
  format: MatchFormat;
  overs: number;
  status: MatchStatus;
  teamA: TeamSnapshot;
  teamB: TeamSnapshot;
  teamAPlayingXI: PlayerSnapshot[];
  teamBPlayingXI: PlayerSnapshot[];
  tossWinnerId?: string | null;
  tossDecision?: TossDecision | null;
  battingFirstTeamId?: string | null;
  bowlingFirstTeamId?: string | null;
}

export interface Match extends MatchInput {
  id: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ValidationResult<T> {
  isValid: boolean;
  error?: string;
  data?: T;
}

export const VALID_FORMATS: MatchFormat[] = ['T10', 'T20', 'ODI', 'Custom'];
export const VALID_STATUSES: MatchStatus[] = ['draft', 'ready', 'cancelled'];
export const VALID_TOSS_DECISIONS: TossDecision[] = ['bat', 'bowl'];

export const FORMAT_DEFAULT_OVERS: Record<MatchFormat, number> = {
  T10: 10,
  T20: 20,
  ODI: 50,
  Custom: 20,
};

/**
 * Derives battingFirstTeamId and bowlingFirstTeamId based on tossWinnerId and tossDecision.
 */
export function deriveTossOutcome(
  teamAId: string,
  teamBId: string,
  tossWinnerId: string,
  tossDecision: TossDecision
): { battingFirstTeamId: string; bowlingFirstTeamId: string } {
  if (tossWinnerId !== teamAId && tossWinnerId !== teamBId) {
    throw new Error('Toss winner must be either Team A or Team B.');
  }

  const otherTeamId = tossWinnerId === teamAId ? teamBId : teamAId;

  if (tossDecision === 'bat') {
    return {
      battingFirstTeamId: tossWinnerId,
      bowlingFirstTeamId: otherTeamId,
    };
  } else {
    return {
      battingFirstTeamId: otherTeamId,
      bowlingFirstTeamId: tossWinnerId,
    };
  }
}

/**
 * Validates match creation or update input.
 */
export function validateMatchInput(raw: {
  title?: string;
  venue?: string;
  date?: string;
  format?: string;
  overs?: number | string;
  status?: string;
  teamA?: TeamSnapshot | null;
  teamB?: TeamSnapshot | null;
  teamAPlayingXI?: PlayerSnapshot[];
  teamBPlayingXI?: PlayerSnapshot[];
  tossWinnerId?: string | null;
  tossDecision?: string | null;
}): ValidationResult<MatchInput> {
  const title = (raw.title || '').trim();
  const venue = (raw.venue || '').trim();
  const date = (raw.date || '').trim();

  if (!title) {
    return { isValid: false, error: 'Match title is required (e.g. BPL 2026 Final).' };
  }
  if (title.length > 100) {
    return { isValid: false, error: 'Match title cannot exceed 100 characters.' };
  }

  if (!venue) {
    return { isValid: false, error: 'Match venue / stadium is required.' };
  }
  if (venue.length > 100) {
    return { isValid: false, error: 'Venue cannot exceed 100 characters.' };
  }

  if (!date) {
    return { isValid: false, error: 'Scheduled match date/time is required.' };
  }

  // Format validation
  const format = (raw.format || 'T20') as MatchFormat;
  if (!VALID_FORMATS.includes(format)) {
    return { isValid: false, error: `Invalid match format. Must be one of: ${VALID_FORMATS.join(', ')}` };
  }

  // Overs validation
  const oversNum = Number(raw.overs);
  if (!Number.isInteger(oversNum) || oversNum < 1 || oversNum > 50) {
    return { isValid: false, error: 'Overs must be an integer between 1 and 50.' };
  }

  // Status validation
  const status = (raw.status || 'draft') as MatchStatus;
  if (!VALID_STATUSES.includes(status)) {
    return { isValid: false, error: `Invalid match status. Must be one of: ${VALID_STATUSES.join(', ')}` };
  }

  // Team selection validation
  if (!raw.teamA || !raw.teamA.id || !raw.teamB || !raw.teamB.id) {
    return { isValid: false, error: 'Both Team A and Team B must be selected.' };
  }

  if (raw.teamA.id === raw.teamB.id) {
    return { isValid: false, error: 'Team A and Team B must be different teams.' };
  }

  const teamAPlayingXI = raw.teamAPlayingXI || [];
  const teamBPlayingXI = raw.teamBPlayingXI || [];

  // Playing XI duplicate checks within team
  const checkDuplicates = (players: PlayerSnapshot[], teamName: string): string | null => {
    const seen = new Set<string>();
    for (const p of players) {
      if (!p.id) return `Invalid player in ${teamName} Playing XI: missing ID.`;
      if (seen.has(p.id)) {
        return `Player "${p.name}" cannot be selected more than once in ${teamName} Playing XI.`;
      }
      seen.add(p.id);
    }
    return null;
  };

  const dupA = checkDuplicates(teamAPlayingXI, raw.teamA.name || 'Team A');
  if (dupA) return { isValid: false, error: dupA };

  const dupB = checkDuplicates(teamBPlayingXI, raw.teamB.name || 'Team B');
  if (dupB) return { isValid: false, error: dupB };

  // Toss validation
  let tossWinnerId: string | null = null;
  let tossDecision: TossDecision | null = null;
  let battingFirstTeamId: string | null = null;
  let bowlingFirstTeamId: string | null = null;

  if (raw.tossWinnerId && raw.tossDecision) {
    if (raw.tossWinnerId !== raw.teamA.id && raw.tossWinnerId !== raw.teamB.id) {
      return { isValid: false, error: 'Toss winner must be either Team A or Team B.' };
    }
    const dec = raw.tossDecision as TossDecision;
    if (!VALID_TOSS_DECISIONS.includes(dec)) {
      return { isValid: false, error: 'Toss decision must be either "bat" or "bowl".' };
    }

    tossWinnerId = raw.tossWinnerId;
    tossDecision = dec;

    const outcome = deriveTossOutcome(raw.teamA.id, raw.teamB.id, tossWinnerId, tossDecision);
    battingFirstTeamId = outcome.battingFirstTeamId;
    bowlingFirstTeamId = outcome.bowlingFirstTeamId;
  }

  // Ready status requires complete Playing XIs (11 players each) and Toss
  if (status === 'ready') {
    if (teamAPlayingXI.length !== 11) {
      return {
        isValid: false,
        error: `Cannot mark match as "ready": ${raw.teamA.name} must have exactly 11 players selected (currently ${teamAPlayingXI.length}).`,
      };
    }
    if (teamBPlayingXI.length !== 11) {
      return {
        isValid: false,
        error: `Cannot mark match as "ready": ${raw.teamB.name} must have exactly 11 players selected (currently ${teamBPlayingXI.length}).`,
      };
    }
    if (!tossWinnerId || !tossDecision) {
      return {
        isValid: false,
        error: 'Cannot mark match as "ready": Toss winner and decision (Bat/Bowl) must be recorded before match is ready.',
      };
    }
  }

  return {
    isValid: true,
    data: {
      title,
      venue,
      date,
      format,
      overs: oversNum,
      status,
      teamA: {
        id: raw.teamA.id,
        name: raw.teamA.name.trim(),
        shortName: raw.teamA.shortName.trim().toUpperCase(),
        logoUrl: raw.teamA.logoUrl || null,
        primaryColor: raw.teamA.primaryColor || '#16C7B7',
      },
      teamB: {
        id: raw.teamB.id,
        name: raw.teamB.name.trim(),
        shortName: raw.teamB.shortName.trim().toUpperCase(),
        logoUrl: raw.teamB.logoUrl || null,
        primaryColor: raw.teamB.primaryColor || '#16C7B7',
      },
      teamAPlayingXI,
      teamBPlayingXI,
      tossWinnerId,
      tossDecision,
      battingFirstTeamId,
      bowlingFirstTeamId,
    },
  };
}
