import { useState } from "react";
import { 
  Megaphone, Copy, Check, FileText, Smartphone, Share2, 
  Sparkles, Loader2, Play, Users, Award, ShieldAlert, CloudRain, RotateCw 
} from "lucide-react";

export default function AnnouncementStudio() {
  const [activeTopic, setActiveTopic] = useState("Match delay due to lightning check");
  const [selectedTone, setSelectedTone] = useState("pa");
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [announcements, setAnnouncements] = useState<{
    professional: string;
    public: string;
    social: string;
    sms: string;
    pa: string;
  }>({
    professional: "DEAR VALUED PARTNERS AND VIP BOXHOLDERS: We formally advise that a temporary lightning suspension is in place. Teams have been retired to safety. We estimate a 30-minute delay and will keep your suites updated continuously.",
    public: "STADIUM WEATHER ANNOUNCEMENT: Play is temporarily suspended due to a standard lighting check. Spectators in open stands are requested to proceed calmly to covered grandstand concourse arches. Check your Arena App for live timing.",
    social: "⚡ Rain update: Play is currently paused for a lightning safety protocol. 🌩️ Rest assured, player and spectator safety is our #1 priority. Concourse food zones are fully open! Stay dry, fans! #ArenaOps #RainSuspension #SafetyFirst",
    sms: "Arena Safety Alert: Lightning suspension active. Proceed to covered concourse sectors immediately. Wait for stadium audio updates.",
    pa: "[Deliver with steady, warm authority, pausing after each sentence] 'Attention all spectators in Metropolis National Arena. Play has been temporarily suspended due to a lightning threshold alert. Please proceed calmly to covered concourses.'"
  });

  const topics = [
    { label: "Match Delay (Lightning)", value: "Match delay due to lightning safety protocol" },
    { label: "Emergency Evacuation", value: "Emergency evacuation from Gate B due to smoke in kitchen" },
    { label: "Gate Changes", value: "Gate changes: Gate 2 ticketholders redirect to Gate 3 immediately" },
    { label: "Lost Child", value: "Lost child alert: 6yo boy named Toby wearing red jersey" },
    { label: "Victory Ceremony", value: "Victory ceremony: Spectators stay in seats for trophy presentation" },
    { label: "Weather Warning", value: "Weather warning: High heat advisory, free water available at pods" }
  ];

  const generateAnnouncement = async (topicValue: string) => {
    setLoading(true);
    setActiveTopic(topicValue);
    try {
      const response = await fetch("/api/announcement-studio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: topicValue, selectedTone })
      });
      const data = await response.json();
      if (data.success && data.announcement) {
        setAnnouncements(data.announcement);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="announcement-tab">
      {/* LEFT COLUMN: TOPIC SELECTION */}
      <div className="lg:col-span-5 space-y-4">
        <div className="rounded-2xl glass p-6 space-y-5">
          <div className="flex items-center gap-2 mb-2">
            <span className="p-1.5 rounded-lg bg-brand-600/10 text-brand-500">
              <Megaphone className="h-5 w-5" />
            </span>
            <h3 className="font-display font-semibold text-white">Announcement Studio</h3>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed font-sans">
            Select a match day situation below. The AI PR Copilot will instantly draft multi-channel announcements customized for sponsors, fans, social, SMS alerts, and public address broadcasts.
          </p>

          <div className="space-y-2">
            <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider font-display">Select Broadcast Scenario</label>
            <div className="grid grid-cols-1 gap-2.5">
              {topics.map((t, idx) => (
                <button
                  key={idx}
                  disabled={loading}
                  onClick={() => generateAnnouncement(t.value)}
                  className={`flex items-start gap-3 p-3.5 rounded-xl border text-left transition duration-300 cursor-pointer disabled:opacity-50 ${
                    activeTopic === t.value 
                      ? "bg-brand-600/10 border-brand-500 text-white font-medium active-sidebar" 
                      : "bg-slate-950/20 border-white/5 text-slate-400 hover:text-white sidebar-btn"
                  }`}
                >
                  <span className={`p-1.5 rounded mt-0.5 ${activeTopic === t.value ? "bg-brand-500 text-white" : "bg-white/5 text-slate-500"}`}>
                    <Megaphone className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <span className={`text-xs block ${activeTopic === t.value ? "text-white" : "text-slate-300"}`}>{t.label}</span>
                    <span className="text-[10px] text-slate-500 block mt-0.5 truncate max-w-xs">{t.value}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: MULTI-CHANNEL OUTPUTS */}
      <div className="lg:col-span-7 space-y-4">
        <div className="rounded-2xl glass p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-white/5 pb-4">
            <div>
              <span className="text-xs text-brand-500 font-medium tracking-wider uppercase font-display">Multi-Channel Matrix</span>
              <h4 className="font-display font-bold text-white text-base">Broadcast Scripts</h4>
            </div>

            {loading && (
              <span className="flex items-center gap-1.5 text-xs text-brand-500 bg-brand-500/10 px-3 py-1 rounded-full border border-brand-500/20 font-semibold font-mono">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                AI Draftwriting...
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4">
            {/* 1. Spoken PA Announcer Script */}
            <div className="rounded-xl bg-[#050507] p-4 border border-white/5 space-y-2 relative group hover:border-brand-500/15 transition-all">
              <div className="flex justify-between items-center text-xs font-semibold font-display text-cyber-blue">
                <span className="flex items-center gap-1">
                  <Play className="h-3.5 w-3.5" />
                  PA Spoken System Broadcast (Scripted)
                </span>
                <button
                  onClick={() => copyToClipboard(announcements.pa, "pa")}
                  className="p-1 rounded bg-white/5 text-gray-500 hover:text-white transition cursor-pointer"
                >
                  {copiedId === "pa" ? <Check className="h-3.5 w-3.5 text-cyber-green" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
              <p className="text-xs text-white leading-relaxed bg-brand-500/5 p-3 rounded-lg border border-brand-500/10 italic font-sans">
                {announcements.pa}
              </p>
            </div>

            {/* 2. Public Stadium Displays */}
            <div className="rounded-xl bg-[#050507] p-4 border border-white/5 space-y-2 relative group hover:border-cyber-green/15 transition-all">
              <div className="flex justify-between items-center text-xs font-semibold font-display text-cyber-green">
                <span className="flex items-center gap-1">
                  <FileText className="h-3.5 w-3.5" />
                  Public Digital Display Screens & App
                </span>
                <button
                  onClick={() => copyToClipboard(announcements.public, "pub")}
                  className="p-1 rounded bg-white/5 text-gray-500 hover:text-white transition cursor-pointer"
                >
                  {copiedId === "pub" ? <Check className="h-3.5 w-3.5 text-cyber-green" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                {announcements.public}
              </p>
            </div>

            {/* 3. Social Media Feed */}
            <div className="rounded-xl bg-[#050507] p-4 border border-white/5 space-y-2 relative group hover:border-cyber-purple/15 transition-all">
              <div className="flex justify-between items-center text-xs font-semibold font-display text-cyber-purple">
                <span className="flex items-center gap-1">
                  <Share2 className="h-3.5 w-3.5" />
                  Official Social Feed (X / Facebook)
                </span>
                <button
                  onClick={() => copyToClipboard(announcements.social, "soc")}
                  className="p-1 rounded bg-white/5 text-gray-500 hover:text-white transition cursor-pointer"
                >
                  {copiedId === "soc" ? <Check className="h-3.5 w-3.5 text-cyber-green" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                {announcements.social}
              </p>
            </div>

            {/* 4. SMS alert */}
            <div className="rounded-xl bg-[#050507] p-4 border border-white/5 space-y-2 relative group hover:border-cyber-yellow/15 transition-all">
              <div className="flex justify-between items-center text-xs font-semibold font-display text-cyber-yellow">
                <span className="flex items-center gap-1">
                  <Smartphone className="h-3.5 w-3.5" />
                  Push Notification / SMS Text Alert
                </span>
                <button
                  onClick={() => copyToClipboard(announcements.sms, "sms")}
                  className="p-1 rounded bg-white/5 text-gray-500 hover:text-white transition cursor-pointer"
                >
                  {copiedId === "sms" ? <Check className="h-3.5 w-3.5 text-cyber-green" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-mono">
                {announcements.sms}
              </p>
              <div className="text-[10px] text-slate-500 text-right font-mono">
                {announcements.sms.length} / 160 Characters Capped
              </div>
            </div>

            {/* 5. Corporate Partners */}
            <div className="rounded-xl bg-[#050507] p-4 border border-white/5 space-y-2 relative group hover:border-white/10 transition-all">
              <div className="flex justify-between items-center text-xs font-semibold font-display text-slate-400">
                <span className="flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" />
                  Corporate VIP & Sponsor Briefing
                </span>
                <button
                  onClick={() => copyToClipboard(announcements.professional, "prof")}
                  className="p-1 rounded bg-white/5 text-gray-500 hover:text-white transition cursor-pointer"
                >
                  {copiedId === "prof" ? <Check className="h-3.5 w-3.5 text-cyber-green" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed font-sans">
                {announcements.professional}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
