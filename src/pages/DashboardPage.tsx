import React from 'react';
import { Header } from '../components/common/Header';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { DEMO_MATCHES, DEMO_STATS } from '../data/demoData';
import {
  Trophy,
  Users,
  Radio,
  PlusCircle,
  Activity,
  ArrowRight,
  Tv,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const DashboardPage: React.FC = () => {
  const liveMatch = DEMO_MATCHES.find((m) => m.status === 'live');

  return (
    <div className="space-y-6">
      <Header
        title="Broadcaster Dashboard"
        description="Monitor active cricket fixtures, overlay feeds, and production targets."
        actions={
          <div className="flex items-center gap-2">
            <Link to="/matches">
              <Button
                variant="primary"
                size="sm"
                icon={<PlusCircle className="w-4 h-4" />}
              >
                New Match (Demo)
              </Button>
            </Link>
          </div>
        }
      />

      {/* Demo Notice Banner */}
      <div className="flex items-start sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-[#151F30] border border-[#16C7B7]/30 text-xs text-[#94A3B8]">
        <div className="flex items-center gap-2.5">
          <span className="px-2 py-0.5 rounded bg-[#16C7B7]/20 text-[#16C7B7] font-bold uppercase tracking-wider text-[10px]">
            Demo Environment
          </span>
          <span>
            Visual mockups enabled for Module 01. Firebase sync and real-time streaming are deferred to subsequent modules.
          </span>
        </div>
        <span className="text-[11px] font-mono text-[#64748B] shrink-0">MOD-01</span>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card isElevated>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              Active Live Matches
            </span>
            <div className="p-2 rounded-lg bg-red-500/10 text-red-400">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-[#F8FAFC]">
              {DEMO_STATS.activeLiveMatches}
            </span>
            <span className="text-xs font-semibold text-red-400 animate-pulse">
              ● 1 Streaming
            </span>
          </div>
          <p className="mt-2 text-xs text-[#94A3B8]">
            Simulated live match in progress
          </p>
        </Card>

        <Card isElevated>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              Registered Teams
            </span>
            <div className="p-2 rounded-lg bg-[#16C7B7]/10 text-[#16C7B7]">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-[#F8FAFC]">
              {DEMO_STATS.totalTeams}
            </span>
            <span className="text-xs text-[#94A3B8]">Clubs configured</span>
          </div>
          <p className="mt-2 text-xs text-[#94A3B8]">
            Premade rosters loaded
          </p>
        </Card>

        <Card isElevated>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              Studio Engine
            </span>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Tv className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-xl font-bold font-mono text-[#16C7B7]">
              {DEMO_STATS.studioFps}
            </span>
          </div>
          <p className="mt-2 text-xs text-[#94A3B8]">
            OBS HTML5 graphics layer
          </p>
        </Card>

        <Card isElevated>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              Overlay Sync
            </span>
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
              <Radio className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-sm font-semibold text-amber-400">
              Offline Mock
            </span>
          </div>
          <p className="mt-2 text-xs text-[#94A3B8]">
            Awaiting Module 02 backend
          </p>
        </Card>
      </div>

      {/* Featured Live Match Box */}
      {liveMatch && (
        <Card
          title="Current Live Broadcast Feature"
          subtitle="Real-time scoreboard preview (Demo fixture)"
          headerAction={
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase bg-red-500/10 text-red-400 border border-red-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping"></span>
                LIVE
              </span>
              <span className="hidden sm:inline text-xs font-mono text-[#94A3B8]">
                {liveMatch.format}
              </span>
            </div>
          }
        >
          <div className="p-4 rounded-xl bg-[#0B1220]/70 border border-[#24344D]">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              {/* Teams & Score preview */}
              <div className="flex-1 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-3 h-8 rounded bg-sky-500"></span>
                    <div>
                      <h4 className="text-lg font-bold text-[#F8FAFC]">
                        {liveMatch.teamA.name}
                      </h4>
                      <p className="text-xs text-[#94A3B8]">{liveMatch.teamA.shortName}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black font-mono text-[#16C7B7]">
                      {liveMatch.teamAScore?.runs}/{liveMatch.teamAScore?.wickets}
                    </span>
                    <span className="block text-xs font-mono text-[#94A3B8]">
                      ({liveMatch.teamAScore?.overs} ov)
                    </span>
                  </div>
                </div>

                <div className="h-px bg-[#24344D]"></div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-3 h-8 rounded bg-orange-500"></span>
                    <div>
                      <h4 className="text-lg font-bold text-[#F8FAFC]">
                        {liveMatch.teamB.name}
                      </h4>
                      <p className="text-xs text-[#94A3B8]">{liveMatch.teamB.shortName}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black font-mono text-[#F8FAFC]">
                      {liveMatch.teamBScore?.runs}/{liveMatch.teamBScore?.wickets}
                    </span>
                    <span className="block text-xs font-mono text-[#94A3B8]">
                      ({liveMatch.teamBScore?.overs} ov)
                    </span>
                  </div>
                </div>
              </div>

              {/* Status & Quick Action */}
              <div className="flex flex-col justify-between border-t md:border-t-0 md:border-l border-[#24344D] pt-4 md:pt-0 md:pl-6 gap-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                    Situation
                  </span>
                  <p className="text-sm font-semibold text-[#16C7B7] mt-1">
                    {liveMatch.currentStatusText}
                  </p>
                  <p className="text-xs text-[#94A3B8] mt-1 flex items-center gap-1.5">
                    <span>{liveMatch.venue}</span>
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link to="/score-control">
                    <Button variant="primary" size="sm" icon={<Activity className="w-4 h-4" />}>
                      Score Control
                    </Button>
                  </Link>
                  <Link to="/broadcast-studio">
                    <Button variant="secondary" size="sm" icon={<Radio className="w-4 h-4" />}>
                      OBS Studio
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Bottom Grid: Recent Matches & Fast Links */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card
            title="Scheduled & Recent Fixtures"
            subtitle="Demo tournament list"
            headerAction={
              <Link to="/matches">
                <Button variant="ghost" size="sm" icon={<ArrowRight className="w-4 h-4" />} iconPosition="right">
                  View All
                </Button>
              </Link>
            }
          >
            <div className="divide-y divide-[#24344D]">
              {DEMO_MATCHES.map((match) => (
                <div key={match.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-[#0B1220] border border-[#24344D] text-[#16C7B7]">
                      <Trophy className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-[#F8FAFC]">
                        {match.teamA.shortName} vs {match.teamB.shortName}
                      </h4>
                      <p className="text-xs text-[#94A3B8]">
                        {match.tournament} • {match.format}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider ${
                        match.status === 'live'
                          ? 'bg-red-500/10 text-red-400 border border-red-500/30'
                          : match.status === 'completed'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                          : 'bg-[#24344D] text-[#94A3B8]'
                      }`}
                    >
                      {match.status}
                    </span>
                    <p className="text-[11px] text-[#94A3B8] mt-0.5">{match.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div>
          <Card title="Quick Production Links" subtitle="Studio navigation shortcuts">
            <div className="space-y-2.5">
              <Link to="/score-control" className="block">
                <div className="p-3 rounded-lg bg-[#0B1220]/50 hover:bg-[#1B273D] border border-[#24344D] transition-colors flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-[#F8FAFC] block">
                      Scorekeeper Console
                    </span>
                    <span className="text-[11px] text-[#94A3B8]">
                      Ball-by-ball operator pad
                    </span>
                  </div>
                  <Activity className="w-4 h-4 text-[#16C7B7]" />
                </div>
              </Link>

              <Link to="/broadcast-studio" className="block">
                <div className="p-3 rounded-lg bg-[#0B1220]/50 hover:bg-[#1B273D] border border-[#24344D] transition-colors flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-[#F8FAFC] block">
                      OBS Overlay Studio
                    </span>
                    <span className="text-[11px] text-[#94A3B8]">
                      HTML5 Lower Thirds & Bar
                    </span>
                  </div>
                  <Radio className="w-4 h-4 text-[#16C7B7]" />
                </div>
              </Link>

              <Link to="/teams" className="block">
                <div className="p-3 rounded-lg bg-[#0B1220]/50 hover:bg-[#1B273D] border border-[#24344D] transition-colors flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-[#F8FAFC] block">
                      Teams & Rosters
                    </span>
                    <span className="text-[11px] text-[#94A3B8]">
                      Manage squads & colors
                    </span>
                  </div>
                  <Users className="w-4 h-4 text-[#16C7B7]" />
                </div>
              </Link>

              <div className="p-3 rounded-lg bg-[#0B1220]/30 border border-dashed border-[#24344D] text-[11px] text-[#94A3B8]">
                <span className="font-semibold text-[#F8FAFC] block mb-1">
                  Upcoming Module 02
                </span>
                Firebase Auth & Firestore real-time synchronization will link mobile scorekeeping to this web console.
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
