import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Header } from '../components/common/Header';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { MatchModal } from '../components/matches/MatchModal';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { useAuth } from '../hooks/useAuth';
import { Match, MatchInput } from '../types/matches';
import { Team } from '../types/teams';
import { getMatch, updateMatch, deleteMatch } from '../services/matchService';
import { subscribeToTeams } from '../../src/services/teamService';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Trophy,
  Edit2,
  Trash2,
  Users,
  AlertTriangle,
  Loader2,
  CheckCircle2,
  Coins,
} from 'lucide-react';

export const MatchDetailPage: React.FC = () => {
  const { matchId } = useParams<{ matchId: string }>();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [match, setMatch] = useState<Match | null>(null);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Modal states
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Clear notifications after 4s
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Load match details
  useEffect(() => {
    if (!currentUser?.uid || !matchId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    getMatch(currentUser.uid, matchId)
      .then((m) => {
        setMatch(m);
        setLoading(false);
      })
      .catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : 'Failed to load match.';
        setError(msg);
        setLoading(false);
      });
  }, [currentUser?.uid, matchId]);

  // Subscribe to user teams for edit modal
  useEffect(() => {
    if (!currentUser?.uid) return;
    const unsub = subscribeToTeams(
      currentUser.uid,
      (t) => setTeams(t),
      () => setTeams([])
    );
    return () => unsub();
  }, [currentUser?.uid]);

  const handleUpdateMatch = async (input: MatchInput) => {
    if (!currentUser?.uid || !matchId) return;
    setIsSubmitting(true);
    try {
      await updateMatch(currentUser.uid, matchId, input);
      setMatch({ ...input, id: matchId, createdAt: match?.createdAt, updatedAt: new Date() });
      setNotification({ type: 'success', message: 'Match setup updated successfully.' });
      setIsEditModalOpen(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update match.';
      throw new Error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteMatch = async () => {
    if (!currentUser?.uid || !matchId) return;
    setIsDeleting(true);
    try {
      await deleteMatch(currentUser.uid, matchId);
      navigate('/matches');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete match.';
      setNotification({ type: 'error', message: msg });
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-[#94A3B8]">
        <Loader2 className="w-8 h-8 text-[#16C7B7] animate-spin mb-3" />
        <p className="text-sm">Loading match details...</p>
      </div>
    );
  }

  if (!match) {
    return (
      <div className="p-12 text-center rounded-2xl bg-[#151F30] border border-[#24344D] space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 mx-auto">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <h3 className="text-lg font-bold text-[#F8FAFC]">Match Not Found</h3>
        <p className="text-xs text-[#94A3B8] max-w-sm mx-auto">
          The requested match could not be found or has been removed.
        </p>
        <Button
          variant="secondary"
          size="sm"
          icon={<ArrowLeft className="w-4 h-4" />}
          onClick={() => navigate('/matches')}
        >
          Back to Matches
        </Button>
      </div>
    );
  }

  const tossWinnerTeam =
    match.tossWinnerId === match.teamA.id
      ? match.teamA
      : match.tossWinnerId === match.teamB.id
      ? match.teamB
      : null;

  return (
    <div className="space-y-6">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('/matches')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1B273D] border border-[#24344D] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All Matches</span>
        </button>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            icon={<Edit2 className="w-3.5 h-3.5" />}
            onClick={() => setIsEditModalOpen(true)}
          >
            Edit Setup
          </Button>
          <Button
            variant="danger"
            size="sm"
            icon={<Trash2 className="w-3.5 h-3.5" />}
            onClick={() => setIsDeleteModalOpen(true)}
          >
            Delete
          </Button>
        </div>
      </div>

      {notification && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center justify-between ${
            notification.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-red-500/10 border-red-500/30 text-red-400'
          }`}
        >
          <span>{notification.message}</span>
          <button onClick={() => setNotification(null)} className="underline opacity-80 hover:opacity-100">
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Match Banner Card */}
      <Card isElevated className="overflow-hidden">
        <div className="p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#24344D] pb-5">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="px-2.5 py-0.5 rounded text-[11px] font-extrabold uppercase tracking-wider bg-[#16C7B7]/15 text-[#16C7B7] border border-[#16C7B7]/30">
                  {match.format} • {match.overs} Overs
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded text-[11px] font-extrabold uppercase tracking-wider ${
                    match.status === 'ready'
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                      : match.status === 'cancelled'
                      ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  }`}
                >
                  Status: {match.status}
                </span>
              </div>
              <h1 className="text-2xl font-extrabold text-[#F8FAFC] tracking-tight mt-2">
                {match.title}
              </h1>
            </div>

            <div className="text-xs text-[#94A3B8] space-y-1.5 sm:text-right">
              <div className="flex items-center sm:justify-end gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#16C7B7]" />
                <span>{match.venue}</span>
              </div>
              <div className="flex items-center sm:justify-end gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#16C7B7]" />
                <span>{new Date(match.date).toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Teams Matchup Header */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Team A */}
            <div className="p-4 rounded-xl bg-[#0B1220] border border-[#24344D] flex items-center gap-4">
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center font-extrabold text-xl text-[#F8FAFC] shadow-inner shrink-0"
                style={{ backgroundColor: match.teamA.primaryColor || '#16C7B7' }}
              >
                {match.teamA.shortName}
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#16C7B7]">
                  Team A (Host)
                </span>
                <h3 className="text-lg font-bold text-[#F8FAFC]">{match.teamA.name}</h3>
                <p className="text-xs text-[#94A3B8]">
                  {match.teamAPlayingXI.length}/11 Players in Playing XI
                </p>
              </div>
            </div>

            {/* Team B */}
            <div className="p-4 rounded-xl bg-[#0B1220] border border-[#24344D] flex items-center gap-4">
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center font-extrabold text-xl text-[#F8FAFC] shadow-inner shrink-0"
                style={{ backgroundColor: match.teamB.primaryColor || '#16C7B7' }}
              >
                {match.teamB.shortName}
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#16C7B7]">
                  Team B (Visitor)
                </span>
                <h3 className="text-lg font-bold text-[#F8FAFC]">{match.teamB.name}</h3>
                <p className="text-xs text-[#94A3B8]">
                  {match.teamBPlayingXI.length}/11 Players in Playing XI
                </p>
              </div>
            </div>
          </div>

          {/* Toss Info Banner */}
          <div className="p-4 rounded-xl bg-[#0B1220] border border-[#24344D] flex items-center gap-3 text-xs">
            <Coins className="w-5 h-5 text-[#16C7B7] shrink-0" />
            <div>
              <span className="font-bold text-[#F8FAFC] block">Toss Decision & Match Order</span>
              {tossWinnerTeam && match.tossDecision ? (
                <span className="text-[#16C7B7]">
                  {tossWinnerTeam.name} won the toss and elected to {match.tossDecision} first.
                  {' '}
                  ({match.battingFirstTeamId === match.teamA.id ? match.teamA.name : match.teamB.name} batting first,{' '}
                  {match.bowlingFirstTeamId === match.teamA.id ? match.teamA.name : match.teamB.name} bowling first).
                </span>
              ) : (
                <span className="text-[#94A3B8]">
                  Toss has not been recorded yet. Click &quot;Edit Setup&quot; to set toss before starting match.
                </span>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Playing XIs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Team A Playing XI */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#F8FAFC] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#16C7B7]" />
              <span>{match.teamA.name} Playing XI ({match.teamAPlayingXI.length}/11)</span>
            </h3>
          </div>

          {match.teamAPlayingXI.length === 0 ? (
            <div className="p-6 text-center rounded-xl bg-[#151F30] border border-[#24344D] text-xs text-[#94A3B8]">
              No players selected in Playing XI. Click &quot;Edit Setup&quot; to choose 11 squad members.
            </div>
          ) : (
            <div className="space-y-2">
              {match.teamAPlayingXI.map((player, idx) => (
                <div
                  key={player.id}
                  className="p-3 rounded-xl bg-[#151F30] border border-[#24344D] flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-md bg-[#0B1220] border border-[#24344D] flex items-center justify-center font-mono font-bold text-[11px] text-[#16C7B7]">
                      {player.jerseyNumber !== null && player.jerseyNumber !== undefined
                        ? player.jerseyNumber
                        : idx + 1}
                    </span>
                    <div>
                      <span className="font-bold text-[#F8FAFC] block">{player.name}</span>
                      <span className="text-[10px] text-[#94A3B8]">
                        {player.battingStyle} Hand • {player.bowlingStyle === 'None' ? 'Pure Batter' : player.bowlingStyle}
                      </span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#1B273D] text-[#16C7B7] border border-[#24344D]">
                    {player.role}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Team B Playing XI */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#F8FAFC] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#16C7B7]" />
              <span>{match.teamB.name} Playing XI ({match.teamBPlayingXI.length}/11)</span>
            </h3>
          </div>

          {match.teamBPlayingXI.length === 0 ? (
            <div className="p-6 text-center rounded-xl bg-[#151F30] border border-[#24344D] text-xs text-[#94A3B8]">
              No players selected in Playing XI. Click &quot;Edit Setup&quot; to choose 11 squad members.
            </div>
          ) : (
            <div className="space-y-2">
              {match.teamBPlayingXI.map((player, idx) => (
                <div
                  key={player.id}
                  className="p-3 rounded-xl bg-[#151F30] border border-[#24344D] flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-md bg-[#0B1220] border border-[#24344D] flex items-center justify-center font-mono font-bold text-[11px] text-[#16C7B7]">
                      {player.jerseyNumber !== null && player.jerseyNumber !== undefined
                        ? player.jerseyNumber
                        : idx + 1}
                    </span>
                    <div>
                      <span className="font-bold text-[#F8FAFC] block">{player.name}</span>
                      <span className="text-[10px] text-[#94A3B8]">
                        {player.battingStyle} Hand • {player.bowlingStyle === 'None' ? 'Pure Batter' : player.bowlingStyle}
                      </span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#1B273D] text-[#16C7B7] border border-[#24344D]">
                    {player.role}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Edit Match Modal */}
      {isEditModalOpen && currentUser && (
        <MatchModal
          isOpen={isEditModalOpen}
          match={match}
          teams={teams}
          userId={currentUser.uid}
          isSubmitting={isSubmitting}
          onClose={() => setIsEditModalOpen(false)}
          onSubmit={handleUpdateMatch}
        />
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        title="Delete Match"
        message={`Are you sure you want to delete match "${match.title}"? This action cannot be undone.`}
        confirmLabel="Delete Match"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleDeleteMatch}
        onCancel={() => setIsDeleteModalOpen(false)}
      />
    </div>
  );
};
