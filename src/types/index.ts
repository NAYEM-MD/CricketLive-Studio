export type MatchStatus = 'live' | 'upcoming' | 'completed' | 'paused';

export interface Team {
  id: string;
  name: string;
  shortName: string;
  logoUrl?: string;
  primaryColor?: string;
}

export interface MatchSummary {
  id: string;
  title: string;
  tournament: string;
  format: 'T20' | 'ODI' | 'Test' | 'Custom';
  status: MatchStatus;
  teamA: Team;
  teamB: Team;
  teamAScore?: {
    runs: number;
    wickets: number;
    overs: string;
  };
  teamBScore?: {
    runs: number;
    wickets: number;
    overs: string;
  };
  currentStatusText: string;
  venue: string;
  date: string;
  isStreaming?: boolean;
}

export interface NavigationItem {
  name: string;
  path: string;
  iconName: 'LayoutDashboard' | 'Trophy' | 'Users' | 'Activity' | 'Radio' | 'Settings';
  badge?: string;
}
