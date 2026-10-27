export type {
  PlayerRole,
  BattingStyle,
  BowlingStyle,
  TeamInput,
  Player,
  PlayerInput,
} from '../utils/teamValidation';

export interface Team {
  id: string;
  name: string;
  shortName: string;
  logoUrl?: string;
  primaryColor?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  playerCount?: number; // UI computed property (not stored in Firestore doc)
}
