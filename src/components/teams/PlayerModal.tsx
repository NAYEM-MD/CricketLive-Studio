import React, { useState, useEffect } from 'react';
import { X, UserPlus, AlertCircle } from 'lucide-react';
import { Button } from '../common/Button';
import {
  Player,
  PlayerInput,
  PlayerRole,
  BattingStyle,
  BowlingStyle,
} from '../../types/teams';
import {
  validatePlayerInput,
  VALID_ROLES,
  VALID_BATTING_STYLES,
  VALID_BOWLING_STYLES,
} from '../../utils/teamValidation';

interface PlayerModalProps {
  isOpen: boolean;
  player?: Player | null; // null for create mode
  existingPlayers: Player[];
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (input: PlayerInput) => Promise<void>;
}

export const PlayerModal: React.FC<PlayerModalProps> = ({
  isOpen,
  player,
  existingPlayers,
  isSubmitting = false,
  onClose,
  onSubmit,
}) => {
  const [name, setName] = useState('');
  const [jerseyNumber, setJerseyNumber] = useState<string>('');
  const [role, setRole] = useState<PlayerRole>('Batsman');
  const [battingStyle, setBattingStyle] = useState<BattingStyle>('Right');
  const [bowlingStyle, setBowlingStyle] = useState<BowlingStyle>('None');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (player) {
      setName(player.name || '');
      setJerseyNumber(
        player.jerseyNumber !== null && player.jerseyNumber !== undefined
          ? String(player.jerseyNumber)
          : ''
      );
      setRole(player.role || 'Batsman');
      setBattingStyle(player.battingStyle || 'Right');
      setBowlingStyle(player.bowlingStyle || 'None');
    } else {
      setName('');
      setJerseyNumber('');
      setRole('Batsman');
      setBattingStyle('Right');
      setBowlingStyle('None');
    }
    setError(null);
  }, [player, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validation = validatePlayerInput(
      {
        name,
        jerseyNumber: jerseyNumber.trim() === '' ? null : jerseyNumber,
        role,
        battingStyle,
        bowlingStyle,
      },
      existingPlayers,
      player?.id
    );

    if (!validation.isValid || !validation.data) {
      setError(validation.error || 'Please fill out all required fields.');
      return;
    }

    try {
      await onSubmit(validation.data);
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save player. Please try again.';
      setError(msg);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-[#151F30] border border-[#24344D] rounded-2xl shadow-2xl overflow-hidden text-[#F8FAFC]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#24344D] bg-[#1B273D]/60">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#16C7B7]/10 border border-[#16C7B7]/30 text-[#16C7B7]">
              <UserPlus className="w-4 h-4" />
            </div>
            <h2 className="text-lg font-bold text-[#F8FAFC]">
              {player ? 'Edit Player' : 'Register New Player'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1 rounded-lg text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#24344D] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-1.5">
              Player Full Name <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Shakib Al Hasan"
              className="w-full bg-[#0B1220] border border-[#24344D] focus:border-[#16C7B7] rounded-xl px-4 py-2.5 text-sm text-[#F8FAFC] placeholder-[#94A3B8]/40 outline-none transition-colors"
              autoFocus
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-1.5">
                Jersey Number <span className="text-[#94A3B8]/60 font-normal">(0-99)</span>
              </label>
              <input
                type="number"
                min="0"
                max="99"
                value={jerseyNumber}
                onChange={(e) => setJerseyNumber(e.target.value)}
                placeholder="e.g. 75"
                className="w-full bg-[#0B1220] border border-[#24344D] focus:border-[#16C7B7] rounded-xl px-4 py-2.5 text-sm text-[#F8FAFC] placeholder-[#94A3B8]/40 outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-1.5">
                Player Role <span className="text-red-400">*</span>
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as PlayerRole)}
                className="w-full bg-[#0B1220] border border-[#24344D] focus:border-[#16C7B7] rounded-xl px-4 py-2.5 text-sm text-[#F8FAFC] outline-none transition-colors"
              >
                {VALID_ROLES.map((r) => (
                  <option key={r} value={r} className="bg-[#151F30] text-[#F8FAFC]">
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-1.5">
                Batting Style <span className="text-red-400">*</span>
              </label>
              <select
                value={battingStyle}
                onChange={(e) => setBattingStyle(e.target.value as BattingStyle)}
                className="w-full bg-[#0B1220] border border-[#24344D] focus:border-[#16C7B7] rounded-xl px-4 py-2.5 text-sm text-[#F8FAFC] outline-none transition-colors"
              >
                {VALID_BATTING_STYLES.map((bs) => (
                  <option key={bs} value={bs} className="bg-[#151F30] text-[#F8FAFC]">
                    {bs} Handed
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-1.5">
                Bowling Style <span className="text-red-400">*</span>
              </label>
              <select
                value={bowlingStyle}
                onChange={(e) => setBowlingStyle(e.target.value as BowlingStyle)}
                className="w-full bg-[#0B1220] border border-[#24344D] focus:border-[#16C7B7] rounded-xl px-4 py-2.5 text-sm text-[#F8FAFC] outline-none transition-colors"
              >
                {VALID_BOWLING_STYLES.map((bs) => (
                  <option key={bs} value={bs} className="bg-[#151F30] text-[#F8FAFC]">
                    {bs === 'None' ? 'None (Pure Batter/WK)' : `${bs} Bowler`}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#24344D] mt-6">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isSubmitting}
            >
              {player ? 'Update Player' : 'Add Player'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
