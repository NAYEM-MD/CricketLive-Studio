import React from 'react';
import { Header } from '../components/common/Header';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { DEMO_MATCHES } from '../data/demoData';
import {
  Radio,
  Tv,
  Copy,
  Layers,
  Sparkles,
  CheckCircle,
} from 'lucide-react';

export const BroadcastStudioPage: React.FC = () => {
  const currentMatch = DEMO_MATCHES[0];
  const overlayUrl = 'http://localhost:5173/overlay/preview?matchId=demo-101';

  return (
    <div className="space-y-6">
      <Header
        title="Broadcast Studio & OBS Overlay"
        description="Configure dynamic graphics overlays, lower thirds, and streaming outputs."
        isLive={true}
        badgeText="OBS 1080p60"
        actions={
          <Button
            variant="outline"
            size="sm"
            icon={<Copy className="w-4 h-4" />}
            onClick={() => {
              navigator.clipboard?.writeText(overlayUrl);
            }}
          >
            Copy OBS Browser URL
          </Button>
        }
      />

      {/* OBS Overlay Feed URL Bar */}
      <div className="p-4 rounded-xl bg-[#151F30] border border-[#24344D] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 overflow-hidden w-full sm:w-auto">
          <div className="p-2 rounded-lg bg-[#16C7B7]/10 text-[#16C7B7] shrink-0">
            <Radio className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] block">
              OBS Browser Source Target URL
            </span>
            <code className="text-xs font-mono text-[#16C7B7] truncate block">
              {overlayUrl}
            </code>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
          <span className="text-[11px] font-semibold text-[#10B981] flex items-center gap-1">
            <CheckCircle className="w-3.5 h-3.5" />
            1920x1080 @ 60fps
          </span>
        </div>
      </div>

      {/* Live Graphic Canvas Preview (16:9) */}
      <Card
        title="Broadcast Graphic Canvas Preview"
        subtitle="Simulated 16:9 OBS canvas with transparent lower-third overlay"
        isElevated
      >
        <div className="relative aspect-video w-full rounded-xl bg-[#070B14] border border-[#24344D] overflow-hidden flex flex-col justify-between p-6">
          {/* Top Live Badge */}
          <div className="flex items-center justify-between z-10">
            <div className="flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 text-xs">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
              <span className="font-extrabold uppercase tracking-wider text-red-400">
                LIVE ON AIR
              </span>
              <span className="text-[#94A3B8]">|</span>
              <span className="text-[#F8FAFC] font-semibold">T20 SUPER LEAGUE</span>
            </div>

            <div className="text-[11px] font-mono text-[#94A3B8] bg-black/50 px-2 py-1 rounded border border-white/5">
              CAM 01 • OVERLAY LAYER 3
            </div>
          </div>

          {/* Center Pitch Placeholder */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
            <Tv className="w-24 h-24 text-[#94A3B8]" />
          </div>

          {/* Broadcast Lower-Third Overlay Graphic */}
          <div className="z-10 w-full max-w-4xl mx-auto rounded-xl overflow-hidden shadow-2xl border border-white/10 bg-[#0B1220]/95 backdrop-blur-xl">
            <div className="grid grid-cols-12 items-stretch divide-x divide-[#24344D]">
              {/* Batting Team Box */}
              <div className="col-span-4 p-3 bg-[#151F30] flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-sky-500 flex items-center justify-center font-black text-sm text-[#F8FAFC]">
                  {currentMatch.teamA.shortName}
                </div>
                <div>
                  <div className="text-sm font-extrabold text-[#F8FAFC]">
                    {currentMatch.teamA.name}
                  </div>
                  <div className="text-xs text-[#16C7B7] font-bold font-mono">
                    {currentMatch.teamAScore?.runs}/{currentMatch.teamAScore?.wickets}{' '}
                    <span className="text-[#94A3B8] font-normal">
                      ({currentMatch.teamAScore?.overs} ov)
                    </span>
                  </div>
                </div>
              </div>

              {/* Batsmen In Play */}
              <div className="col-span-5 p-3 flex flex-col justify-center text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#F8FAFC]">
                    S. Al Hasan * <span className="text-[#16C7B7] font-mono font-bold">42</span>
                  </span>
                  <span className="text-[11px] font-mono text-[#94A3B8]">(24b • 4x4, 2x6)</span>
                </div>
                <div className="flex items-center justify-between text-[#94A3B8]">
                  <span>
                    M. Rahim <span className="text-[#F8FAFC] font-mono">18</span>
                  </span>
                  <span className="text-[11px] font-mono">(11b • 2x4)</span>
                </div>
              </div>

              {/* Bowler & Target */}
              <div className="col-span-3 p-3 bg-[#151F30]/60 flex flex-col justify-center text-xs text-right">
                <span className="text-[11px] text-[#94A3B8]">Need 5 off 9b</span>
                <span className="font-bold font-mono text-[#16C7B7]">RRR: 3.33</span>
                <span className="text-[10px] text-[#94A3B8] font-mono">R. Hossain: 2/28</span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Overlay Configurations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card title="Graphic Theme Presets" subtitle="Broadcast styling">
          <div className="space-y-2 text-xs">
            <div className="p-3 rounded-lg bg-[#1B273D] border border-[#16C7B7] flex items-center justify-between">
              <div>
                <span className="font-bold text-[#F8FAFC] block">Modern Neon Sports</span>
                <span className="text-[#94A3B8]">Cyan accent (#16C7B7) • Default</span>
              </div>
              <Sparkles className="w-4 h-4 text-[#16C7B7]" />
            </div>

            <div className="p-3 rounded-lg bg-[#0B1220] border border-[#24344D] flex items-center justify-between opacity-60">
              <div>
                <span className="font-bold text-[#F8FAFC] block">Classic Broadcast White</span>
                <span className="text-[#94A3B8]">Disabled in Module 01</span>
              </div>
              <Layers className="w-4 h-4 text-[#94A3B8]" />
            </div>
          </div>
        </Card>

        <Card title="Overlay Layers" subtitle="Toggle elements">
          <div className="space-y-2 text-xs">
            {['Lower Third Score Bar', 'Boundary Flash Animation', 'Wicket Splash Screen', 'Tournament Bug'].map((layer, idx) => (
              <div
                key={layer}
                className="p-2.5 rounded-lg bg-[#0B1220] border border-[#24344D] flex items-center justify-between"
              >
                <span className="font-semibold text-[#F8FAFC]">{layer}</span>
                <span className="text-[10px] uppercase font-bold text-[#16C7B7]">
                  {idx === 0 ? 'Active' : 'Ready (Mod 03)'}
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Streaming Engine (Planned)" subtitle="Module 03 integration">
          <div className="p-3 rounded-lg bg-[#0B1220] border border-[#24344D] text-xs text-[#94A3B8] space-y-2">
            <p>
              In future modules, this section will host native RTMPS keys, WebRTC low-latency preview, and YouTube / Facebook Live multi-destinations.
            </p>
            <div className="pt-2 border-t border-[#24344D]">
              <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider block">
                Target Architecture
              </span>
              <span className="font-mono text-[11px] text-[#16C7B7]">
                OBS Studio 30+ Browser Dock
              </span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
