import React, { useState, useEffect } from 'react';
import { X, Trophy, AlertCircle, CheckCircle2, ChevronRight, ChevronLeft, Shield, Users } from 'lucide-react';
import { Button } from '../common/Button';
import { Team, Player } from '../../types/teams';
import {
  Match,
  MatchInput,
  MatchFormat,
  MatchStatus,
  TossDecision,
  PlayerSnapshot,
  VALID_FORMATS,
  FORMAT_DEFAULT_OVERS,
} from '../../types/matches';
import { validateMatchInput, deriveTossOutcome } from '../../utils/matchValidation';
import { subscribeToPlayers } from '../../services/teamService';

interface MatchModalProps {
  isOpen: boolean;
  match?: Match | null; // null for create
  teams: Team[];
  userId: string;
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (input: MatchInput) => Promise<void>;
}

export const MatchModal: React.FC<MatchModalProps> = ({
  isOpen,
  match,
  teams,
  userId,
  isSubmitting = false,
  onClose,
  onSubmit,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Step 1: Match Info
  const [title, setTitle] = useState('');
  const [venue, setVenue] = useState('');
  const [date, setDate] = useState('');
  const [format, setFormat] = useState<MatchFormat>('T20');
  const [overs, setOvers] = useState<number>(20);
  const [status, setStatus] = useState<MatchStatus>('draft');

  // Step 2: Team Selection
  const [teamAId, setTeamAId] = useState<string>('');
  const [teamBId, setTeamBId] = useState<string>('');

  // Step 3: Squad & Playing XI
  const [teamAPlayers, setTeamAPlayers] = useState<Player[]>([]);
  const [teamBPlayers, setTeamBPlayers] = useState<Player[]>([]);
  const [teamAPlayingXI, setTeamAPlayingXI] = useState<PlayerSnapshot[]>([]);
  const [teamBPlayingXI, setTeamBPlayingXI] = useState<PlayerSnapshot[]>([]);

  // Step 4: Toss
  const [tossWinnerId, setTossWinnerId] = useState<string>('');
  const [tossDecision, setTossDecision] = useState<TossDecision>('bat');

  const [error, setError] = useState<string | null>(null);

  // Initialize or reset form on open/match change
  useEffect(() => {
    if (match) {
      setTitle(match.title);
      setVenue(match.venue);
      setDate(match.date);
      setFormat(match.format);
      setOvers(match.overs);
      setStatus(match.status);
      setTeamAId(match.teamA.id);
      setTeamBId(match.teamB.id);
      setTeamAPlayingXI(match.teamAPlayingXI || []);
      setTeamBPlayingXI(match.teamBPlayingXI || []);
      setTossWinnerId(match.tossWinnerId || '');
      setTossDecision(match.tossDecision || 'bat');
    } else {
      setTitle('');
      setVenue('');
      const defaultDate = new Date();
      defaultDate.setMinutes(defaultDate.getMinutes() - defaultDate.getTimezoneOffset());
      setDate(defaultDate.toISOString().slice(0, 16));
      setFormat('T20');
      setOvers(20);
      setStatus('draft');
      setTeamAId(teams[0]?.id || '');
      setTeamBId(teams[1]?.id || '');
      setTeamAPlayingXI([]);
      setTeamBPlayingXI([]);
      setTossWinnerId('');
      setTossDecision('bat');
    }
    setStep(1);
    setError(null);
  }, [match, isOpen, teams]);

  // Adjust overs when format changes
  const handleFormatChange = (newFormat: MatchFormat) => {
    setFormat(newFormat);
    if (newFormat !== 'Custom') {
      setOvers(FORMAT_DEFAULT_OVERS[newFormat]);
    }
  };

  // Subscribe to Team A players
  useEffect(() => {
    if (!userId || !teamAId) {
      setTeamAPlayers([]);
      return;
    }
    const unsub = subscribeToPlayers(
      userId,
      teamAId,
      (players) => setTeamAPlayers(players),
      () => setTeamAPlayers([])
    );
    return () => unsub();
  }, [userId, teamAId]);

  // Subscribe to Team B players
  useEffect(() => {
    if (!userId || !teamBId) {
      setTeamBPlayers([]);
      return;
    }
    const unsub = subscribeToPlayers(
      userId,
      teamBId,
      (players) => setTeamBPlayers(players),
      () => setTeamBPlayers([])
    );
    return () => unsub();
  }, [userId, teamBId]);

  const selectedTeamA = teams.find((t) => t.id === teamAId) || null;
  const selectedTeamB = teams.find((t) => t.id === teamBId) || null;

  if (!isOpen) return null;

  const togglePlayerXI = (
    player: Player,
    currentXI: PlayerSnapshot[],
    setXI: React.Dispatch<React.SetStateAction<PlayerSnapshot[]>>
  ) => {
    const isSelected = currentXI.some((p) => p.id === player.id);
    if (isSelected) {
      setXI(currentXI.filter((p) => p.id !== player.id));
    } else {
      if (currentXI.length >= 11) {
        setError('Playing XI is full. Exactly 11 players can be selected.');
        return;
      }
      setError(null);
      setXI([
        ...currentXI,
        {
          id: player.id,
          name: player.name,
          jerseyNumber: player.jerseyNumber ?? null,
          role: player.role,
          battingStyle: player.battingStyle,
          bowlingStyle: player.bowlingStyle,
        },
      ]);
    }
  };

  const autoSelectFirst11 = (
    allPlayers: Player[],
    setXI: React.Dispatch<React.SetStateAction<PlayerSnapshot[]>>
  ) => {
    setError(null);
    const first11 = allPlayers.slice(0, 11).map((p) => ({
      id: p.id,
      name: p.name,
      jerseyNumber: p.jerseyNumber ?? null,
      role: p.role,
      battingStyle: p.battingStyle,
      bowlingStyle: p.bowlingStyle,
    }));
    setXI(first11);
  };

  const handleNextStep = () => {
    setError(null);
    if (step === 1) {
      if (!title.trim()) {
        setError('Please provide a match title.');
        return;
      }
      if (!venue.trim()) {
        setError('Please specify the match venue / stadium.');
        return;
      }
      if (!date.trim()) {
        setError('Please select a scheduled date and time.');
        return;
      }
      if (!overs || overs < 1 || overs > 50) {
        setError('Overs must be between 1 and 50.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!teamAId || !teamBId) {
        setError('Please select both Team A and Team B.');
        return;
      }
      if (teamAId === teamBId) {
        setError('Team A and Team B must be different clubs.');
        return;
      }
      setStep(3);
    } else if (step === 3) {
      setStep(4);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedTeamA || !selectedTeamB) {
      setError('Please ensure both teams are selected.');
      return;
    }

    const validation = validateMatchInput({
      title,
      venue,
      date,
      format,
      overs,
      status,
      teamA: {
        id: selectedTeamA.id,
        name: selectedTeamA.name,
        shortName: selectedTeamA.shortName,
        logoUrl: selectedTeamA.logoUrl || null,
        primaryColor: selectedTeamA.primaryColor || '#16C7B7',
      },
      teamB: {
        id: selectedTeamB.id,
        name: selectedTeamB.name,
        shortName: selectedTeamB.shortName,
        logoUrl: selectedTeamB.logoUrl || null,
        primaryColor: selectedTeamB.primaryColor || '#16C7B7',
      },
      teamAPlayingXI,
      teamBPlayingXI,
      tossWinnerId: tossWinnerId || null,
      tossDecision: tossWinnerId ? tossDecision : null,
    });

    if (!validation.isValid || !validation.data) {
      setError(validation.error || 'Please complete all required match details.');
      return;
    }

    try {
      await onSubmit(validation.data);
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save match.';
      setError(msg);
    }
  };

  // Toss outcome description preview
  let tossPreview = '';
  if (tossWinnerId && selectedTeamA && selectedTeamB) {
    try {
      const outcome = deriveTossOutcome(selectedTeamA.id, selectedTeamB.id, tossWinnerId, tossDecision);
      const winnerName = tossWinnerId === selectedTeamA.id ? selectedTeamA.name : selectedTeamB.name;
      const battingFirstName =
        outcome.battingFirstTeamId === selectedTeamA.id ? selectedTeamA.name : selectedTeamB.name;
      const bowlingFirstName =
        outcome.bowlingFirstTeamId === selectedTeamA.id ? selectedTeamA.name : selectedTeamB.name;
      tossPreview = `${winnerName} won the toss and elected to ${tossDecision} first. (${battingFirstName} batting, ${bowlingFirstName} bowling)`;
    } catch {
      tossPreview = '';
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-[#151F30] border border-[#24344D] rounded-2xl shadow-2xl flex flex-col max-h-[90vh] text-[#F8FAFC]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#24344D] bg-[#1B273D]/60 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#16C7B7]/10 border border-[#16C7B7]/30 text-[#16C7B7]">
              <Trophy className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#F8FAFC]">
                {match ? 'Edit Match Setup' : 'Create New Cricket Match'}
              </h2>
              <p className="text-xs text-[#94A3B8]">
                Step {step} of 4: {step === 1 ? 'Match Format' : step === 2 ? 'Team Selection' : step === 3 ? 'Playing XI' : 'Toss & Status'}
              </p>
            </div>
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

        {/* Stepper Progress Bar */}
        <div className="grid grid-cols-4 border-b border-[#24344D] text-center text-[11px] font-bold shrink-0">
          {(['1. Details', '2. Teams', '3. Playing XI', '4. Toss & Ready'] as const).map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep((idx + 1) as 1 | 2 | 3 | 4)}
              className={`py-2.5 transition-colors border-r last:border-r-0 border-[#24344D] ${
                step === idx + 1
                  ? 'bg-[#16C7B7]/15 text-[#16C7B7] border-b-2 border-b-[#16C7B7]'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC] bg-[#151F30]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {error && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* STEP 1: Basic Match Info */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-1.5">
                  Match Title <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. BPL 2026 — Final: Dhaka vs Chittagong"
                  className="w-full bg-[#0B1220] border border-[#24344D] focus:border-[#16C7B7] rounded-xl px-4 py-2.5 text-sm text-[#F8FAFC] placeholder-[#94A3B8]/40 outline-none transition-colors"
                  required
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-1.5">
                    Venue / Stadium <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    placeholder="e.g. Shere Bangla National Stadium, Mirpur"
                    className="w-full bg-[#0B1220] border border-[#24344D] focus:border-[#16C7B7] rounded-xl px-4 py-2.5 text-sm text-[#F8FAFC] placeholder-[#94A3B8]/40 outline-none transition-colors"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-1.5">
                    Scheduled Date & Time <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-[#0B1220] border border-[#24344D] focus:border-[#16C7B7] rounded-xl px-4 py-2 text-sm text-[#F8FAFC] outline-none transition-colors"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-1.5">
                    Match Format
                  </label>
                  <select
                    value={format}
                    onChange={(e) => handleFormatChange(e.target.value as MatchFormat)}
                    className="w-full bg-[#0B1220] border border-[#24344D] focus:border-[#16C7B7] rounded-xl px-4 py-2.5 text-sm text-[#F8FAFC] outline-none transition-colors"
                  >
                    {VALID_FORMATS.map((f) => (
                      <option key={f} value={f} className="bg-[#151F30] text-[#F8FAFC]">
                        {f === 'T10' ? 'T10 (10 Overs)' : f === 'T20' ? 'T20 (20 Overs)' : f === 'ODI' ? 'ODI (50 Overs)' : 'Custom Overs'}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-1.5">
                    Total Overs Per Innings (1-50) <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={overs}
                    onChange={(e) => setOvers(Number(e.target.value))}
                    className="w-full bg-[#0B1220] border border-[#24344D] focus:border-[#16C7B7] rounded-xl px-4 py-2.5 text-sm font-mono text-[#F8FAFC] outline-none transition-colors"
                    required
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Team Selection */}
          {step === 2 && (
            <div className="space-y-4">
              {teams.length < 2 && (
                <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>
                    You need at least 2 teams created in your club database to set up a match. Please create teams first.
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Team A */}
                <div className="p-4 rounded-xl bg-[#0B1220] border border-[#24344D] space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#16C7B7] uppercase tracking-wider">
                    <Shield className="w-4 h-4" />
                    <span>Team A (Host / Home)</span>
                  </div>
                  <select
                    value={teamAId}
                    onChange={(e) => setTeamAId(e.target.value)}
                    className="w-full bg-[#151F30] border border-[#24344D] focus:border-[#16C7B7] rounded-xl px-3 py-2 text-sm text-[#F8FAFC] outline-none"
                  >
                    <option value="">-- Choose Team A --</option>
                    {teams.map((t) => (
                      <option key={t.id} value={t.id} disabled={t.id === teamBId}>
                        {t.name} ({t.shortName})
                      </option>
                    ))}
                  </select>

                  {selectedTeamA && (
                    <div className="pt-2 flex items-center gap-3">
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center font-extrabold text-sm text-[#F8FAFC] shrink-0"
                        style={{ backgroundColor: selectedTeamA.primaryColor || '#16C7B7' }}
                      >
                        {selectedTeamA.shortName}
                      </div>
                      <div className="text-xs">
                        <span className="font-bold text-[#F8FAFC] block">{selectedTeamA.name}</span>
                        <span className="text-[#94A3B8]">{teamAPlayers.length} players available</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Team B */}
                <div className="p-4 rounded-xl bg-[#0B1220] border border-[#24344D] space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#16C7B7] uppercase tracking-wider">
                    <Shield className="w-4 h-4" />
                    <span>Team B (Visitor / Away)</span>
                  </div>
                  <select
                    value={teamBId}
                    onChange={(e) => setTeamBId(e.target.value)}
                    className="w-full bg-[#151F30] border border-[#24344D] focus:border-[#16C7B7] rounded-xl px-3 py-2 text-sm text-[#F8FAFC] outline-none"
                  >
                    <option value="">-- Choose Team B --</option>
                    {teams.map((t) => (
                      <option key={t.id} value={t.id} disabled={t.id === teamAId}>
                        {t.name} ({t.shortName})
                      </option>
                    ))}
                  </select>

                  {selectedTeamB && (
                    <div className="pt-2 flex items-center gap-3">
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center font-extrabold text-sm text-[#F8FAFC] shrink-0"
                        style={{ backgroundColor: selectedTeamB.primaryColor || '#16C7B7' }}
                      >
                        {selectedTeamB.shortName}
                      </div>
                      <div className="text-xs">
                        <span className="font-bold text-[#F8FAFC] block">{selectedTeamB.name}</span>
                        <span className="text-[#94A3B8]">{teamBPlayers.length} players available</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Playing XI Selection */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="p-3 rounded-xl bg-[#0B1220] border border-[#24344D] text-xs text-[#94A3B8] flex items-center justify-between">
                <span>Select 11 players per team to form official Playing XIs. (Required to mark match Ready)</span>
              </div>

              {/* Team A XI */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#F8FAFC]">
                    <span>{selectedTeamA?.name} Playing XI</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-mono ${
                        teamAPlayingXI.length === 11
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                          : 'bg-[#1B273D] text-[#94A3B8]'
                      }`}
                    >
                      {teamAPlayingXI.length}/11 Selected
                    </span>
                  </div>
                  {teamAPlayers.length >= 11 && (
                    <button
                      type="button"
                      onClick={() => autoSelectFirst11(teamAPlayers, setTeamAPlayingXI)}
                      className="text-[11px] text-[#16C7B7] hover:underline"
                    >
                      Auto Select First 11
                    </button>
                  )}
                </div>

                {teamAPlayers.length === 0 ? (
                  <p className="text-xs text-[#94A3B8] p-3 rounded-lg bg-[#0B1220]">
                    No players registered in {selectedTeamA?.name} yet. Add players in Teams section.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto p-2 bg-[#0B1220] rounded-xl border border-[#24344D]">
                    {teamAPlayers.map((player) => {
                      const isSelected = teamAPlayingXI.some((p) => p.id === player.id);
                      return (
                        <button
                          key={player.id}
                          type="button"
                          onClick={() => togglePlayerXI(player, teamAPlayingXI, setTeamAPlayingXI)}
                          className={`p-2 rounded-lg text-left text-xs border transition-colors flex items-center justify-between gap-1.5 ${
                            isSelected
                              ? 'bg-[#16C7B7]/15 border-[#16C7B7] text-[#F8FAFC]'
                              : 'bg-[#151F30] border-[#24344D] text-[#94A3B8] hover:text-[#F8FAFC]'
                          }`}
                        >
                          <span className="truncate">{player.name}</span>
                          {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-[#16C7B7] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Team B XI */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#F8FAFC]">
                    <span>{selectedTeamB?.name} Playing XI</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-mono ${
                        teamBPlayingXI.length === 11
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                          : 'bg-[#1B273D] text-[#94A3B8]'
                      }`}
                    >
                      {teamBPlayingXI.length}/11 Selected
                    </span>
                  </div>
                  {teamBPlayers.length >= 11 && (
                    <button
                      type="button"
                      onClick={() => autoSelectFirst11(teamBPlayers, setTeamBPlayingXI)}
                      className="text-[11px] text-[#16C7B7] hover:underline"
                    >
                      Auto Select First 11
                    </button>
                  )}
                </div>

                {teamBPlayers.length === 0 ? (
                  <p className="text-xs text-[#94A3B8] p-3 rounded-lg bg-[#0B1220]">
                    No players registered in {selectedTeamB?.name} yet. Add players in Teams section.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto p-2 bg-[#0B1220] rounded-xl border border-[#24344D]">
                    {teamBPlayers.map((player) => {
                      const isSelected = teamBPlayingXI.some((p) => p.id === player.id);
                      return (
                        <button
                          key={player.id}
                          type="button"
                          onClick={() => togglePlayerXI(player, teamBPlayingXI, setTeamBPlayingXI)}
                          className={`p-2 rounded-lg text-left text-xs border transition-colors flex items-center justify-between gap-1.5 ${
                            isSelected
                              ? 'bg-[#16C7B7]/15 border-[#16C7B7] text-[#F8FAFC]'
                              : 'bg-[#151F30] border-[#24344D] text-[#94A3B8] hover:text-[#F8FAFC]'
                          }`}
                        >
                          <span className="truncate">{player.name}</span>
                          {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-[#16C7B7] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 4: Toss & Match Status */}
          {step === 4 && (
            <div className="space-y-5">
              {/* Toss Winner */}
              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-2">
                  Toss Winner
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setTossWinnerId(selectedTeamA?.id || '')}
                    className={`p-3 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
                      tossWinnerId === selectedTeamA?.id
                        ? 'bg-[#16C7B7]/15 border-[#16C7B7] text-[#16C7B7]'
                        : 'bg-[#0B1220] border-[#24344D] text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    <span>{selectedTeamA?.name}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTossWinnerId(selectedTeamB?.id || '')}
                    className={`p-3 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
                      tossWinnerId === selectedTeamB?.id
                        ? 'bg-[#16C7B7]/15 border-[#16C7B7] text-[#16C7B7]'
                        : 'bg-[#0B1220] border-[#24344D] text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    <span>{selectedTeamB?.name}</span>
                  </button>
                </div>
              </div>

              {/* Toss Decision */}
              {tossWinnerId && (
                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-2">
                    Elected To
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setTossDecision('bat')}
                      className={`p-2.5 rounded-xl border text-sm font-bold transition-colors ${
                        tossDecision === 'bat'
                          ? 'bg-[#16C7B7]/15 border-[#16C7B7] text-[#16C7B7]'
                          : 'bg-[#0B1220] border-[#24344D] text-[#94A3B8] hover:text-[#F8FAFC]'
                      }`}
                    >
                      Bat First
                    </button>
                    <button
                      type="button"
                      onClick={() => setTossDecision('bowl')}
                      className={`p-2.5 rounded-xl border text-sm font-bold transition-colors ${
                        tossDecision === 'bowl'
                          ? 'bg-[#16C7B7]/15 border-[#16C7B7] text-[#16C7B7]'
                          : 'bg-[#0B1220] border-[#24344D] text-[#94A3B8] hover:text-[#F8FAFC]'
                      }`}
                    >
                      Bowl First
                    </button>
                  </div>
                </div>
              )}

              {/* Toss Outcome Banner */}
              {tossPreview && (
                <div className="p-3.5 rounded-xl bg-[#0B1220] border border-[#16C7B7]/40 text-xs text-[#16C7B7] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{tossPreview}</span>
                </div>
              )}

              {/* Match Status Selection */}
              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-2">
                  Match Readiness Status
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {(['draft', 'ready', 'cancelled'] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStatus(s)}
                      className={`p-2.5 rounded-xl border text-xs font-bold uppercase tracking-wider transition-colors ${
                        status === s
                          ? s === 'ready'
                            ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                            : s === 'cancelled'
                            ? 'bg-red-500/20 border-red-500 text-red-400'
                            : 'bg-[#16C7B7]/20 border-[#16C7B7] text-[#16C7B7]'
                          : 'bg-[#0B1220] border-[#24344D] text-[#94A3B8] hover:text-[#F8FAFC]'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                {status === 'ready' && (teamAPlayingXI.length !== 11 || teamBPlayingXI.length !== 11 || !tossWinnerId) && (
                  <p className="text-[11px] text-amber-400 mt-2">
                    Notice: Setting match to &quot;ready&quot; requires both teams to have exactly 11 players selected and the toss completed.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Footer Controls */}
          <div className="flex items-center justify-between pt-5 border-t border-[#24344D] shrink-0 mt-6">
            <div>
              {step > 1 && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  icon={<ChevronLeft className="w-4 h-4" />}
                  onClick={() => setStep((step - 1) as 1 | 2 | 3 | 4)}
                >
                  Previous
                </Button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={onClose} disabled={isSubmitting}>
                Cancel
              </Button>

              {step < 4 ? (
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={handleNextStep}
                  className="flex items-center gap-1.5"
                >
                  <span>Next Step</span>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting}>
                  {match ? 'Update Match' : 'Save Match'}
                </Button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
