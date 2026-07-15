import { useState, useEffect } from "react";
import { 
  ShieldCheck, AlertTriangle, Users, HeartPulse, Activity, Zap, 
  Clock, MapPin, Sparkles, AlertCircle, RefreshCw, ThermometerSun 
} from "lucide-react";
import { StadiumStatus, Match } from "../types";

interface HomeDashboardProps {
  status: StadiumStatus;
  onSimulateStatus: () => void;
  matches: Match[];
}

export default function HomeDashboard({ status, onSimulateStatus, matches }: HomeDashboardProps) {
  const [countdown, setCountdown] = useState({ hrs: 2, mins: 25, secs: 0 });
  const [showBanner, setShowBanner] = useState(true);

  // Countdown timer simulation
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev.secs > 0) {
          return { ...prev, secs: prev.secs - 1 };
        } else if (prev.mins > 0) {
          return { ...prev, mins: prev.mins - 1, secs: 59 };
        } else if (prev.hrs > 0) {
          return { hrs: prev.hrs - 1, mins: 59, secs: 59 };
        }
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="space-y-6" id="dashboard-tab">
      {/* 1. Emergency Live Alert Banner */}
      {showBanner && (
        <div className="relative overflow-hidden rounded-xl border border-cyber-red/30 bg-cyber-red/10 p-4 neon-glow-red transition-all" id="emergency-banner">
          <div className="absolute top-0 right-0 h-full w-1/3 bg-gradient-to-l from-cyber-red/10 to-transparent pointer-events-none" />
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-cyber-red/20 text-cyber-red animate-pulse">
                <AlertCircle className="h-5 w-5" />
              </span>
              <div>
                <h4 className="font-display font-medium text-cyber-red text-sm uppercase tracking-wider">
                  ⚠️ AI VIGILANCE ALERT: REGIONAL TRAFFIC CONGESTION
                </h4>
                <p className="mt-0.5 text-xs text-gray-300">
                  Regional road lane closure near Highway Exit 12 causing slow commuter transit. Gate 3 queue arrival volumes predicted to peak 20 mins later than standard timeline.
                </p>
              </div>
            </div>
            <button 
              onClick={() => setShowBanner(false)}
              className="text-gray-400 hover:text-white text-xs px-2 py-1 rounded hover:bg-white/5 transition"
            >
              Acknowledge
            </button>
          </div>
        </div>
      )}

      {/* 2. Primary Status & Countdown Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Large Event Card */}
        <div className="relative overflow-hidden rounded-2xl glass p-6 shadow-2xl lg:col-span-2 glow-cyan">
          <div className="absolute top-0 right-0 h-full w-1/2 bg-gradient-to-l from-brand-600/10 to-transparent pointer-events-none" />
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-600/10 text-brand-500 text-xs font-medium border border-brand-500/20">
                <Activity className="h-3 w-3 animate-pulse" />
                Live Ops Active
              </span>
              <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Super Bowl Champions Cup
              </h2>
              <p className="mt-1 text-sm text-gray-400 flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-cyber-blue" />
                Metropolis National Arena | Sold Out (52,000 Fans)
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button 
                onClick={onSimulateStatus}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-medium text-white border border-white/10 transition cursor-pointer"
                title="Trigger simulated telemetry update"
              >
                <RefreshCw className="h-3.5 w-3.5 animate-spin-slow" />
                Sync IoT Grid
              </button>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Countdown timer */}
            <div className="rounded-xl bg-white/5 p-4 border border-white/5">
              <div className="flex items-center gap-2 text-xs text-gray-400 uppercase tracking-widest font-display font-medium">
                <Clock className="h-4 w-4 text-cyber-blue animate-pulse" />
                Countdown to Kickoff
              </div>
              <div className="mt-3 flex items-baseline gap-1 font-mono text-3xl font-bold text-white tracking-tight">
                <span>{String(countdown.hrs).padStart(2, '0')}</span>
                <span className="text-brand-500 text-2xl animate-pulse">:</span>
                <span>{String(countdown.mins).padStart(2, '0')}</span>
                <span className="text-brand-500 text-2xl animate-pulse">:</span>
                <span className="text-xs text-cyber-blue font-sans font-medium ml-2">{String(countdown.secs).padStart(2, '0')}s Left</span>
              </div>
              <p className="mt-1.5 text-xs text-gray-500">
                Teams warmups starting in 15 minutes on Main Pitch.
              </p>
            </div>

            {/* Weather Widget */}
            <div className="rounded-xl bg-white/5 p-4 border border-white/5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-gray-400 uppercase tracking-widest font-display font-medium">
                  <ThermometerSun className="h-4 w-4 text-cyber-yellow" />
                  Local Meteorological Node
                </div>
                <span className="text-xs px-2 py-0.5 rounded bg-cyber-green/10 text-cyber-green border border-cyber-green/20">Optimal</span>
              </div>
              <div className="mt-2 flex items-center gap-3">
                <span className="font-display text-3xl font-bold text-white">24°C</span>
                <div className="text-xs text-gray-400">
                  <p className="font-semibold text-gray-300">Clear Skies</p>
                  <p>Wind: 8km/h NNE • Humidity: 42%</p>
                </div>
              </div>
              <p className="mt-1 text-xs text-gray-500">
                0% chance of precipitation during match hours.
              </p>
            </div>
          </div>
        </div>

        {/* Dynamic AI Readiness Gauges */}
        <div className="rounded-2xl glass p-6 flex flex-col justify-between relative overflow-hidden glow-amber">
          <div className="absolute -top-12 -right-12 h-32 w-32 rounded-full bg-brand-600/10 blur-2xl pointer-events-none" />
          
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-lg text-white flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-brand-500" />
              AI Readiness Index
            </h3>
            <span className="text-xs font-mono text-gray-400">Ver 3.5</span>
          </div>

          <div className="my-6 flex flex-col items-center justify-center">
            <div className="relative flex h-36 w-36 items-center justify-center rounded-full border-4 border-slate-800">
              {/* Outer ring representation */}
              <div className="absolute inset-0 rounded-full border-4 border-brand-500 border-t-transparent animate-spin-slow" style={{ opacity: 0.3 }} />
              <div className="text-center">
                <span className="font-display text-4xl font-bold text-white">{status.readinessScore}%</span>
                <p className="text-xs font-medium text-cyber-green mt-0.5 uppercase tracking-wider">Fully Prepared</p>
              </div>
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between text-gray-400">
              <span>Operational Safe Threshold</span>
              <span className="text-white font-medium">85%</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-brand-600 to-cyber-green rounded-full" style={{ width: `${status.readinessScore}%` }} />
            </div>
            <p className="text-gray-500 text-[11px] leading-relaxed">
              *Continuous audits active on ticketing lanes, volunteers checks, emergency systems, and power load limits.
            </p>
          </div>
        </div>
      </div>

      {/* 3. Operational Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {/* Volunteers Status */}
        <div className="rounded-xl glass p-5 glass-panel-hover transition-all">
          <div className="flex justify-between items-start">
            <span className="text-xs font-medium text-gray-400 uppercase tracking-widest font-display">Staffing & Volunteerism</span>
            <Users className="h-5 w-5 text-cyber-blue" />
          </div>
          <div className="mt-4">
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-display font-bold text-white">{status.volunteerStatus.available}</span>
              <span className="text-sm text-gray-500">/ {status.volunteerStatus.total} Present</span>
            </div>
            <div className="mt-2.5 space-y-1.5">
              <div className="flex justify-between text-xs text-gray-400">
                <span>Gate Staff</span>
                <span className="text-white">{status.volunteerStatus.gate} in post</span>
              </div>
              <div className="flex justify-between text-xs text-gray-400">
                <span>Medical Patrol</span>
                <span className="text-white">{status.volunteerStatus.medical} in post</span>
              </div>
            </div>
          </div>
        </div>

        {/* Security Readiness */}
        <div className="rounded-xl glass p-5 glass-panel-hover transition-all">
          <div className="flex justify-between items-start">
            <span className="text-xs font-medium text-gray-400 uppercase tracking-widest font-display">Security Perimeter</span>
            <ShieldCheck className="h-5 w-5 text-cyber-green" />
          </div>
          <div className="mt-4 flex flex-col justify-between h-20">
            <div>
              <span className="text-xl font-display font-bold text-cyber-green">ACTIVE-PROTECT</span>
              <p className="text-xs text-gray-400 mt-1">
                All 4 sectors cleared. Local law enforcement integrated.
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-cyber-green font-medium">
              <span className="h-2 w-2 rounded-full bg-cyber-green animate-ping" />
              Perimeter Lock Complete
            </div>
          </div>
        </div>

        {/* Parking Status */}
        <div className="rounded-xl glass p-5 glass-panel-hover transition-all">
          <div className="flex justify-between items-start">
            <span className="text-xs font-medium text-gray-400 uppercase tracking-widest font-display">Parking Occupancy</span>
            <AlertTriangle className="h-5 w-5 text-cyber-yellow" />
          </div>
          <div className="mt-4">
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-display font-bold text-white">{status.parkingPercentage}%</span>
              <span className="text-xs text-cyber-yellow uppercase font-medium font-mono">{status.parkingStatus}</span>
            </div>
            <div className="mt-3.5 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
              <div className="h-full bg-cyber-yellow rounded-full transition-all duration-500" style={{ width: `${status.parkingPercentage}%` }} />
            </div>
            <p className="text-[11px] text-gray-400 mt-2">
              West Zone: 120 open • East Zone: FULL
            </p>
          </div>
        </div>

        {/* Energy Grid */}
        <div className="rounded-xl glass p-5 glass-panel-hover transition-all">
          <div className="flex justify-between items-start">
            <span className="text-xs font-medium text-gray-400 uppercase tracking-widest font-display">Energy Infrastructure</span>
            <Zap className="h-5 w-5 text-cyber-purple" />
          </div>
          <div className="mt-4">
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-display font-bold text-white">{status.energyUsage}</span>
              <span className="text-sm text-gray-500">kW Load</span>
            </div>
            <div className="mt-2 text-xs text-gray-400 flex items-center justify-between">
              <span>Main Sound System</span>
              <span className="text-white font-mono">82kW</span>
            </div>
            <div className="mt-1 text-xs text-gray-400 flex items-center justify-between">
              <span>Floodlights Grid</span>
              <span className="text-white font-mono">140kW</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Match Schedule Timeline Block */}
      <div className="rounded-2xl glass p-6">
        <h3 className="font-display font-semibold text-lg text-white mb-4 flex items-center gap-2">
          <Clock className="h-5 w-5 text-brand-500" />
          Today's Match Day Timeline
        </h3>
        {matches.length === 0 ? (
          <p className="text-xs text-gray-400">No scheduled matches loaded. Create fixtures in the Smart Match Scheduler tab.</p>
        ) : (
          <div className="relative border-l border-slate-800 ml-3 pl-6 space-y-6">
            {matches.map((match, idx) => (
              <div key={match.id} className="relative group">
                {/* Timeline dot */}
                <span className="absolute -left-[31px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-slate-950 border-2 border-brand-500 group-hover:scale-125 transition" />
                
                <div className="p-4 rounded-xl bg-slate-900/60 border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-brand-500/30 transition">
                  <div>
                    <span className="text-xs font-mono font-semibold text-brand-500 uppercase tracking-wider">{match.timeSlot}</span>
                    <h4 className="font-display font-semibold text-white text-base mt-1">
                      {match.homeTeam} <span className="text-gray-500 font-normal">vs</span> {match.awayTeam}
                    </h4>
                    <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-cyber-blue" />
                      Allocated Pitch: {match.ground}
                    </p>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-2">
                    {match.conflicts && match.conflicts.map((conflict, i) => (
                      <span key={i} className="text-[10px] px-2.5 py-1 rounded bg-cyber-red/10 text-cyber-red border border-cyber-red/20 font-medium">
                        ⚠️ Conflict: {conflict}
                      </span>
                    ))}
                    {match.restWarning && (
                      <span className="text-[10px] px-2.5 py-1 rounded bg-cyber-yellow/10 text-cyber-yellow border border-cyber-yellow/20 font-medium">
                        ⏳ Low Rest Warning
                      </span>
                    )}
                    <span className={`text-xs px-3 py-1 rounded-full font-medium ${
                      match.status === 'Live' ? 'bg-cyber-green/10 text-cyber-green border border-cyber-green/20' : 'bg-slate-800 text-gray-300 border border-slate-700'
                    }`}>
                      {match.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
