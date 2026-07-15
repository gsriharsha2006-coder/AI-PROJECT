import { useState } from "react";
import { 
  Sparkles, Shield, AlertTriangle, Users, FileText, CheckCircle2, 
  Layers, Copy, ArrowRight, Loader2, Download, Zap, Terminal 
} from "lucide-react";
import { AICommandResponse } from "../types";

export default function CommandCenter() {
  const [activeReport, setActiveReport] = useState<AICommandResponse | null>({
    title: "OPS-SUMMARY: Comprehensive Stadium Readiness Audit",
    timestamp: new Date().toISOString(),
    type: "Summary",
    markdown: `### 📊 Comprehensive Stadium Readiness Audit
**Current Operational Score: 94/100 | Live Arena Telemetry active**

#### ⏱️ Current Status Indicators
- **Access Turnstiles**: 100% Operational (all gates responding)
- **Staffing Ratio**: 93.3% Present (42/45 active volunteers in position)
- **Medical Hubs**: Fully stocked & locked (Trauma kit checks verified at 08:30)
- **Power Grid Load**: 342kW (Auxiliary backup systems fully responsive)

#### 📝 Key Recommendations
- Deploy 1 auxiliary volunteer to parking Lot West to assist flow.
- Re-verify local weather parameters at T-30 minutes.`
  });
  
  const [loading, setLoading] = useState<string | null>(null);
  const [logs, setLogs] = useState<string[]>([
    "System Initialized: All telemetry signals stable.",
    "Grid loaded: Metering is reporting 342kW usage."
  ]);

  const commandButtons = [
    { label: "Generate Today's Match Plan", icon: FileText, desc: "Formulate event timeline, schedules, and team arrivals.", color: "text-cyber-blue border-cyber-blue/10" },
    { label: "Create Volunteer Roster", icon: Users, desc: "Assign gate stewards, medical rovers, and parking crew.", color: "text-cyber-green border-cyber-green/10" },
    { label: "Predict Bottlenecks", icon: AlertTriangle, desc: "Assess high-traffic zones, metro arrival peaks, and lines.", color: "text-cyber-yellow border-cyber-yellow/10" },
    { label: "Generate Emergency Plan", icon: Shield, desc: "Create evacuation guidelines, command matrix, and safety zones.", color: "text-cyber-red border-cyber-red/10" },
    { label: "Optimize Staff Allocation", icon: Zap, desc: "Dynamic shift adjustment based on queue length predictions.", color: "text-cyber-purple border-cyber-purple/10" },
    { label: "Summarize Stadium Status", icon: CheckCircle2, desc: "Fetch immediate operations overview & readiness auditing.", color: "text-slate-400 border-white/5" },
  ];

  const triggerCommand = async (commandLabel: string) => {
    setLoading(commandLabel);
    setLogs(prev => [...prev, `AI processing request: "${commandLabel}"...`]);
    try {
      const response = await fetch("/api/command-center", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ command: commandLabel })
      });
      const data = await response.json();
      if (data.success) {
        setActiveReport(data.file);
        setLogs(prev => [...prev, `Generated report: "${data.file.title}"`]);
      }
    } catch (e) {
      console.error(e);
      setLogs(prev => [...prev, `Error generating report. Using offline safe data.`]);
    } finally {
      setLoading(null);
    }
  };

  const copyToClipboard = () => {
    if (activeReport) {
      navigator.clipboard.writeText(activeReport.markdown);
      setLogs(prev => [...prev, "Report copied to clipboard!"]);
    }
  };

  // Ultra-clean Custom Markdown Parser for Beautiful Layouts without raw MD tags
  const renderMarkdown = (text: string) => {
    const lines = text.split("\n");
    return lines.map((line, idx) => {
      // Headers
      if (line.startsWith("### ")) {
        return (
          <h3 key={idx} className="font-display font-bold text-lg text-white mt-5 mb-3 flex items-center gap-2 border-b border-white/5 pb-1">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
            {line.replace("### ", "")}
          </h3>
        );
      }
      if (line.startsWith("#### ")) {
        return (
          <h4 key={idx} className="font-display font-semibold text-sm uppercase tracking-wider text-brand-500 mt-4 mb-2">
            {line.replace("#### ", "")}
          </h4>
        );
      }
      // Bullet items
      if (line.trim().startsWith("- ")) {
        const content = line.trim().replace("- ", "");
        const parts = content.split(":");
        if (parts.length > 1) {
          return (
            <li key={idx} className="text-sm text-gray-300 ml-4 list-disc mb-1.5 leading-relaxed">
              <strong className="text-white">{parts[0]}:</strong>{parts.slice(1).join(":")}
            </li>
          );
        }
        return (
          <li key={idx} className="text-sm text-gray-300 ml-4 list-disc mb-1.5 leading-relaxed">
            {content}
          </li>
        );
      }
      // Ordered items
      if (/^\d+\.\s/.test(line.trim())) {
        const content = line.trim().replace(/^\d+\.\s/, "");
        const parts = content.split(":");
        return (
          <div key={idx} className="flex gap-2 text-sm text-gray-300 ml-2 mb-2 leading-relaxed">
            <span className="text-brand-500 font-mono font-bold">{line.trim().match(/^\d+/)?.[0]}.</span>
            <div>
              {parts.length > 1 ? (
                <>
                  <strong className="text-white">{parts[0]}:</strong>{parts.slice(1).join(":")}
                </>
              ) : (
                content
              )}
            </div>
          </div>
        );
      }
      // Blockquotes
      if (line.startsWith("> ")) {
        return (
          <div key={idx} className="border-l-4 border-brand-500/50 bg-brand-500/5 px-4 py-3 rounded-r-lg my-4 italic text-sm text-gray-300 leading-relaxed">
            {line.replace("> ", "")}
          </div>
        );
      }
      // Tables
      if (line.startsWith("|")) {
        // Skip header delimiter rows e.g. | :--- |
        if (line.includes("---")) return null;
        const cols = line.split("|").map(c => c.trim()).filter(c => c !== "");
        const isHeader = idx === 0 || (idx > 0 && lines[idx - 1].startsWith("###") || lines[idx - 2]?.startsWith("###"));
        return (
          <div key={idx} className="overflow-x-auto">
            <table className="min-w-full divide-y divide-white/5 my-1">
              <tbody>
                <tr className="hover:bg-white/5 transition">
                  {cols.map((col, cIdx) => (
                    <td key={cIdx} className={`px-4 py-2.5 text-xs ${isHeader ? "font-bold text-white uppercase tracking-wider" : "text-gray-300"}`}>
                      {col}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        );
      }
      // Empty line
      if (line.trim() === "") {
        return <div key={idx} className="h-2" />;
      }
      // Bold accent parsing
      if (line.startsWith("**") && line.endsWith("**")) {
        return (
          <p key={idx} className="text-sm font-semibold text-brand-500 my-1">
            {line.replace(/\*\*/g, "")}
          </p>
        );
      }
      // Standard Paragraph
      return (
        <p key={idx} className="text-sm text-gray-300 leading-relaxed my-2">
          {line}
        </p>
      );
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="command-center-tab">
      {/* LEFT COLUMN: ACTION BUTTONS */}
      <div className="lg:col-span-5 space-y-4">
        <div className="rounded-2xl glass p-6">
          <div className="flex items-center gap-2 mb-3">
            <span className="p-1.5 rounded-lg bg-brand-600/10 text-brand-500">
              <Sparkles className="h-5 w-5" />
            </span>
            <h3 className="font-display font-semibold text-lg text-white">AI Operations Suite</h3>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed mb-6">
            Click any operational query below. ArenaOps AI will consult the current schedule, staff databases, weather updates, and telemetry scores to compile instant directives.
          </p>

          <div className="grid grid-cols-1 gap-3">
            {commandButtons.map((btn, idx) => (
              <button
                key={idx}
                disabled={loading !== null}
                onClick={() => triggerCommand(btn.label)}
                className={`relative flex items-start gap-3 p-4 rounded-xl text-left border border-white/5 bg-slate-950/20 action-card group disabled:opacity-50 cursor-pointer ${btn.color}`}
              >
                <span className="p-2 rounded-lg bg-white/5 text-gray-300 group-hover:text-white transition">
                  <btn.icon className="h-5 w-5" />
                </span>
                <div className="flex-1">
                  <div className="flex items-center gap-1">
                    <span className="font-display font-medium text-white text-sm">{btn.label}</span>
                    {loading === btn.label ? (
                      <Loader2 className="h-3.5 w-3.5 text-brand-500 animate-spin" />
                    ) : (
                      <ArrowRight className="h-3 w-3 text-gray-500 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-400 leading-relaxed font-sans">{btn.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Live Command Logs Terminal */}
        <div className="rounded-xl bg-[#050507] p-4 border border-white/5 font-mono text-[11px] leading-relaxed relative overflow-hidden">
          <div className="absolute top-2 right-2 flex items-center gap-1.5 text-cyber-green text-[10px] font-semibold uppercase tracking-wider bg-cyber-green/10 px-2 py-0.5 rounded border border-cyber-green/20">
            <Terminal className="h-3 w-3 animate-pulse" />
            VIGIL CONSOLE
          </div>
          <h4 className="text-gray-500 font-semibold mb-2 uppercase tracking-widest text-[10px]">Real-Time AI Logs</h4>
          <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
            {logs.map((log, idx) => (
              <div key={idx} className="text-gray-400">
                <span className="text-brand-500 font-bold">&gt;&gt;</span> {log}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: AI RESPONSE CARD */}
      <div className="lg:col-span-7">
        <div className="rounded-2xl glass h-full flex flex-col overflow-hidden relative min-h-[500px]">
          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
              <div className="relative flex items-center justify-center">
                <div className="h-16 w-16 rounded-full border-2 border-brand-500/20 animate-ping absolute" />
                <div className="h-12 w-12 rounded-full border-2 border-brand-500 border-t-transparent animate-spin flex items-center justify-center" />
              </div>
              <div>
                <h4 className="font-display font-medium text-white text-base">ArenaOps AI Generating Plan</h4>
                <p className="text-xs text-gray-500 mt-1 max-w-sm">
                  Querying stadium occupancy parameters, consulting transit routes, and analyzing weather profiles to output precise action items...
                </p>
              </div>
            </div>
          ) : activeReport ? (
            <div className="flex-1 flex flex-col">
              {/* Header */}
              <div className="p-5 border-b border-white/5 bg-slate-950/40 flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] px-2 py-0.5 rounded bg-brand-500/10 text-brand-500 border border-brand-500/20 font-bold uppercase tracking-wider">
                      {activeReport.type}
                    </span>
                    <span className="text-xs text-gray-500">
                      Generated {new Date(activeReport.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-white text-base mt-1 tracking-tight">
                    {activeReport.title}
                  </h3>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={copyToClipboard}
                    className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white border border-white/10 transition cursor-pointer"
                    title="Copy Report"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => {
                      const element = document.createElement("a");
                      const file = new Blob([activeReport.markdown], {type: 'text/plain'});
                      element.href = URL.createObjectURL(file);
                      element.download = `${activeReport.title.replace(/[\s:]/g, '_')}.txt`;
                      document.body.appendChild(element);
                      element.click();
                      document.body.removeChild(element);
                      setLogs(prev => [...prev, `Report exported: ${element.download}`]);
                    }}
                    className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white border border-white/10 transition cursor-pointer"
                    title="Export File"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Markdown Content */}
              <div className="flex-1 p-6 overflow-y-auto max-h-[580px] bg-slate-950/20">
                <div className="space-y-4">
                  {renderMarkdown(activeReport.markdown)}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-gray-500">
              <Terminal className="h-12 w-12 text-slate-700 mb-3" />
              <p className="text-sm font-medium text-gray-400">Command Center Standby</p>
              <p className="text-xs max-w-xs mt-1">Select any operational command query on the left to initialize the AI Chief Operations Officer.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
