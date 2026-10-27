import React from 'react';
import { Header } from '../components/common/Header';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { DEMO_MATCHES } from '../data/demoData';
import { AlertCircle, RotateCcw, CheckCircle2, User, Flame } from 'lucide-react';

export const ScoreControlPage: React.FC = () => {
  const currentMatch = DEMO_MATCHES[0];

  return (
    <div className="space-y-6">
      <Header
        title="Score Control Console"
        description="Operator scoring pad for ball-by-ball match updates."
        isLive={true}
        badgeText="Scorekeeper"
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="danger"
              size="sm"
              icon={<RotateCcw className="w-4 h-4" />}
              disabled
              title="Undo ball action disabled in Module 01"
            >
              Undo Ball (Mod 01)
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={<CheckCircle2 className="w-4 h-4" />}
              disabled
              title="End Over action disabled in Module 01"
            >
              Complete Over (Mod 01)
            </Button>
          </div>
        }
      />

      {/* Disabled Engine Notice */}
      <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300 flex items-start sm:items-center gap-3">
        <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5 sm:mt-0" />
        <div>
          <span className="font-bold">Module 01 Visual Scoring Prototype:</span> Buttons and controls below demonstrate the operator console UI layout. Real state management and Firestore mutation handlers will be wired in Module 02.
        </div>
      </div>

      {/* Scoreboard Overview Banner */}
      <div className="p-5 rounded-xl bg-[#151F30] border border-[#24344D]">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4 text-center md:text-left">
            <div className="w-14 h-14 rounded-2xl bg-[#0B1220] border-2 border-[#16C7B7] flex items-center justify-center font-extrabold text-xl text-[#16C7B7]">
              {currentMatch.teamA.shortName}
            </div>
            <div>
              <span className="text-xs uppercase font-bold tracking-wider text-[#94A3B8]">
                Batting 2nd Innings
              </span>
              <h2 className="text-xl font-black text-[#F8FAFC]">
                {currentMatch.teamA.name}
              </h2>
              <p className="text-xs text-[#16C7B7] font-semibold">
                Target: 173 runs from 120 balls
              </p>
            </div>
          </div>

          <div className="text-center md:text-right bg-[#0B1220] px-6 py-3 rounded-xl border border-[#24344D]">
            <div className="text-4xl font-black font-mono tracking-tight text-[#16C7B7]">
              {currentMatch.teamAScore?.runs}
              <span className="text-2xl text-[#94A3B8]">/{currentMatch.teamAScore?.wickets}</span>
            </div>
            <div className="text-xs font-mono text-[#94A3B8] mt-1 font-semibold">
              Overs: {currentMatch.teamAScore?.overs} / 20.0 (CRR: 9.08 • RRR: 3.33)
            </div>
          </div>
        </div>

        {/* This Over Strip */}
        <div className="mt-5 pt-4 border-t border-[#24344D] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#94A3B8]">
              This Over (18th):
            </span>
            <div className="flex items-center gap-1.5 font-mono text-xs">
              <span className="w-7 h-7 rounded-full bg-[#1B273D] border border-[#24344D] flex items-center justify-center font-bold text-[#F8FAFC]">
                1
              </span>
              <span className="w-7 h-7 rounded-full bg-[#1B273D] border border-[#24344D] flex items-center justify-center font-bold text-[#F8FAFC]">
                0
              </span>
              <span className="w-7 h-7 rounded-full bg-[#16C7B7]/20 border border-[#16C7B7] flex items-center justify-center font-bold text-[#16C7B7]">
                4
              </span>
              <span className="w-7 h-7 rounded-full bg-red-500/20 border border-red-500 flex items-center justify-center font-bold text-red-400">
                W
              </span>
              <span className="w-7 h-7 rounded-full bg-amber-500/20 border border-amber-500 flex items-center justify-center font-bold text-amber-300">
                1nb
              </span>
              <span className="w-7 h-7 rounded-full bg-[#0B1220] border border-dashed border-[#24344D] flex items-center justify-center text-[#94A3B8]">
                -
              </span>
            </div>
          </div>

          <span className="text-xs font-mono text-[#94A3B8]">
            Bowler: R. Hossain (3.3 - 0 - 28 - 2)
          </span>
        </div>
      </div>

      {/* Main Scoring Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Run Controls */}
        <div className="lg:col-span-2 space-y-4">
          <Card title="Quick Runs Keypad (Demo Layout)" subtitle="Standard deliveries">
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {['0 Dot', '1 Single', '2 Two', '3 Three', '4 Boundary', '6 Maximum'].map((run, idx) => (
                <button
                  key={run}
                  type="button"
                  disabled
                  className={`h-16 rounded-xl font-bold flex flex-col items-center justify-center border transition-all cursor-not-allowed opacity-80 ${
                    idx === 4 || idx === 5
                      ? 'bg-[#16C7B7]/15 border-[#16C7B7]/40 text-[#16C7B7]'
                      : 'bg-[#0B1220] border-[#24344D] text-[#F8FAFC]'
                  }`}
                >
                  <span className="text-xl font-mono">{run.split(' ')[0]}</span>
                  <span className="text-[10px] uppercase text-[#94A3B8]">{run.split(' ')[1]}</span>
                </button>
              ))}

              <button
                type="button"
                disabled
                className="h-16 rounded-xl font-bold flex flex-col items-center justify-center bg-red-500/15 border border-red-500/40 text-red-400 cursor-not-allowed opacity-80"
              >
                <span className="text-xl font-mono">W</span>
                <span className="text-[10px] uppercase">Wicket</span>
              </button>

              <button
                type="button"
                disabled
                className="h-16 rounded-xl font-bold flex flex-col items-center justify-center bg-amber-500/15 border border-amber-500/40 text-amber-300 cursor-not-allowed opacity-80"
              >
                <span className="text-xl font-mono">EXT</span>
                <span className="text-[10px] uppercase">Extras</span>
              </button>
            </div>
          </Card>

          <Card title="Extras & Special Events" subtitle="No ball, wide, bye, leg bye">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {['Wide (+1)', 'No Ball (+1)', 'Leg Bye (+1)', 'Penalty (+5)'].map((extra) => (
                <button
                  key={extra}
                  type="button"
                  disabled
                  className="py-2.5 px-3 rounded-lg bg-[#0B1220] border border-[#24344D] text-xs font-semibold text-[#94A3B8] cursor-not-allowed opacity-75"
                >
                  {extra}
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* Active Players Widget */}
        <div className="space-y-4">
          <Card title="Active In-Crease (Demo)" subtitle="Current batsmen & bowler">
            <div className="space-y-4 text-xs">
              <div className="p-3 rounded-lg bg-[#0B1220] border border-[#24344D]">
                <div className="flex items-center justify-between font-semibold">
                  <div className="flex items-center gap-2">
                    <Flame className="w-3.5 h-3.5 text-[#16C7B7]" />
                    <span className="text-[#F8FAFC]">Shakib Al Hasan *</span>
                  </div>
                  <span className="font-mono text-[#16C7B7]">42 (24)</span>
                </div>
                <div className="mt-1 flex items-center justify-between text-[#94A3B8] text-[11px]">
                  <span>Striker • 4s: 4, 6s: 2</span>
                  <span>SR: 175.0</span>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-[#0B1220] border border-[#24344D]">
                <div className="flex items-center justify-between font-semibold">
                  <div className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-[#94A3B8]" />
                    <span className="text-[#F8FAFC]">Mushfiqur Rahim</span>
                  </div>
                  <span className="font-mono text-[#F8FAFC]">18 (11)</span>
                </div>
                <div className="mt-1 flex items-center justify-between text-[#94A3B8] text-[11px]">
                  <span>Non-striker • 4s: 2, 6s: 0</span>
                  <span>SR: 163.6</span>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-[#1B273D] border border-[#24344D]">
                <div className="flex items-center justify-between font-semibold">
                  <span className="text-[#F8FAFC]">Bowler: Rubel Hossain</span>
                  <span className="font-mono text-[#16C7B7]">2/28</span>
                </div>
                <div className="mt-1 text-[#94A3B8] text-[11px]">
                  Overs: 3.3 • Economy: 8.00
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
