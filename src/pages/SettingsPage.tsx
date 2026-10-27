import React from 'react';
import { Header } from '../components/common/Header';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Shield } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <Header
        title="Studio Settings"
        description="Configure broadcasting profile, display colors, and system preferences."
        actions={
          <Button
            variant="primary"
            size="sm"
            disabled
            title="Save settings disabled in Module 01"
          >
            Save Changes (Disabled in Mod 01)
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* General Studio Config */}
          <Card
            title="General Broadcasting Profile"
            subtitle="Default match format & scorekeeper parameters"
          >
            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#F8FAFC] mb-1">
                  Default Match Format
                </label>
                <select
                  disabled
                  className="w-full bg-[#0B1220] border border-[#24344D] text-[#F8FAFC] rounded-lg px-3 py-2 opacity-80 cursor-not-allowed"
                  defaultValue="T20"
                >
                  <option value="T20">Twenty20 (20 Overs)</option>
                  <option value="ODI">One Day International (50 Overs)</option>
                  <option value="Test">Test Match (Multi-day)</option>
                  <option value="Custom">Custom Innings / Box Cricket</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#F8FAFC] mb-1">
                  Studio Name
                </label>
                <input
                  type="text"
                  disabled
                  value="CricketLive Production HQ"
                  className="w-full bg-[#0B1220] border border-[#24344D] text-[#F8FAFC] rounded-lg px-3 py-2 opacity-80 cursor-not-allowed"
                />
              </div>

              <div className="pt-2 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-[#F8FAFC] block">
                    Automatic Over Advancement
                  </span>
                  <span className="text-[#94A3B8]">
                    Prompt bowler selection when 6 legal deliveries are bowled
                  </span>
                </div>
                <input
                  type="checkbox"
                  disabled
                  defaultChecked
                  className="rounded border-[#24344D] text-[#16C7B7] focus:ring-[#16C7B7] h-4 w-4"
                />
              </div>
            </div>
          </Card>

          {/* Color Palette Preview */}
          <Card
            title="Color Palette System"
            subtitle="Brand tokens specified in design guidelines"
          >
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div className="p-3 rounded-lg border border-[#24344D] bg-[#0B1220]">
                <div className="w-full h-8 rounded bg-[#0B1220] border border-white/20 mb-2"></div>
                <span className="font-bold text-[#F8FAFC] block">Background</span>
                <span className="font-mono text-[#94A3B8]">#0B1220</span>
              </div>

              <div className="p-3 rounded-lg border border-[#24344D] bg-[#151F30]">
                <div className="w-full h-8 rounded bg-[#151F30] border border-white/20 mb-2"></div>
                <span className="font-bold text-[#F8FAFC] block">Surface</span>
                <span className="font-mono text-[#94A3B8]">#151F30</span>
              </div>

              <div className="p-3 rounded-lg border border-[#24344D] bg-[#151F30]">
                <div className="w-full h-8 rounded bg-[#16C7B7] mb-2"></div>
                <span className="font-bold text-[#F8FAFC] block">Primary Accent</span>
                <span className="font-mono text-[#16C7B7]">#16C7B7</span>
              </div>

              <div className="p-3 rounded-lg border border-[#24344D] bg-[#151F30]">
                <div className="w-full h-8 rounded bg-[#F8FAFC] mb-2"></div>
                <span className="font-bold text-[#0B1220] bg-white px-1 rounded block">Text</span>
                <span className="font-mono text-[#94A3B8]">#F8FAFC</span>
              </div>
            </div>
          </Card>
        </div>

        {/* System & Architecture Info */}
        <div className="space-y-6">
          <Card title="System Architecture" subtitle="Module roadmap">
            <div className="space-y-3 text-xs text-[#94A3B8]">
              <div className="flex items-start gap-2.5">
                <span className="w-2 h-2 rounded-full bg-[#16C7B7] mt-1 shrink-0"></span>
                <div>
                  <span className="font-bold text-[#F8FAFC]">Module 01: UI Foundation</span>
                  <p className="text-[11px]">Vite + React + Tailwind + React Router</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 opacity-60">
                <span className="w-2 h-2 rounded-full bg-[#64748B] mt-1 shrink-0"></span>
                <div>
                  <span className="font-bold text-[#F8FAFC]">Module 02: Firebase Engine</span>
                  <p className="text-[11px]">Auth, Firestore ball-by-ball mutations</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 opacity-60">
                <span className="w-2 h-2 rounded-full bg-[#64748B] mt-1 shrink-0"></span>
                <div>
                  <span className="font-bold text-[#F8FAFC]">Module 03: Streaming & OBS</span>
                  <p className="text-[11px]">RTMPS, WebRTC, transparent overlay docking</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 opacity-60">
                <span className="w-2 h-2 rounded-full bg-[#64748B] mt-1 shrink-0"></span>
                <div>
                  <span className="font-bold text-[#F8FAFC]">Module 04: Mobile App</span>
                  <p className="text-[11px]">React Native bare workflow companion</p>
                </div>
              </div>
            </div>
          </Card>

          <Card title="Security & Credentials" subtitle="Zero mock keys policy">
            <div className="text-xs text-[#94A3B8] space-y-2">
              <div className="flex items-center gap-2 text-[#10B981] font-semibold">
                <Shield className="w-4 h-4" />
                <span>No hardcoded keys detected</span>
              </div>
              <p className="text-[11px] leading-relaxed">
                CricketLive Studio strictly follows zero-hardcoded credential rules. All streaming keys, Firebase configurations, and API credentials will be injected via environment variables in subsequent modules.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
