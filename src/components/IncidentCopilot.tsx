import { useState, useEffect } from "react";
import { 
  ShieldAlert, Send, Radio, Megaphone, Smartphone, CheckSquare, 
  FileText, Loader2, Sparkles, AlertCircle, HeartPulse, CloudRain, Users 
} from "lucide-react";
import { collection, onSnapshot, setDoc, doc, updateDoc, query, orderBy, limit } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { Incident } from "../types";

export default function IncidentCopilot() {
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeIncident, setActiveIncident] = useState<Incident | null>(null);

  const [logs, setLogs] = useState<string[]>([
    "Incident Copilot Initialized. Listening for steward dispatch logs..."
  ]);

  // Real-time synchronization of the latest active incident from Firestore
  useEffect(() => {
    const q = query(collection(db, "incidents"), orderBy("createdAt", "desc"), limit(1));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        if (snapshot.empty) {
          // Auto-seed with default incident if empty
          const defaultIncident: Incident & { createdAt: string } = {
            id: "INC-9042",
            description: "Gate 3 overcrowded due to train delay",
            severity: "High",
            status: "Investigating",
            reportedAt: new Date().toLocaleTimeString(),
            actions: [
              "Halt incoming metro shuttle dropoffs for 10 minutes to clear queuing space.",
              "Open auxiliary scanning lines G3-A and G3-B.",
              "Deploy 4 mobile ticket-scanning stewards 50m back into the queue.",
              "Establish steel barriers to divide the crowd into structured queue lines."
            ],
            requiredTeams: ["Security Patrol Team B", "Ticketing Support Group", "Steward Lead"],
            communication: {
              pa: "Attention visitors approaching Gate 3: Please have your tickets ready. You can also proceed to Gate 4 which currently has zero wait times.",
              sms: "ALERT: Gate 3 experiencing temporary surge. Security Team B dispatching for barrier control. Ticketing rovers go active.",
              staff: "Steward Briefing: Initiate queue-splitting. Filter VIP tickets and families into designated priority side-corridors."
            },
            checklist: [
              { task: "Secure steel crowd barrier deployment", completed: false },
              { task: "Deploy 4 ticket-scanning rovers", completed: true },
              { task: "Broadcast auxiliary routing instructions on sound towers", completed: false },
              { task: "Sync regional transit shuttle dispatch coordinates", completed: false }
            ],
            reportMarkdown: `### 📝 OFFICIAL INCIDENT REPORT: GATE 3 CONGESTION
**Incident ID: INC-9042 | Response Priority: High**

#### 📋 Summary Evaluation
At approximately **10:43 AM**, a peak congestion warning was registered at the Gate 3 turnstiles. Real-time scanning analytics flagged wait times exceeding **12 minutes** due to a concentrated regional metro dropoff surge.

#### 🛡️ Mitigation Actions
Primary mitigation involves queue pre-validation and auxiliary gate activation to expand access bandwidth. Security Patrol Team B has been deployed to lead queue partitioning and barrier controls.`,
            createdAt: new Date().toISOString()
          };

          setDoc(doc(db, "incidents", defaultIncident.id), defaultIncident).catch(err => {
            handleFirestoreError(err, OperationType.CREATE, `incidents/${defaultIncident.id}`);
          });
        } else {
          const latestDoc = snapshot.docs[0];
          setActiveIncident({
            ...latestDoc.data() as Incident,
            id: latestDoc.id
          });
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, "incidents");
      }
    );
    return () => unsub();
  }, []);

  const quickTriggers = [
    { text: "Heavy rain starting over field.", icon: CloudRain, label: "Rain Protocol" },
    { text: "Gate 3 overcrowded due to train delay.", icon: Users, label: "Gate Congestion" },
    { text: "Player injured on Main Pitch.", icon: HeartPulse, label: "Player Injury" },
  ];

  const handleIncidentSubmit = async (desc: string) => {
    if (!desc.trim()) return;
    setLoading(true);
    const logId = `INC-${Math.floor(Math.random() * 9000 + 1000)}`;
    setLogs(prev => [...prev, `AI processing emergency report: "${desc}"...`]);
    try {
      const response = await fetch("/api/incident-copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: desc })
      });
      const data = await response.json();
      if (data.success && data.incident) {
        const newIncident = {
          ...data.incident,
          id: logId,
          description: desc,
          status: "Open",
          reportedAt: new Date().toLocaleTimeString(),
          createdAt: new Date().toISOString()
        };

        await setDoc(doc(db, "incidents", logId), newIncident);
        setLogs(prev => [...prev, `Mitigation plan compiled & persisted for incident: ${desc}`]);
      }
    } catch (e) {
      console.error(e);
      setLogs(prev => [...prev, `Error compiling incident. Standard fallback offline.`]);
    } finally {
      setLoading(false);
      setInputText("");
    }
  };

  const toggleChecklist = async (idx: number) => {
    if (!activeIncident) return;
    const updatedChecklist = [...activeIncident.checklist];
    updatedChecklist[idx].completed = !updatedChecklist[idx].completed;

    try {
      await updateDoc(doc(db, "incidents", activeIncident.id), {
        checklist: updatedChecklist
      });
      setLogs(prev => [...prev, `Checklist item updated in cloud: "${updatedChecklist[idx].task}"`]);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `incidents/${activeIncident.id}`);
    }
  };

  const getSeverityStyle = (sev: string) => {
    switch (sev) {
      case "Critical": return "bg-cyber-red/20 text-cyber-red border-cyber-red/30 neon-glow-red";
      case "High": return "bg-cyber-yellow/20 text-cyber-yellow border-cyber-yellow/30 neon-glow-yellow";
      case "Medium": return "bg-cyber-blue/20 text-cyber-blue border-cyber-blue/30 neon-glow-blue";
      default: return "bg-cyber-green/20 text-cyber-green border-cyber-green/30";
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="incident-tab">
      {/* LEFT COLUMN: INCIDENT REPORTING & TEMPLATES */}
      <div className="lg:col-span-5 space-y-4">
        <div className="rounded-2xl glass p-6 space-y-5">
          <div className="flex items-center gap-2 mb-2">
            <span className="p-1.5 rounded-lg bg-cyber-red/10 text-cyber-red">
              <ShieldAlert className="h-5 w-5 animate-pulse" />
            </span>
            <h3 className="font-display font-semibold text-white">Live Incident Logger</h3>
          </div>
          
          <p className="text-xs text-slate-400 leading-relaxed">
            Describe any active stadium emergency, weather disruption, crowd congestion, or facility breakdown. The AI will output instant severity ratings, response plans, and communications.
          </p>

          {/* Quick Triggers */}
          <div className="space-y-2">
            <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider font-display">Template Triggers</label>
            <div className="grid grid-cols-1 gap-2">
              {quickTriggers.map((t, idx) => (
                <button
                  key={idx}
                  disabled={loading}
                  onClick={() => handleIncidentSubmit(t.text)}
                  className="flex items-center justify-between p-3 rounded-xl border border-white/5 bg-slate-950/20 action-card text-left transition group cursor-pointer disabled:opacity-50"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="p-1.5 rounded bg-white/5 text-gray-300 group-hover:text-white transition">
                      <t.icon className="h-4 w-4" />
                    </span>
                    <span className="text-xs text-slate-300 group-hover:text-white transition font-sans">{t.label}</span>
                  </div>
                  <span className="text-[10px] text-gray-500 italic group-hover:translate-x-1 transition-all">Trigger &gt;&gt;</span>
                </button>
              ))}
            </div>
          </div>

          {/* Manual Input */}
          <div className="pt-2">
            <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider font-display">Manual Despatch</label>
            <div className="flex gap-2 mt-2">
              <input
                type="text"
                placeholder="Describe: Pipe burst, Drone alert, Spill..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleIncidentSubmit(inputText)}
                className="flex-1 px-3 py-2 rounded-lg bg-[#050507] border border-white/10 text-white text-sm focus:outline-none focus:border-cyber-red/50 transition"
              />
              <button 
                onClick={() => handleIncidentSubmit(inputText)}
                disabled={loading || !inputText.trim()}
                className="p-2.5 rounded-lg bg-cyber-red/80 hover:bg-cyber-red text-white transition cursor-pointer disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Live Logs Terminal */}
        <div className="rounded-xl bg-[#050507] p-4 border border-white/5 font-mono text-[10px] leading-relaxed">
          <h4 className="text-gray-500 font-semibold mb-2 uppercase tracking-widest text-[9px]">Emergency Dispatch Logs</h4>
          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {logs.map((l, idx) => (
              <div key={idx} className="text-gray-400">
                <span className="text-cyber-red font-bold">&gt;&gt;</span> {l}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: AI RESPONSE COPILOT */}
      <div className="lg:col-span-7">
        <div className="rounded-2xl glass min-h-[500px] flex flex-col justify-between overflow-hidden relative">
          
          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
              <Loader2 className="h-10 w-10 text-cyber-red animate-spin" />
              <div>
                <h4 className="font-display font-medium text-white text-base">Compiling AI Incident Matrix</h4>
                <p className="text-xs text-gray-500 mt-1 max-w-sm">
                  Calculating risk severity score, generating localized PA script versions, and assigning steward emergency checklists...
                </p>
              </div>
            </div>
          ) : activeIncident ? (
            <div className="flex-1 flex flex-col">
              {/* Header */}
              <div className="p-5 border-b border-white/5 bg-slate-950/40 flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] px-2.5 py-0.5 rounded border font-bold uppercase tracking-wider ${getSeverityStyle(activeIncident.severity)}`}>
                      {activeIncident.severity}
                    </span>
                    <span className="text-xs text-gray-500 font-mono">
                      Reported: {activeIncident.reportedAt}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-white text-lg mt-2 tracking-tight">
                    {activeIncident.description}
                  </h3>
                </div>

                <span className="text-[10px] px-2.5 py-1 rounded-full bg-cyber-red/10 text-cyber-red border border-cyber-red/20 font-bold uppercase">
                  {activeIncident.status}
                </span>
              </div>

              {/* Responder split grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 border-b border-white/5 divide-y md:divide-y-0 md:divide-x divide-white/5">
                {/* Required teams */}
                <div className="p-5 space-y-2">
                  <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-widest font-display flex items-center gap-1.5">
                    <span className="h-1 w-1.5 rounded bg-cyber-blue" />
                    Emergency Dispatch Units
                  </h4>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {activeIncident.requiredTeams.map((team, idx) => (
                      <span key={idx} className="text-xs px-2.5 py-1 rounded bg-cyber-blue/10 text-cyber-blue border border-cyber-blue/20 font-medium">
                        🛡️ {team}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Quick actions */}
                <div className="p-5 space-y-2">
                  <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-widest font-display flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded bg-cyber-green" />
                    Immediate Directives
                  </h4>
                  <div className="space-y-1 mt-2">
                    {activeIncident.actions.slice(0, 3).map((act, idx) => (
                      <div key={idx} className="text-xs text-gray-300 flex items-start gap-1.5">
                        <span className="text-cyber-green font-bold">•</span>
                        <span>{act}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Dynamic Interactive Checklist */}
              <div className="p-5 border-b border-white/5 bg-slate-950/20">
                <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-widest font-display mb-3 flex items-center gap-1.5">
                  <CheckSquare className="h-4 w-4 text-cyber-green" />
                  Live Recovery Checklist (Click to toggle resolution)
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {activeIncident.checklist.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => toggleChecklist(idx)}
                      className={`flex items-center gap-3 p-3 rounded-xl border text-left transition duration-300 cursor-pointer ${
                        item.completed 
                          ? "bg-cyber-green/5 border-cyber-green/20 text-gray-400" 
                          : "bg-slate-950/40 border-white/5 hover:border-white/15 text-white"
                      }`}
                    >
                      <span className={`h-4.5 w-4.5 shrink-0 rounded border flex items-center justify-center transition-all ${
                        item.completed ? "bg-cyber-green border-cyber-green text-slate-950" : "border-white/20 bg-slate-900"
                      }`}>
                        {item.completed && <span className="font-bold text-[10px]">✓</span>}
                      </span>
                      <span className={`text-xs leading-snug ${item.completed ? "line-through text-gray-500" : ""}`}>
                        {item.task}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Communications Tab */}
              <div className="p-5 space-y-3">
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-widest font-display flex items-center gap-1.5">
                  <Radio className="h-4 w-4 text-brand-500" />
                  AI Generated Comms Broadcast Matrix
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {/* PA system */}
                  <div className="rounded-xl bg-[#050507] p-3 border border-white/5 space-y-2">
                    <div className="flex items-center gap-1.5 text-cyber-blue text-xs font-semibold font-display">
                      <Megaphone className="h-3.5 w-3.5" />
                      PA Broadcaster Script
                    </div>
                    <p className="text-[11px] text-slate-300 italic leading-relaxed font-sans">
                      "{activeIncident.communication.pa}"
                    </p>
                  </div>
                  {/* SMS Alert */}
                  <div className="rounded-xl bg-[#050507] p-3 border border-white/5 space-y-2">
                    <div className="flex items-center gap-1.5 text-cyber-yellow text-xs font-semibold font-display">
                      <Smartphone className="h-3.5 w-3.5" />
                      Volunteer SMS Broadcast
                    </div>
                    <p className="text-[11px] text-slate-300 font-mono leading-relaxed">
                      {activeIncident.communication.sms}
                    </p>
                  </div>
                  {/* Lead Steward briefing */}
                  <div className="rounded-xl bg-[#050507] p-3 border border-white/5 space-y-2">
                    <div className="flex items-center gap-1.5 text-cyber-purple text-xs font-semibold font-display">
                      <Radio className="h-3.5 w-3.5" />
                      Steward Radio Dispatch
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed font-sans">
                      {activeIncident.communication.staff}
                    </p>
                  </div>
                </div>
              </div>

              {/* Official report markdown preview */}
              <div className="p-5 bg-slate-950/40 border-t border-white/5">
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-widest font-display mb-2 flex items-center gap-1.5">
                  <FileText className="h-4 w-4 text-slate-400" />
                  Official Incident Report Preview
                </h4>
                <div className="rounded-xl bg-[#050507] p-4 border border-white/5 max-h-40 overflow-y-auto">
                  <p className="text-xs text-slate-400 leading-relaxed whitespace-pre-line font-mono">
                    {activeIncident.reportMarkdown}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-gray-500">
              <AlertCircle className="h-12 w-12 text-slate-700 mb-3" />
              <p className="text-sm font-medium text-gray-400">Monitoring Stadium Incidents</p>
              <p className="text-xs max-w-xs mt-1">Please log an emergency dispatch on the left hand panel to launch the AI Incident Copilot console.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
