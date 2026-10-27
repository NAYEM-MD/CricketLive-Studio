export type PlayerRole = 'Batsman' | 'Bowler' | 'All-rounder' | 'Wicketkeeper';
export type BattingStyle = 'Right' | 'Left';
export type BowlingStyle = 'Pace' | 'Spin' | 'None';

export interface TeamInput {
  name: string;
  shortName: string;
  logoUrl?: string;
  primaryColor?: string;
}

export interface Player {
  id: string;
  name: string;
  jerseyNumber?: number | null;
  role: PlayerRole;
  battingStyle: BattingStyle;
  bowlingStyle: BowlingStyle;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PlayerInput {
  name: string;
  jerseyNumber?: number | null;
  role: PlayerRole;
  battingStyle: BattingStyle;
  bowlingStyle: BowlingStyle;
}

export interface ValidationResult<T> {
  isValid: boolean;
  error?: string;
  data?: T;
}

export const VALID_ROLES: PlayerRole[] = ['Batsman', 'Bowler', 'All-rounder', 'Wicketkeeper'];
export const VALID_BATTING_STYLES: BattingStyle[] = ['Right', 'Left'];
export const VALID_BOWLING_STYLES: BowlingStyle[] = ['Pace', 'Spin', 'None'];

export function validateTeamInput(raw: {
  name?: string;
  shortName?: string;
  logoUrl?: string;
  primaryColor?: string;
}): ValidationResult<TeamInput> {
  const name = (raw.name || '').trim();
  const shortName = (raw.shortName || '').trim().toUpperCase();
  const logoUrl = (raw.logoUrl || '').trim();
  const primaryColor = (raw.primaryColor || '').trim() || '#16C7B7';

  if (!name) {
    return { isValid: false, error: 'Team name is required.' };
  }
  if (name.length > 60) {
    return { isValid: false, error: 'Team name cannot exceed 60 characters.' };
  }

  if (!shortName) {
    return { isValid: false, error: 'Team short code is required (e.g. AUS, IND, BAN).' };
  }
  if (shortName.length < 2 || shortName.length > 5) {
    return { isValid: false, error: 'Team short code must be between 2 and 5 characters.' };
  }

  if (logoUrl) {
    const isUrl = /^https?:\/\/.+/i.test(logoUrl) || /^data:image\/.+/i.test(logoUrl);
    if (!isUrl) {
      return { isValid: false, error: 'Logo URL must be a valid http(s) link.' };
    }
  }

  return {
    isValid: true,
    data: {
      name,
      shortName,
      logoUrl: logoUrl || undefined,
      primaryColor,
    },
  };
}

export function validatePlayerInput(
  raw: {
    name?: string;
    jerseyNumber?: number | string | null;
    role?: string;
    battingStyle?: string;
    bowlingStyle?: string;
  },
  existingPlayers: Player[] = [],
  currentPlayerId?: string
): ValidationResult<PlayerInput> {
  const name = (raw.name || '').trim();

  if (!name) {
    return { isValid: false, error: 'Player full name is required.' };
  }
  if (name.length > 60) {
    return { isValid: false, error: 'Player name cannot exceed 60 characters.' };
  }

  // Jersey Number handling
  let parsedJersey: number | null = null;
  if (
    raw.jerseyNumber !== undefined &&
    raw.jerseyNumber !== null &&
    String(raw.jerseyNumber).trim() !== ''
  ) {
    const num = Number(raw.jerseyNumber);
    if (!Number.isInteger(num) || num < 0 || num > 99) {
      return { isValid: false, error: 'Jersey number must be an integer between 0 and 99.' };
    }
    parsedJersey = num;

    // Check duplicate jersey number in team
    const duplicate = existingPlayers.find(
      (p) => p.jerseyNumber === parsedJersey && p.id !== currentPlayerId
    );
    if (duplicate) {
      return {
        isValid: false,
        error: `Jersey number #${parsedJersey} is already assigned to ${duplicate.name}.`,
      };
    }
  }

  // Role validation
  const role = (raw.role || 'Batsman') as PlayerRole;
  if (!VALID_ROLES.includes(role)) {
    return { isValid: false, error: `Invalid role selected. Allowed: ${VALID_ROLES.join(', ')}` };
  }

  // Batting style validation
  const battingStyle = (raw.battingStyle || 'Right') as BattingStyle;
  if (!VALID_BATTING_STYLES.includes(battingStyle)) {
    return { isValid: false, error: 'Batting style must be Right or Left.' };
  }

  // Bowling style validation
  const bowlingStyle = (raw.bowlingStyle || 'None') as BowlingStyle;
  if (!VALID_BOWLING_STYLES.includes(bowlingStyle)) {
    return { isValid: false, error: 'Bowling style must be Pace, Spin, or None.' };
  }

  return {
    isValid: true,
    data: {
      name,
      jerseyNumber: parsedJersey,
      role,
      battingStyle,
      bowlingStyle,
    },
  };
}
