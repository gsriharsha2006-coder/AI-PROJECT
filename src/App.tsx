import { useState, useEffect } from "react";
import { 
  Sparkles, Trophy, Calendar, Users, ShieldAlert, Megaphone, 
  Compass, BarChart3, Clock, AlertCircle, LayoutDashboard, ShieldCheck, LogOut
} from "lucide-react";
import { onAuthStateChanged, signOut, User } from "firebase/auth";
import { auth } from "./lib/firebase";

// Import modules
import HomeDashboard from "./components/HomeDashboard";
import CommandCenter from "./components/CommandCenter";
import MatchScheduler from "./components/MatchScheduler";
import VolunteerManager from "./components/VolunteerManager";
import IncidentCopilot from "./components/IncidentCopilot";
import AnnouncementStudio from "./components/AnnouncementStudio";
import FanAssistant from "./components/FanAssistant";
import AfterMatch from "./components/AfterMatch";
import InsightsPanel from "./components/InsightsPanel";
import AuthBarrier from "./components/AuthBarrier";

import { StadiumStatus, Match } from "./types";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [status, setStatus] = useState<StadiumStatus>({
    readinessScore: 94,
    volunteerStatus: { available: 42, total: 45, gate: 12, medical: 6, field: 15, security: 9 },
    medicalReady: true,
    securityReady: true,
    parkingStatus: "Filling",
    parkingPercentage: 72,
    energyUsage: 342,
    alertsCount: 2,
    countdownMinutes: 145
  });

  const [matches, setMatches] = useState<Match[]>([
    { id: "F-101", homeTeam: "Phoenix Strikers FC", awayTeam: "Rovers United", ground: "Main Arena", timeSlot: "09:00 AM", status: "Scheduled" },
    { id: "F-102", homeTeam: "Prisons XI", awayTeam: "Titan Masters", ground: "North Pitch", timeSlot: "11:30 AM", status: "Scheduled", conflicts: ["Ground Prep Conflict: North Pitch maintenance finishes 5 mins late"] },
    { id: "F-103", homeTeam: "United FC", awayTeam: "Thunderbolts", ground: "West Dome", timeSlot: "02:00 PM", status: "Scheduled" },
    { id: "F-104", homeTeam: "Rovers United", awayTeam: "Titan Masters", ground: "Main Arena", timeSlot: "07:00 PM", status: "Scheduled", conflicts: ["Team Rest Warning: Rovers United has less than 4 hours rest"], restWarning: true }
  ]);

  // Auth Subscription
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoadingAuth(false);
    });
    return () => unsubscribe();
  }, []);

  // Fetch initial telemetry status from Express backend
  useEffect(() => {
    fetch("/api/stadium-status")
      .then(res => res.json())
      .then(data => {
        if (data.success && data.status) {
          setStatus(data.status);
        }
      })
      .catch(err => console.error("Could not fetch live stadium status:", err));
  }, []);

  // Simulator to trigger live IoT telemetry updates
  const simulateStatusUpdate = () => {
    fetch("/api/stadium-status/simulate", { method: "POST" })
      .then(res => res.json())
      .then(data => {
        if (data.success && data.status) {
          setStatus(data.status);
        }
      })
      .catch(err => console.error("Simulated IoT update failed:", err));
  };

  const handleScheduleGenerated = (newFixtures: Match[]) => {
    setMatches(newFixtures);
  };

  const navItems = [
    { id: "dashboard", label: "Home Dashboard", icon: LayoutDashboard },
    { id: "command", label: "AI Command Center", icon: Sparkles },
    { id: "scheduler", label: "Smart Scheduler", icon: Calendar },
    { id: "volunteers", label: "Volunteer Manager", icon: Users },
    { id: "incidents", label: "Live Incident Copilot", icon: ShieldAlert },
    { id: "announcements", label: "Announcement Studio", icon: Megaphone },
    { id: "fan", label: "Fan Assistant", icon: Compass },
    { id: "insights", label: "AI Insights", icon: BarChart3 },
    { id: "after-match", label: "After Match AI", icon: Trophy }
  ];

  if (loadingAuth) {
    return (
      <div className="min-h-screen bg-[#0a0a0c] flex items-center justify-center">
        <div className="text-center space-y-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white font-bold text-lg animate-pulse mx-auto">
            ⚡
          </span>
          <p className="text-xs text-slate-400 font-mono">ArenaOps AI Initializing...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthBarrier onAuthSuccess={() => {}} />;
  }

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-gray-100 flex flex-col md:flex-row relative">
      
      {/* BACKGROUND DECORATIONS */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-brand-500/5 blur-[120px] animate-pulse-slow" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-cyber-green/5 blur-[120px] animate-pulse-slow" />
      </div>

      {/* DESKTOP SIDEBAR NAVIGATION */}
      <aside className="w-full md:w-64 shrink-0 glass border-b md:border-b-0 md:border-r border-white/5 z-10 flex flex-col justify-between">
        <div className="p-6">
          {/* Brand Logo */}
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white font-bold text-base shadow-lg shadow-brand-500/20">
              ⚡
            </span>
            <div>
              <h1 className="font-display font-bold text-white text-base tracking-tight">
                ArenaOps AI
              </h1>
              <span className="text-[9px] font-mono font-medium tracking-widest text-brand-500 uppercase">
                COOP-V3.5 PROTOCOL
              </span>
            </div>
          </div>
          <p className="mt-1.5 text-[10px] text-gray-400 italic font-mono leading-tight">
            "AI Chief Operations Officer"
          </p>

          {/* Navigation link list */}
          <nav className="mt-8 space-y-1.5">
            {navItems.map((item) => {
              const IconComponent = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all duration-300 text-left cursor-pointer ${
                    isActive 
                      ? "active-sidebar text-brand-500 font-bold" 
                      : "text-slate-400 hover:text-white sidebar-btn"
                  }`}
                >
                  <IconComponent className={`h-4.5 w-4.5 shrink-0 ${isActive ? "text-brand-500" : "text-slate-500"}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer with system health */}
        <div className="p-6 border-t border-white/5 bg-white/2 text-xs text-gray-500 space-y-3">
          {user && (
            <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950/40 border border-white/5 gap-2.5">
              <div className="flex items-center gap-2 overflow-hidden">
                {user.photoURL ? (
                  <img src={user.photoURL} alt="Avatar" className="h-7 w-7 rounded-full border border-brand-500/30" referrerPolicy="no-referrer" />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-500/20 text-brand-500 text-[10px] font-bold uppercase font-mono">
                    {user.email?.slice(0, 2) || "OP"}
                  </span>
                )}
                <div className="overflow-hidden text-left">
                  <p className="text-[10px] text-white font-semibold font-sans truncate">{user.displayName || "Operator"}</p>
                  <p className="text-[9px] text-slate-400 font-mono truncate">{user.email}</p>
                </div>
              </div>
              <button
                onClick={() => signOut(auth)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition"
                title="Sign Out"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <div className="flex items-center justify-between">
            <span>Grid Link Status</span>
            <span className="flex items-center gap-1 text-cyber-green font-semibold">
              <span className="h-1.5 w-1.5 rounded-full bg-cyber-green animate-pulse" />
              Connected
            </span>
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <span>System Auditing</span>
            <span className="text-gray-400 font-mono font-bold">100% Ready</span>
          </div>
        </div>
      </aside>

      {/* MAIN VIEW CONTENT CONTAINER */}
      <main className="flex-1 flex flex-col min-w-0 z-10 relative">
        {/* Top Header */}
        <header className="p-6 border-b border-white/5 bg-[#0a0a0c]/20 backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs text-brand-500 font-semibold tracking-widest uppercase font-display">
              {navItems.find(item => item.id === activeTab)?.label}
            </div>
            <p className="text-xs text-slate-400 mt-0.5 font-sans">
              Stadium Operational Command Center • Active Tournament Phase
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs font-mono text-slate-400">
            <span className="text-slate-500 text-xs">UTC TIME: {new Date().toLocaleTimeString()}</span>
          </div>
        </header>

        {/* View render block */}
        <div className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto overflow-y-auto">
          {activeTab === "dashboard" && (
            <HomeDashboard 
              status={status} 
              onSimulateStatus={simulateStatusUpdate} 
              matches={matches} 
            />
          )}
          {activeTab === "command" && <CommandCenter />}
          {activeTab === "scheduler" && (
            <MatchScheduler onScheduleGenerated={handleScheduleGenerated} />
          )}
          {activeTab === "volunteers" && <VolunteerManager />}
          {activeTab === "incidents" && <IncidentCopilot />}
          {activeTab === "announcements" && <AnnouncementStudio />}
          {activeTab === "fan" && <FanAssistant />}
          {activeTab === "insights" && <InsightsPanel />}
          {activeTab === "after-match" && <AfterMatch />}
        </div>
      </main>

    </div>
  );
}
