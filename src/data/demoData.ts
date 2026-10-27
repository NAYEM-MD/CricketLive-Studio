import { MatchSummary, Team } from '../types';

export const DEMO_TEAMS: Team[] = [
  { id: 'team-1', name: 'Dhaka Gladiators', shortName: 'DHK', primaryColor: '#0ea5e9' },
  { id: 'team-2', name: 'Chittagong Titans', shortName: 'CTG', primaryColor: '#f97316' },
  { id: 'team-3', name: 'Sylhet Strikers', shortName: 'SYL', primaryColor: '#10b981' },
  { id: 'team-4', name: 'Rajshahi Royals', shortName: 'RAJ', primaryColor: '#a855f7' },
];

export const DEMO_MATCHES: MatchSummary[] = [
  {
    id: 'match-101',
    title: 'Super League Final 2026',
    tournament: 'Premier Cricket Championship',
    format: 'T20',
    status: 'live',
    teamA: DEMO_TEAMS[0],
    teamB: DEMO_TEAMS[1],
    teamAScore: { runs: 168, wickets: 4, overs: '18.3' },
    teamBScore: { runs: 172, wickets: 7, overs: '20.0' },
    currentStatusText: 'DHK need 5 runs in 9 balls to win',
    venue: 'National Cricket Stadium, Mirpur',
    date: 'Today, 19:30',
    isStreaming: true,
  },
  {
    id: 'match-102',
    title: 'Semi-Final 2',
    tournament: 'Premier Cricket Championship',
    format: 'T20',
    status: 'completed',
    teamA: DEMO_TEAMS[2],
    teamB: DEMO_TEAMS[3],
    teamAScore: { runs: 185, wickets: 6, overs: '20.0' },
    teamBScore: { runs: 142, wickets: 10, overs: '17.4' },
    currentStatusText: 'Sylhet won by 43 runs',
    venue: 'Zohur Ahmed Chowdhury Stadium',
    date: 'Yesterday',
    isStreaming: false,
  },
  {
    id: 'match-103',
    title: 'Warm-up Series Match 1',
    tournament: 'Club Championship Cup',
    format: 'ODI',
    status: 'upcoming',
    teamA: DEMO_TEAMS[0],
    teamB: DEMO_TEAMS[2],
    currentStatusText: 'Starts tomorrow at 14:00',
    venue: 'Sylhet International Cricket Stadium',
    date: 'Tomorrow, 14:00',
    isStreaming: false,
  },
];

export const DEMO_STATS = {
  activeLiveMatches: 1,
  totalTeams: 4,
  connectedStreamTargets: 0,
  studioFps: '60 FPS (Preview)',
  overlayStatus: 'Ready (Offline in Mod 01)',
};
