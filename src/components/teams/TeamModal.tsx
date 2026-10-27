import React, { useState, useEffect } from 'react';
import { X, Shield, AlertCircle } from 'lucide-react';
import { Button } from '../common/Button';
import { Team, TeamInput } from '../../types/teams';
import { validateTeamInput } from '../../utils/teamValidation';

interface TeamModalProps {
  isOpen: boolean;
  team?: Team | null; // null for create mode
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (input: TeamInput) => Promise<void>;
}

const COLOR_PRESETS = [
  '#16C7B7', // Brand Teal
  '#3B82F6', // Blue
  '#EF4444', // Red
  '#F59E0B', // Amber
  '#8B5CF6', // Purple
  '#10B981', // Emerald
  '#EC4899', // Pink
  '#6366F1', // Indigo
];

export const TeamModal: React.FC<TeamModalProps> = ({
  isOpen,
  team,
  isSubmitting = false,
  onClose,
  onSubmit,
}) => {
  const [name, setName] = useState('');
  const [shortName, setShortName] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [primaryColor, setPrimaryColor] = useState('#16C7B7');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (team) {
      setName(team.name || '');
      setShortName(team.shortName || '');
      setLogoUrl(team.logoUrl || '');
      setPrimaryColor(team.primaryColor || '#16C7B7');
    } else {
      setName('');
      setShortName('');
      setLogoUrl('');
      setPrimaryColor('#16C7B7');
    }
    setError(null);
  }, [team, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validation = validateTeamInput({
      name,
      shortName,
      logoUrl,
      primaryColor,
    });

    if (!validation.isValid || !validation.data) {
      setError(validation.error || 'Please fill out all required fields.');
      return;
    }

    try {
      await onSubmit(validation.data);
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save team. Please try again.';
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
              <Shield className="w-4 h-4" />
            </div>
            <h2 className="text-lg font-bold text-[#F8FAFC]">
              {team ? 'Edit Team Details' : 'Create New Team'}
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
              Team Full Name <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Dhaka Dynamites"
              className="w-full bg-[#0B1220] border border-[#24344D] focus:border-[#16C7B7] rounded-xl px-4 py-2.5 text-sm text-[#F8FAFC] placeholder-[#94A3B8]/40 outline-none transition-colors"
              autoFocus
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-1.5">
                Short Name (2-5 Chars) <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={shortName}
                onChange={(e) => setShortName(e.target.value.toUpperCase())}
                placeholder="e.g. DD, CSK, AUS"
                maxLength={5}
                className="w-full bg-[#0B1220] border border-[#24344D] focus:border-[#16C7B7] rounded-xl px-4 py-2.5 text-sm font-mono uppercase text-[#F8FAFC] placeholder-[#94A3B8]/40 outline-none transition-colors"
                required
              />
              <span className="text-[11px] text-[#94A3B8] mt-1 block">Used in scoreboards and badges</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-1.5">
                Primary Color Accent
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="w-10 h-10 rounded-lg cursor-pointer bg-transparent border-0 p-0"
                  title="Choose custom color"
                />
                <input
                  type="text"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="flex-1 bg-[#0B1220] border border-[#24344D] focus:border-[#16C7B7] rounded-xl px-3 py-2 text-xs font-mono text-[#F8FAFC] uppercase outline-none"
                  maxLength={7}
                />
              </div>
            </div>
          </div>

          {/* Color Presets */}
          <div>
            <span className="text-[11px] text-[#94A3B8] mb-1.5 block">Preset Colors:</span>
            <div className="flex items-center gap-2">
              {COLOR_PRESETS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setPrimaryColor(color)}
                  className={`w-6 h-6 rounded-full transition-transform hover:scale-110 ${
                    primaryColor.toLowerCase() === color.toLowerCase()
                      ? 'ring-2 ring-offset-2 ring-offset-[#151F30] ring-[#F8FAFC]'
                      : ''
                  }`}
                  style={{ backgroundColor: color }}
                  title={color}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-1.5">
              Logo URL <span className="text-[#94A3B8]/60 font-normal">(Optional)</span>
            </label>
            <input
              type="url"
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
              placeholder="https://example.com/logo.png"
              className="w-full bg-[#0B1220] border border-[#24344D] focus:border-[#16C7B7] rounded-xl px-4 py-2.5 text-sm text-[#F8FAFC] placeholder-[#94A3B8]/40 outline-none transition-colors"
            />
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
              {team ? 'Update Team' : 'Create Team'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
