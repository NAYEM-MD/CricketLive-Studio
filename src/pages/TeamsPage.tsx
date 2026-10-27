import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/common/Header';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { TeamModal } from '../components/teams/TeamModal';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { useAuth } from '../hooks/useAuth';
import { Team, TeamInput } from '../types/teams';
import {
  subscribeToTeams,
  createTeam,
  updateTeam,
  deleteTeam,
  getTeamPlayerCount,
} from '../services/teamService';
import {
  PlusCircle,
  Shield,
  Users,
  Edit2,
  Trash2,
  AlertTriangle,
  Loader2,
  ArrowRight,
} from 'lucide-react';

export const TeamsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [teams, setTeams] = useState<Team[]>([]);
  const [playerCounts, setPlayerCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete modal states
  const [deletingTeam, setDeletingTeam] = useState<Team | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch squad sizes dynamically to avoid redundant schema counters
  useEffect(() => {
    if (!currentUser?.uid || teams.length === 0) {
      setPlayerCounts({});
      return;
    }
    let isSubscribed = true;
    Promise.all(
      teams.map(async (t) => {
        try {
          const count = await getTeamPlayerCount(currentUser.uid, t.id);
          return { id: t.id, count };
        } catch {
          return { id: t.id, count: 0 };
        }
      })
    ).then((counts) => {
      if (!isSubscribed) return;
      const countMap: Record<string, number> = {};
      counts.forEach((item) => {
        countMap[item.id] = item.count;
      });
      setPlayerCounts(countMap);
    });

    return () => {
      isSubscribed = false;
    };
  }, [currentUser?.uid, teams]);

  // Clear notifications after 4s
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Real-time listener for user teams
  useEffect(() => {
    if (!currentUser?.uid) {
      setTeams([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const unsubscribe = subscribeToTeams(
      currentUser.uid,
      (fetchedTeams) => {
        setTeams(fetchedTeams);
        setLoading(false);
      },
      (err) => {
        setError('Failed to sync teams with Firestore: ' + err.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [currentUser?.uid]);

  const handleOpenCreateModal = () => {
    setEditingTeam(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (team: Team) => {
    setEditingTeam(team);
    setIsModalOpen(true);
  };

  const handleSubmitTeam = async (input: TeamInput) => {
    if (!currentUser?.uid) return;
    setIsSubmitting(true);
    try {
      if (editingTeam) {
        await updateTeam(currentUser.uid, editingTeam.id, input);
        setNotification({ type: 'success', message: `Team "${input.name}" updated successfully.` });
      } else {
        await createTeam(currentUser.uid, input);
        setNotification({ type: 'success', message: `Team "${input.name}" created successfully.` });
      }
      setIsModalOpen(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save team.';
      throw new Error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRequestDelete = async (team: Team) => {
    if (!currentUser?.uid) return;
    try {
      const count = await getTeamPlayerCount(currentUser.uid, team.id);
      if (count > 0) {
        setNotification({
          type: 'error',
          message: `Cannot delete "${team.name}" because it has ${count} registered player(s). Please remove all players from the squad first.`,
        });
        return;
      }
      setDeletingTeam(team);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to inspect squad size.';
      setNotification({ type: 'error', message: msg });
    }
  };

  const handleConfirmDelete = async () => {
    if (!currentUser?.uid || !deletingTeam) return;
    setIsDeleting(true);
    try {
      await deleteTeam(currentUser.uid, deletingTeam.id);
      setNotification({
        type: 'success',
        message: `Team "${deletingTeam.name}" has been deleted.`,
      });
      setDeletingTeam(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete team.';
      setNotification({
        type: 'error',
        message: msg,
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Header
        title="Teams & Squads"
        description="Manage participating clubs, team graphics, and registered players."
        actions={
          <Button
            variant="primary"
            size="sm"
            icon={<PlusCircle className="w-4 h-4" />}
            onClick={handleOpenCreateModal}
          >
            Create Team
          </Button>
        }
      />

      {/* Notifications */}
      {notification && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center justify-between transition-all ${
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

      {/* Overview Status Bar */}
      <div className="p-3.5 rounded-xl bg-[#151F30] border border-[#24344D] text-xs text-[#94A3B8] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-[#16C7B7]" />
          <span>Real-time Cloud Firestore persistence enabled for user-scoped squads.</span>
        </div>
        <span className="text-[10px] uppercase font-bold text-[#16C7B7] bg-[#16C7B7]/10 px-2 py-0.5 rounded">
          {teams.length} {teams.length === 1 ? 'Team' : 'Teams'} Registered
        </span>
      </div>

      {/* Error State */}
      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-[#94A3B8]">
          <Loader2 className="w-8 h-8 text-[#16C7B7] animate-spin mb-3" />
          <p className="text-sm">Loading teams from Firestore...</p>
        </div>
      ) : teams.length === 0 ? (
        /* Empty State */
        <div className="p-12 text-center rounded-2xl bg-[#151F30] border border-dashed border-[#24344D] space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#16C7B7]/10 border border-[#16C7B7]/20 flex items-center justify-center text-[#16C7B7] mx-auto">
            <Shield className="w-7 h-7" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <h3 className="text-base font-bold text-[#F8FAFC]">No teams found</h3>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              Create your first cricket club or participating squad to register players, assign roles, and prepare for match broadcasts.
            </p>
          </div>
          <Button
            variant="primary"
            size="sm"
            icon={<PlusCircle className="w-4 h-4" />}
            onClick={handleOpenCreateModal}
          >
            Create Your First Team
          </Button>
        </div>
      ) : (
        /* Team Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {teams.map((team) => (
            <Card
              key={team.id}
              isElevated
              className="flex flex-col justify-between hover:border-[#16C7B7]/50 transition-colors group"
            >
              <div>
                {/* Team Card Top */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {team.logoUrl ? (
                      <img
                        src={team.logoUrl}
                        alt={team.name}
                        className="w-12 h-12 rounded-xl object-contain bg-[#0B1220] border border-[#24344D] p-1 shrink-0"
                        onError={(e) => {
                          // Fallback to placeholder if image link breaks
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-[#F8FAFC] font-extrabold text-lg shadow-inner shrink-0"
                        style={{ backgroundColor: team.primaryColor || '#16C7B7' }}
                      >
                        {team.shortName}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="font-bold text-base text-[#F8FAFC] truncate" title={team.name}>
                        {team.name}
                      </h3>
                      <p className="text-xs text-[#94A3B8] font-mono">Code: {team.shortName}</p>
                    </div>
                  </div>

                  {/* Actions Menu */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleOpenEditModal(team)}
                      className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#16C7B7] hover:bg-[#1B273D] transition-colors"
                      title="Edit Team"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRequestDelete(team)}
                      className="p-1.5 rounded-lg text-[#94A3B8] hover:text-red-400 hover:bg-red-500/10 transition-colors"
                      title="Delete Team"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Team Info Details */}
                <div className="mt-4 pt-4 border-t border-[#24344D] space-y-2 text-xs text-[#94A3B8]">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-[#16C7B7]" />
                      <span>Squad Roster:</span>
                    </span>
                    <span className="font-semibold text-[#F8FAFC]">
                      {playerCounts[team.id] !== undefined ? playerCounts[team.id] : 0}{' '}
                      {playerCounts[team.id] === 1 ? 'Player' : 'Players'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span>Accent Theme:</span>
                    <span className="flex items-center gap-1.5 font-mono text-[11px] text-[#F8FAFC]">
                      <span
                        className="w-2.5 h-2.5 rounded-full inline-block shrink-0 shadow-sm"
                        style={{ backgroundColor: team.primaryColor || '#16C7B7' }}
                      />
                      {team.primaryColor || '#16C7B7'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Bottom Card Action */}
              <div className="mt-5 pt-3 border-t border-[#24344D]">
                <Button
                  variant="secondary"
                  size="sm"
                  className="w-full text-xs flex items-center justify-center gap-1.5 hover:border-[#16C7B7]/50"
                  onClick={() => navigate(`/teams/${team.id}`)}
                >
                  <span>Manage Squad</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#16C7B7]" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create / Edit Team Modal */}
      <TeamModal
        isOpen={isModalOpen}
        team={editingTeam}
        isSubmitting={isSubmitting}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmitTeam}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deletingTeam)}
        title="Delete Team"
        message={`Are you sure you want to delete "${deletingTeam?.name}" (${deletingTeam?.shortName})? This action cannot be undone.`}
        confirmLabel="Delete Team"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingTeam(null)}
      />
    </div>
  );
};
