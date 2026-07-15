import { useState } from "react";
import { 
  Award, Sparkles, Loader2, FileText, CheckCircle, MailCheck, Trophy, Landmark, TrendingUp 
} from "lucide-react";

export default function AfterMatch() {
  const [loading, setLoading] = useState(false);
  const [appreciated, setAppreciated] = useState(false);
  
  const [reportMarkdown, setReportMarkdown] = useState(`### 🏁 After-Match AI Operations Performance Report
**Event: Grand Championship Finals | Attendance: 48,500**

#### 🏆 1. Tournament Operational Summary
The Metropolis Championship Finals concluded successfully with zero high-severity incidents. Gate clearances, public parking exits, and medical response units completed active shifts ahead of regional baseline projections.

#### 📊 2. Operational Performance Analytics
- **Gate Inflow Peak**: 142 turnstile scans per minute (Gate 3).
- **Post-Match Evacuation**: Clearance of all stands accomplished in **28 minutes**.
- **Auxiliary Activation**: Gate 3-B turnstiles opened for 12 minutes to distribute subway crowds.
- **Energy Infrastructure Peak**: 420kW recorded; stable safety margin maintained.

#### 🤝 3. Sponsor & VIP Suite Wrap-Up
- VIP Luxury Suites: 94.6% Guest satisfaction index.
- Brand Sponsor impressions: **1.2 Million digital stadium impressions** logged via ribbon displays.

#### 📢 4. Incident Analytics & Lessons Learned
- **Gate 3 Localized Congestion**: Pre-scanning mobile tickets 50m back successfully averted bottlenecking, decreasing average wait from 14 mins to 4 mins.
- **Slippery tiles at Gate B**: Dispatched maintenance in 4 mins to set traction carpets. Recommendation: Place permanent rubber grips.`);

  const generateReport = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/after-match-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      const data = await response.json();
      if (data.success && data.report) {
        setReportMarkdown(data.report.markdown);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleAppreciate = () => {
    setAppreciated(true);
    setTimeout(() => {
      setAppreciated(false);
    }, 4000);
  };

  return (
    <div className="space-y-6" id="after-match-tab">
      {/* 1. Header Banner */}
      <div className="rounded-2xl glass p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h3 className="font-display font-semibold text-white text-lg flex items-center gap-2">
            <Trophy className="h-5 w-5 text-cyber-yellow animate-pulse" />
            After Match AI Analytics & Reporting
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl font-sans">
            Compile the tournament operations report instantly. Aggregates crowd flows, incident frequencies, energy peaks, and sponsor metrics into unified executive briefs.
          </p>
        </div>

        <button
          onClick={generateReport}
          disabled={loading}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-brand-600 to-brand-700 hover:from-brand-500 hover:to-brand-600 text-xs font-semibold text-white shadow-lg transition-all cursor-pointer disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin font-mono" />
              Auditing Event Logs...
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5" />
              Generate Post-Match Audit
            </>
          )}
        </button>
      </div>

      {/* 2. Quick Highlight Metrics Card Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Attendance Cleared */}
        <div className="rounded-xl glass p-5">
          <div className="flex justify-between items-start text-xs font-medium text-slate-400 uppercase tracking-widest font-display">
            <span>Stadium Clearance</span>
            <CheckCircle className="h-4 w-4 text-cyber-green" />
          </div>
          <h4 className="text-2xl font-bold font-display text-white mt-3">28 Minutes</h4>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed font-sans">
            All 48,500 seats fully evacuated. 12% faster than last championship baseline due to proactive subway transport sync.
          </p>
        </div>

        {/* Sponsor Engagement */}
        <div className="rounded-xl glass p-5">
          <div className="flex justify-between items-start text-xs font-medium text-slate-400 uppercase tracking-widest font-display">
            <span>Sponsor Value</span>
            <Landmark className="h-4 w-4 text-cyber-blue" />
          </div>
          <h4 className="text-2xl font-bold font-display text-white mt-3">1.2M Impressions</h4>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed font-sans">
            Ribbon billboard display exposures. VIP corporate suite guests rating operations at 9.4 / 10 overall.
          </p>
        </div>

        {/* Volunteer Appreciation dispatch */}
        <div className="rounded-xl glass p-5 flex flex-col justify-between h-36">
          <div className="flex justify-between items-start text-xs font-medium text-slate-400 uppercase tracking-widest font-display">
            <span>Volunteer appreciation</span>
            <Award className="h-4 w-4 text-cyber-yellow" />
          </div>
          
          <button
            onClick={handleAppreciate}
            className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#050507] hover:bg-[#050507]/80 text-xs font-semibold text-white border border-white/5 transition-all cursor-pointer action-card"
          >
            <MailCheck className="h-4 w-4 text-cyber-green" />
            Distribute Digital Thank-Yous
          </button>
          
          <p className="text-[10px] text-slate-500 font-sans">
            Send digital thank-you notes, shifts certifications, and stadium concession tokens to all 42 volunteers.
          </p>
        </div>
      </div>

      {/* 3. Success Toast Notification for Volunteers Appreciation */}
      {appreciated && (
        <div className="fixed bottom-6 right-6 p-4 rounded-xl border border-cyber-green/30 bg-[#0a0a0c]/95 backdrop-blur-md neon-glow-green text-xs font-semibold text-white flex items-center gap-2 animate-bounce z-50">
          <span className="p-1.5 rounded-lg bg-cyber-green/15 text-cyber-green">
            ✓
          </span>
          <div>
            <p className="font-bold text-cyber-green font-display">Thank-You Letters Dispatched!</p>
            <p className="text-slate-400 mt-0.5 font-sans">Concession vouchers successfully delivered to 42 active volunteer terminals.</p>
          </div>
        </div>
      )}

      {/* 4. Display Report Markdown */}
      <div className="rounded-2xl glass p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-white/5 pb-3">
          <FileText className="h-5 w-5 text-brand-500" />
          <h4 className="font-display font-semibold text-sm text-white">Post-Match Audit Output Preview</h4>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <Loader2 className="h-8 w-8 text-brand-500 animate-spin mb-3 font-mono" />
            <p className="text-xs text-slate-400 font-sans">Querying match records database...</p>
          </div>
        ) : (
          <div className="rounded-xl bg-[#050507] p-5 border border-white/5 max-h-[420px] overflow-y-auto">
            <p className="text-xs text-slate-300 whitespace-pre-line leading-relaxed font-sans">
              {reportMarkdown}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
