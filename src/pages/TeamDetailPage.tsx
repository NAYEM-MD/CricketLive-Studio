import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { PlayerModal } from '../components/teams/PlayerModal';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { useAuth } from '../hooks/useAuth';
import { Team, Player, PlayerInput, PlayerRole } from '../types/teams';
import {
  subscribeToPlayers,
  createPlayer,
  updatePlayer,
  deletePlayer,
} from '../services/teamService';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';
import {
  ArrowLeft,
  UserPlus,
  Users,
  Edit2,
  Trash2,
  AlertTriangle,
  Loader2,
  Search,
} from 'lucide-react';

export const TeamDetailPage: React.FC = () => {
  const { teamId } = useParams<{ teamId: string }>();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [team, setTeam] = useState<Team | null>(null);
  const [teamLoading, setTeamLoading] = useState(true);
  const [teamNotFound, setTeamNotFound] = useState(false);

  const [players, setPlayers] = useState<Player[]>([]);
  const [playersLoading, setPlayersLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Filter & Search states
  const [roleFilter, setRoleFilter] = useState<'All' | PlayerRole>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete modal states
  const [deletingPlayer, setDeletingPlayer] = useState<Player | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Clear notification timer
  useEffect(() => {
    if (notification) {
      const t = setTimeout(() => setNotification(null), 4000);
      return () => clearTimeout(t);
    }
  }, [notification]);

  // Listen to parent Team document
  useEffect(() => {
    if (!currentUser?.uid || !teamId) {
      setTeamLoading(false);
      return;
    }

    setTeamLoading(true);
    const teamRef = doc(db, 'users', currentUser.uid, 'teams', teamId);
    const unsubTeam = onSnapshot(
      teamRef,
      (snap) => {
        if (!snap.exists()) {
          setTeamNotFound(true);
          setTeam(null);
        } else {
          const d = snap.data();
          setTeam({
            id: snap.id,
            name: d.name,
            shortName: d.shortName,
            logoUrl: d.logoUrl,
            primaryColor: d.primaryColor || '#16C7B7',
            createdAt: d.createdAt,
            updatedAt: d.updatedAt,
          });
          setTeamNotFound(false);
        }
        setTeamLoading(false);
      },
      (err) => {
        console.error('Error fetching team:', err);
        setError('Failed to fetch team details.');
        setTeamLoading(false);
      }
    );

    return () => unsubTeam();
  }, [currentUser?.uid, teamId]);

  // Listen to Players subcollection
  useEffect(() => {
    if (!currentUser?.uid || !teamId) {
      setPlayersLoading(false);
      return;
    }

    setPlayersLoading(true);
    const unsubPlayers = subscribeToPlayers(
      currentUser.uid,
      teamId,
      (fetchedPlayers) => {
        setPlayers(fetchedPlayers);
        setPlayersLoading(false);
      },
      (err) => {
        setError('Failed to sync players: ' + err.message);
        setPlayersLoading(false);
      }
    );

    return () => unsubPlayers();
  }, [currentUser?.uid, teamId]);

  // Role Breakdown counts
  const roleCounts = useMemo(() => {
    const counts = {
      Batsman: 0,
      Bowler: 0,
      'All-rounder': 0,
      Wicketkeeper: 0,
    };
    players.forEach((p) => {
      if (counts[p.role] !== undefined) {
        counts[p.role]++;
      }
    });
    return counts;
  }, [players]);

  // Filtered Players
  const filteredPlayers = useMemo(() => {
    return players.filter((p) => {
      const matchesRole = roleFilter === 'All' || p.role === roleFilter;
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !query ||
        p.name.toLowerCase().includes(query) ||
        (p.jerseyNumber !== null && String(p.jerseyNumber).includes(query));
      return matchesRole && matchesSearch;
    });
  }, [players, roleFilter, searchQuery]);

  const handleOpenAddPlayer = () => {
    setEditingPlayer(null);
    setIsModalOpen(true);
  };

  const handleOpenEditPlayer = (p: Player) => {
    setEditingPlayer(p);
    setIsModalOpen(true);
  };

  const handleSubmitPlayer = async (input: PlayerInput) => {
    if (!currentUser?.uid || !teamId) return;
    setIsSubmitting(true);
    try {
      if (editingPlayer) {
        await updatePlayer(currentUser.uid, teamId, editingPlayer.id, input);
        setNotification({
          type: 'success',
          message: `Player "${input.name}" updated successfully.`,
        });
      } else {
        await createPlayer(currentUser.uid, teamId, input);
        setNotification({
          type: 'success',
          message: `Player "${input.name}" added to the squad.`,
        });
      }
      setIsModalOpen(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save player.';
      throw new Error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!currentUser?.uid || !teamId || !deletingPlayer) return;
    setIsDeleting(true);
    try {
      await deletePlayer(currentUser.uid, teamId, deletingPlayer.id);
      setNotification({
        type: 'success',
        message: `Player "${deletingPlayer.name}" removed from the squad.`,
      });
      setDeletingPlayer(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to remove player.';
      setNotification({
        type: 'error',
        message: msg,
      });
    } finally {
      setIsDeleting(false);
    }
  };

  if (teamLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-[#94A3B8]">
        <Loader2 className="w-8 h-8 text-[#16C7B7] animate-spin mb-3" />
        <p className="text-sm">Loading team roster...</p>
      </div>
    );
  }

  if (teamNotFound || !team) {
    return (
      <div className="p-12 text-center rounded-2xl bg-[#151F30] border border-[#24344D] space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 mx-auto">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <h3 className="text-lg font-bold text-[#F8FAFC]">Team Not Found</h3>
        <p className="text-xs text-[#94A3B8] max-w-sm mx-auto">
          The requested team could not be found or has been deleted.
        </p>
        <Button
          variant="secondary"
          size="sm"
          icon={<ArrowLeft className="w-4 h-4" />}
          onClick={() => navigate('/teams')}
        >
          Back to Teams
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Navigation Breadcrumb / Back */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/teams')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1B273D] border border-[#24344D] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Teams List</span>
        </button>
      </div>

      {/* Team Profile Banner */}
      <div className="p-6 rounded-2xl bg-[#151F30] border border-[#24344D] flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          {team.logoUrl ? (
            <img
              src={team.logoUrl}
              alt={team.name}
              className="w-16 h-16 rounded-2xl object-contain bg-[#0B1220] border border-[#24344D] p-1.5 shrink-0"
            />
          ) : (
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-[#F8FAFC] font-extrabold text-2xl shadow-inner shrink-0"
              style={{ backgroundColor: team.primaryColor || '#16C7B7' }}
            >
              {team.shortName}
            </div>
          )}

          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-extrabold text-[#F8FAFC] tracking-tight">{team.name}</h1>
              <span className="px-2.5 py-0.5 rounded-md text-xs font-mono font-bold bg-[#1B273D] border border-[#24344D] text-[#16C7B7]">
                {team.shortName}
              </span>
            </div>
            <p className="text-xs text-[#94A3B8] mt-1 flex items-center gap-2">
              <span>{players.length} Registered Players</span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <span
                  className="w-2 h-2 rounded-full inline-block"
                  style={{ backgroundColor: team.primaryColor || '#16C7B7' }}
                />
                Primary Accent
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="primary"
            size="sm"
            icon={<UserPlus className="w-4 h-4" />}
            onClick={handleOpenAddPlayer}
          >
            Add Player
          </Button>
        </div>
      </div>

      {/* Notifications */}
      {notification && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center justify-between ${
            notification.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-red-500/10 border-red-500/30 text-red-400'
          }`}
        >
          <span>{notification.message}</span>
          <button
            onClick={() => setNotification(null)}
            className="text-xs opacity-70 hover:opacity-100 ml-4 underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Error Banner */}
      {error && (
        <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Squad Stats Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-[#151F30] border border-[#24344D]">
          <span className="text-[11px] font-semibold text-[#94A3B8] uppercase tracking-wider block">
            Batsmen
          </span>
          <span className="text-xl font-extrabold text-[#F8FAFC] mt-0.5 block">
            {roleCounts.Batsman}
          </span>
        </div>
        <div className="p-3.5 rounded-xl bg-[#151F30] border border-[#24344D]">
          <span className="text-[11px] font-semibold text-[#94A3B8] uppercase tracking-wider block">
            Bowlers
          </span>
          <span className="text-xl font-extrabold text-[#F8FAFC] mt-0.5 block">
            {roleCounts.Bowler}
          </span>
        </div>
        <div className="p-3.5 rounded-xl bg-[#151F30] border border-[#24344D]">
          <span className="text-[11px] font-semibold text-[#94A3B8] uppercase tracking-wider block">
            All-rounders
          </span>
          <span className="text-xl font-extrabold text-[#F8FAFC] mt-0.5 block">
            {roleCounts['All-rounder']}
          </span>
        </div>
        <div className="p-3.5 rounded-xl bg-[#151F30] border border-[#24344D]">
          <span className="text-[11px] font-semibold text-[#94A3B8] uppercase tracking-wider block">
            Wicketkeepers
          </span>
          <span className="text-xl font-extrabold text-[#F8FAFC] mt-0.5 block">
            {roleCounts.Wicketkeeper}
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
        {/* Role Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {(['All', 'Batsman', 'Bowler', 'All-rounder', 'Wicketkeeper'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                roleFilter === r
                  ? 'bg-[#16C7B7] text-[#0B1220] font-bold shadow-sm'
                  : 'bg-[#151F30] border border-[#24344D] text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1B273D]'
              }`}
            >
              {r} {r === 'All' ? `(${players.length})` : `(${roleCounts[r as PlayerRole] || 0})`}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64 shrink-0">
          <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search player or jersey..."
            className="w-full bg-[#151F30] border border-[#24344D] focus:border-[#16C7B7] rounded-xl pl-9 pr-3 py-1.5 text-xs text-[#F8FAFC] placeholder-[#94A3B8]/50 outline-none transition-colors"
          />
        </div>
      </div>

      {/* Players List */}
      {playersLoading ? (
        <div className="flex flex-col items-center justify-center py-16 text-[#94A3B8]">
          <Loader2 className="w-7 h-7 text-[#16C7B7] animate-spin mb-2" />
          <p className="text-xs">Loading players...</p>
        </div>
      ) : players.length === 0 ? (
        /* Empty State */
        <div className="p-12 text-center rounded-2xl bg-[#151F30] border border-dashed border-[#24344D] space-y-3">
          <div className="w-12 h-12 rounded-xl bg-[#16C7B7]/10 border border-[#16C7B7]/20 flex items-center justify-center text-[#16C7B7] mx-auto">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-[#F8FAFC]">No players registered yet</h3>
          <p className="text-xs text-[#94A3B8] max-w-sm mx-auto">
            Register squad members with their jersey number, roles, and playing styles to build this team.
          </p>
          <Button
            variant="primary"
            size="sm"
            icon={<UserPlus className="w-4 h-4" />}
            onClick={handleOpenAddPlayer}
          >
            Add First Player
          </Button>
        </div>
      ) : filteredPlayers.length === 0 ? (
        <div className="p-8 text-center rounded-xl bg-[#151F30] border border-[#24344D] text-[#94A3B8] text-xs">
          No players match the selected filter or search query.
        </div>
      ) : (
        /* Player Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPlayers.map((player) => {
            const roleBadgeColor =
              player.role === 'Batsman'
                ? 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                : player.role === 'Bowler'
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                : player.role === 'All-rounder'
                ? 'bg-purple-500/10 text-purple-400 border-purple-500/30'
                : 'bg-amber-500/10 text-amber-400 border-amber-500/30';

            return (
              <Card
                key={player.id}
                isElevated
                className="hover:border-[#16C7B7]/40 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#0B1220] border border-[#24344D] flex items-center justify-center font-mono font-bold text-sm text-[#16C7B7] shrink-0">
                      {player.jerseyNumber !== null && player.jerseyNumber !== undefined
                        ? `#${player.jerseyNumber}`
                        : '—'}
                    </div>

                    <div className="min-w-0">
                      <h4 className="font-bold text-sm text-[#F8FAFC] truncate" title={player.name}>
                        {player.name}
                      </h4>
                      <span
                        className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border mt-1 ${roleBadgeColor}`}
                      >
                        {player.role}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleOpenEditPlayer(player)}
                      className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#16C7B7] hover:bg-[#1B273D] transition-colors"
                      title="Edit Player"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingPlayer(player)}
                      className="p-1.5 rounded-lg text-[#94A3B8] hover:text-red-400 hover:bg-red-500/10 transition-colors"
                      title="Delete Player"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-3.5 pt-3 border-t border-[#24344D] grid grid-cols-2 gap-2 text-[11px] text-[#94A3B8]">
                  <div>
                    <span className="block text-[10px] uppercase font-semibold text-[#94A3B8]/70">
                      Batting
                    </span>
                    <span className="font-medium text-[#F8FAFC]">{player.battingStyle} Hand</span>
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase font-semibold text-[#94A3B8]/70">
                      Bowling
                    </span>
                    <span className="font-medium text-[#F8FAFC]">
                      {player.bowlingStyle === 'None' ? 'None' : `${player.bowlingStyle}`}
                    </span>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add / Edit Player Modal */}
      <PlayerModal
        isOpen={isModalOpen}
        player={editingPlayer}
        existingPlayers={players}
        isSubmitting={isSubmitting}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmitPlayer}
      />

      {/* Delete Player Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deletingPlayer)}
        title="Remove Player"
        message={`Are you sure you want to remove ${deletingPlayer?.name}${
          deletingPlayer?.jerseyNumber !== null && deletingPlayer?.jerseyNumber !== undefined
            ? ` (#${deletingPlayer.jerseyNumber})`
            : ''
        } from "${team.name}"?`}
        confirmLabel="Remove Player"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingPlayer(null)}
      />
    </div>
  );
};
