import { useState, useEffect } from "react";
import { 
  Sparkles, TrendingUp, AlertTriangle, ShieldCheck, Users, Zap, Loader2, ArrowRight, CornerDownRight 
} from "lucide-react";
import { InsightDetail } from "../types";

export default function InsightsPanel() {
  const [loading, setLoading] = useState(false);
  const [insights, setInsights] = useState<InsightDetail[]>([
    {
      category: "crowd",
      title: "Pre-Gate Queue Split-Flow Efficacy",
      explanation: "Pre-validating mobile passes 50 meters back from Gate 3 eliminated the bottleneck during the subway commuter arrival spike.",
      rootCause: "Trains discharge 800+ fans concurrently, causing localized queue surge at fixed turnstiles.",
      recommendation: "Embed ticketholder transit shuttle schedules into the mobile app to automate pre-gate scanner dispatch timing.",
      metricImpact: "-10 minutes Gate 3 Wait Time"
    },
    {
      category: "efficiency",
      title: "HVAC Optimisation in Luxury Suites",
      explanation: "Sponsor and VIP suite levels had 40% excess cooling running prior to guests check-in.",
      rootCause: "Static timer schedules running HVAC systems based on shift starts rather than active luxury seat scans.",
      recommendation: "Link climate control systems directly with VIP ticket barcode scans to initiate cooling dynamically.",
      metricImpact: "14% Energy Bill Reduction"
    },
    {
      category: "staff",
      title: "Steward Rotational Fatigue warning",
      explanation: "Steward alertness drops significantly after 120 continuous minutes on concrete perimeter gates under direct sun exposure.",
      rootCause: "High temperatures coupled with non-staggered shift scheduling.",
      recommendation: "Implement automated 90-minute rotation schedules between South perimeter gates (sun) and North covered grandstands.",
      metricImpact: "92% Staff Retention Score"
    }
  ]);

  const loadLatestInsights = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/ai-insights");
      const data = await response.json();
      if (data.success && data.insights) {
        setInsights(data.insights);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case "risk": return <AlertTriangle className="h-5 w-5 text-cyber-red" />;
      case "crowd": return <TrendingUp className="h-5 w-5 text-cyber-blue" />;
      case "staff": return <Users className="h-5 w-5 text-cyber-purple" />;
      default: return <Zap className="h-5 w-5 text-cyber-yellow" />;
    }
  };

  const getCategoryBorder = (cat: string) => {
    switch (cat) {
      case "risk": return "border-cyber-red/10 hover:border-cyber-red/25";
      case "crowd": return "border-cyber-blue/10 hover:border-cyber-blue/25";
      case "staff": return "border-cyber-purple/10 hover:border-cyber-purple/25";
      default: return "border-cyber-yellow/10 hover:border-cyber-yellow/25";
    }
  };

  const getCategoryBadge = (cat: string) => {
    switch (cat) {
      case "risk": return "bg-cyber-red/10 text-cyber-red border-cyber-red/20";
      case "crowd": return "bg-cyber-blue/10 text-cyber-blue border-cyber-blue/20";
      case "staff": return "bg-cyber-purple/10 text-cyber-purple border-cyber-purple/20";
      default: return "bg-cyber-yellow/10 text-cyber-yellow border-cyber-yellow/20";
    }
  };

  return (
    <div className="space-y-6" id="insights-tab">
      {/* 1. Header Banner */}
      <div className="rounded-2xl glass p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h3 className="font-display font-semibold text-white text-lg flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-brand-500 animate-pulse" />
            AI Operations Insights Center
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl font-sans">
            ArenaOps AI scans turnstile logs, shift lengths, climate grids, and spectator routes to formulate high-impact root-cause explanations and concrete optimizations.
          </p>
        </div>

        <button
          onClick={loadLatestInsights}
          disabled={loading}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-brand-600 to-brand-700 hover:from-brand-500 hover:to-brand-600 text-xs font-semibold text-white shadow-lg transition-all cursor-pointer disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin font-mono" />
          ) : (
            <Sparkles className="h-3.5 w-3.5" />
          )}
          Load Live Audits
        </button>
      </div>

      {/* 2. Visual Graphs / Meters Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Crowd flow graph mockup */}
        <div className="rounded-xl glass p-6 space-y-4">
          <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-widest font-display">Inflow Efficiency Profile</h4>
          
          <div className="space-y-3">
            {/* Hour 1 */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-400 font-sans">
                <span>T-3 Hours (Commuter arrivals)</span>
                <span className="text-white font-mono font-medium">320 scans/min</span>
              </div>
              <div className="h-2 w-full rounded bg-[#050507] overflow-hidden">
                <div className="h-full bg-cyber-blue rounded" style={{ width: "45%" }} />
              </div>
            </div>
            {/* Hour 2 */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-400 font-sans">
                <span>T-2 Hours (Peak Transit arrival)</span>
                <span className="text-white font-mono font-medium">540 scans/min</span>
              </div>
              <div className="h-2 w-full rounded bg-[#050507] overflow-hidden">
                <div className="h-full bg-cyber-blue rounded" style={{ width: "85%" }} />
              </div>
            </div>
            {/* Hour 3 */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-400 font-sans">
                <span>T-1 Hour (Pre-match seating rush)</span>
                <span className="text-white font-mono font-medium">780 scans/min</span>
              </div>
              <div className="h-2 w-full rounded bg-[#050507] overflow-hidden">
                <div className="h-full bg-cyber-yellow rounded" style={{ width: "95%" }} />
              </div>
            </div>
          </div>
          <p className="text-[10px] text-slate-500 leading-relaxed pt-2 font-sans">
            *Redistribution measures successfully blunted T-1 Hour surge, flattening peak rush queue.
          </p>
        </div>

        {/* HVAC optimization metrics */}
        <div className="rounded-xl glass p-6 space-y-4">
          <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-widest font-display">Micro-Climate Grid Consumption</h4>
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-lg bg-[#050507] p-3 text-center border border-white/5">
              <span className="text-[10px] text-slate-500 font-display block uppercase">VIP Suites</span>
              <span className="text-lg font-bold text-cyber-yellow font-mono block mt-1">42kW</span>
              <span className="text-[9px] text-cyber-green mt-1 block font-sans">-14% optimized</span>
            </div>
            <div className="rounded-lg bg-[#050507] p-3 text-center border border-white/5">
              <span className="text-[10px] text-slate-500 font-display block uppercase">Media Box</span>
              <span className="text-lg font-bold text-white font-mono block mt-1">18kW</span>
              <span className="text-[9px] text-slate-500 mt-1 block font-sans font-medium">Stable load</span>
            </div>
            <div className="rounded-lg bg-[#050507] p-3 text-center border border-white/5">
              <span className="text-[10px] text-slate-500 font-display block uppercase">Corridors</span>
              <span className="text-lg font-bold text-white font-mono block mt-1">84kW</span>
              <span className="text-[9px] text-slate-500 mt-1 block font-sans font-medium">Static timer</span>
            </div>
          </div>
          <p className="text-[10px] text-slate-500 leading-relaxed font-sans">
            *Integration of seating scan triggers cut VIP area climate consumption, saving 34kW load.
          </p>
        </div>
      </div>

      {/* 3. Deep Bento Insights Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {loading ? (
          <div className="md:col-span-3 flex flex-col items-center justify-center p-12 text-center">
            <Loader2 className="h-8 w-8 text-brand-500 animate-spin mb-3 font-mono" />
            <p className="text-xs text-slate-400 font-sans">Loading live operational audits...</p>
          </div>
        ) : (
          insights.map((ins, idx) => (
            <div 
              key={idx}
              className={`rounded-xl glass p-5 flex flex-col justify-between transition-all duration-300 hover:translate-y-[-2px] action-card ${getCategoryBorder(ins.category)}`}
            >
              <div className="space-y-4">
                {/* Category header */}
                <div className="flex justify-between items-center">
                  <span className={`text-[9px] px-2.5 py-0.5 rounded border font-bold uppercase tracking-widest ${getCategoryBadge(ins.category)}`}>
                    {ins.category}
                  </span>
                  {getCategoryIcon(ins.category)}
                </div>

                <div className="space-y-1.5">
                  <h4 className="font-display font-semibold text-white text-sm">{ins.title}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed font-sans">{ins.explanation}</p>
                </div>

                {/* Root cause */}
                <div className="space-y-1 border-t border-white/5 pt-3">
                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block font-display">Root Cause</span>
                  <p className="text-xs text-slate-300 font-sans">{ins.rootCause}</p>
                </div>

                {/* Recommendation */}
                <div className="space-y-1">
                  <span className="text-[9px] font-bold text-brand-500 uppercase tracking-widest block font-display">AI Solution</span>
                  <p className="text-xs text-white leading-relaxed font-sans">{ins.recommendation}</p>
                </div>
              </div>

              {/* Projected Impact */}
              <div className="mt-5 pt-3 border-t border-white/5 flex items-center justify-between">
                <span className="text-[9px] text-slate-500 uppercase font-mono">Target Impact</span>
                <span className="text-xs font-semibold text-cyber-green font-mono">{ins.metricImpact}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
