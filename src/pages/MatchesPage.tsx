import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/common/Header';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { MatchModal } from '../components/matches/MatchModal';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { useAuth } from '../hooks/useAuth';
import { Match, MatchInput, MatchStatus } from '../types/matches';
import { Team } from '../types/teams';
import {
  subscribeToMatches,
  createMatch,
  updateMatch,
  deleteMatch,
} from '../services/matchService';
import { subscribeToTeams } from '../services/teamService';
import {
  PlusCircle,
  Calendar,
  MapPin,
  Trophy,
  ArrowRight,
  Edit2,
  Trash2,
  AlertTriangle,
  Loader2,
  Coins,
} from 'lucide-react';

export const MatchesPage: React.FC = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [matches, setMatches] = useState<Match[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [filter, setFilter] = useState<'all' | MatchStatus>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMatch, setEditingMatch] = useState<Match | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete modal state
  const [deletingMatch, setDeletingMatch] = useState<Match | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Clear notifications after 4s
  useEffect(() => {
    if (notification) {
      const t = setTimeout(() => setNotification(null), 4000);
      return () => clearTimeout(t);
    }
  }, [notification]);

  // Subscribe to matches
  useEffect(() => {
    if (!currentUser?.uid) {
      setMatches([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsub = subscribeToMatches(
      currentUser.uid,
      (fetchedMatches) => {
        setMatches(fetchedMatches);
        setLoading(false);
      },
      (err) => {
        setError('Failed to sync matches: ' + err.message);
        setLoading(false);
      }
    );

    return () => unsub();
  }, [currentUser?.uid]);

  // Subscribe to teams
  useEffect(() => {
    if (!currentUser?.uid) return;
    const unsub = subscribeToTeams(
      currentUser.uid,
      (fetchedTeams) => setTeams(fetchedTeams),
      () => setTeams([])
    );
    return () => unsub();
  }, [currentUser?.uid]);

  const handleOpenCreateModal = () => {
    setEditingMatch(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (m: Match) => {
    setEditingMatch(m);
    setIsModalOpen(true);
  };

  const handleSubmitMatch = async (input: MatchInput) => {
    if (!currentUser?.uid) return;
    setIsSubmitting(true);
    try {
      if (editingMatch) {
        await updateMatch(currentUser.uid, editingMatch.id, input);
        setNotification({ type: 'success', message: `Match "${input.title}" updated successfully.` });
      } else {
        await createMatch(currentUser.uid, input);
        setNotification({ type: 'success', message: `Match "${input.title}" created successfully.` });
      }
      setIsModalOpen(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save match.';
      throw new Error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!currentUser?.uid || !deletingMatch) return;
    setIsDeleting(true);
    try {
      await deleteMatch(currentUser.uid, deletingMatch.id);
      setNotification({ type: 'success', message: `Match "${deletingMatch.title}" deleted.` });
      setDeletingMatch(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete match.';
      setNotification({ type: 'error', message: msg });
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredMatches = matches.filter((m) =>
    filter === 'all' ? true : m.status === filter
  );

  return (
    <div className="space-y-6">
      <Header
        title="Matches"
        description="Schedule, configure Playing XIs, record toss and manage cricket fixtures."
        actions={
          <Button
            variant="primary"
            size="sm"
            icon={<PlusCircle className="w-4 h-4" />}
            onClick={handleOpenCreateModal}
          >
            Create Match
          </Button>
        }
      />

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

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#24344D] pb-3">
        {(['all', 'ready', 'draft', 'cancelled'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors duration-150 ${
              filter === tab
                ? 'bg-[#16C7B7] text-[#0B1220]'
                : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#151F30]'
            }`}
          >
            {tab} {tab !== 'all' ? `(${matches.filter((m) => m.status === tab).length})` : `(${matches.length})`}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-[#94A3B8]">
          <Loader2 className="w-8 h-8 text-[#16C7B7] animate-spin mb-3" />
          <p className="text-sm">Loading matches from Firestore...</p>
        </div>
      ) : filteredMatches.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-[#151F30] border border-dashed border-[#24344D] space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#16C7B7]/10 border border-[#16C7B7]/20 flex items-center justify-center text-[#16C7B7] mx-auto">
            <Trophy className="w-7 h-7" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <h3 className="text-base font-bold text-[#F8FAFC]">No matches found</h3>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              Create your first fixture by selecting two competing clubs, designating 11 players per Playing XI, and recording the toss.
            </p>
          </div>
          <Button
            variant="primary"
            size="sm"
            icon={<PlusCircle className="w-4 h-4" />}
            onClick={handleOpenCreateModal}
          >
            Create Your First Match
          </Button>
        </div>
      ) : (
        /* Match Cards List */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredMatches.map((match) => {
            const statusBadgeColor =
              match.status === 'ready'
                ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                : match.status === 'cancelled'
                ? 'bg-red-500/15 text-red-400 border-red-500/30'
                : 'bg-amber-500/15 text-amber-300 border-amber-500/30';

            return (
              <Card key={match.id} isElevated className="flex flex-col justify-between hover:border-[#16C7B7]/40 transition-colors">
                <div className="space-y-4">
                  {/* Top Info */}
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#16C7B7] uppercase tracking-wider">
                      {match.format} • {match.overs} Overs
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider border ${statusBadgeColor}`}>
                        {match.status}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleOpenEditModal(match)}
                        className="p-1 rounded text-[#94A3B8] hover:text-[#16C7B7] transition-colors"
                        title="Edit Match"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingMatch(match)}
                        className="p-1 rounded text-[#94A3B8] hover:text-red-400 transition-colors"
                        title="Delete Match"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className="font-bold text-base text-[#F8FAFC] line-clamp-1" title={match.title}>
                    {match.title}
                  </h3>

                  {/* Competing Teams Visual Display */}
                  <div className="p-3.5 rounded-xl bg-[#0B1220] border border-[#24344D] flex items-center justify-between gap-3">
                    {/* Team A */}
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center font-extrabold text-xs text-[#F8FAFC] shrink-0"
                        style={{ backgroundColor: match.teamA.primaryColor || '#16C7B7' }}
                      >
                        {match.teamA.shortName}
                      </div>
                      <div className="min-w-0">
                        <span className="font-bold text-xs text-[#F8FAFC] truncate block">
                          {match.teamA.name}
                        </span>
                        <span className="text-[10px] text-[#94A3B8]">
                          {match.teamAPlayingXI.length}/11 Players
                        </span>
                      </div>
                    </div>

                    <span className="text-xs font-mono font-extrabold text-[#94A3B8]/60 shrink-0">VS</span>

                    {/* Team B */}
                    <div className="flex items-center gap-2.5 min-w-0 flex-row-reverse text-right">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center font-extrabold text-xs text-[#F8FAFC] shrink-0"
                        style={{ backgroundColor: match.teamB.primaryColor || '#16C7B7' }}
                      >
                        {match.teamB.shortName}
                      </div>
                      <div className="min-w-0">
                        <span className="font-bold text-xs text-[#F8FAFC] truncate block">
                          {match.teamB.name}
                        </span>
                        <span className="text-[10px] text-[#94A3B8]">
                          {match.teamBPlayingXI.length}/11 Players
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Toss Outcome if ready/set */}
                  {match.tossWinnerId && match.tossDecision && (
                    <div className="text-[11px] text-[#16C7B7] flex items-center gap-1.5">
                      <Coins className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">
                        {match.tossWinnerId === match.teamA.id ? match.teamA.name : match.teamB.name} chose to {match.tossDecision}
                      </span>
                    </div>
                  )}

                  {/* Venue & Date */}
                  <div className="text-xs space-y-1 text-[#94A3B8] pt-1">
                    <div className="flex items-center gap-1.5 text-[11px]">
                      <MapPin className="w-3.5 h-3.5 text-[#16C7B7]" />
                      <span className="truncate">{match.venue}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px]">
                      <Calendar className="w-3.5 h-3.5 text-[#16C7B7]" />
                      <span>{new Date(match.date).toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-4 mt-4 border-t border-[#24344D]">
                  <Button
                    variant="secondary"
                    size="sm"
                    className="w-full text-xs flex items-center justify-center gap-1.5"
                    onClick={() => navigate(`/matches/${match.id}`)}
                  >
                    <span>Match Details & Squad</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#16C7B7]" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create / Edit Match Modal */}
      {isModalOpen && currentUser && (
        <MatchModal
          isOpen={isModalOpen}
          match={editingMatch}
          teams={teams}
          userId={currentUser.uid}
          isSubmitting={isSubmitting}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleSubmitMatch}
        />
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deletingMatch)}
        title="Delete Match"
        message={`Are you sure you want to delete fixture "${deletingMatch?.title}"?`}
        confirmLabel="Delete Match"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingMatch(null)}
      />
    </div>
  );
};
