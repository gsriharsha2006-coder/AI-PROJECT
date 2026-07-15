import { useState } from "react";
import { 
  Compass, Send, HelpCircle, MapPin, Sparkles, Loader2, ArrowRight, CornerDownRight 
} from "lucide-react";

export default function FanAssistant() {
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  
  const [fanResponse, setFanResponse] = useState<{
    answer: string;
    mapHighlight: string;
    checklist: string[];
  }>({
    answer: "Welcome to the Arena Fan Kiosk! How can I help you navigate the championship grounds today? Click any of the quick-navigate topics below or type your question directly.",
    mapHighlight: "none",
    checklist: [
      "Select a destination or ask a question",
      "Observe the stadium vector map indicators",
      "Follow corresponding neon color paths inside the venue"
    ]
  });

  const quickQuestions = [
    { label: "🚗 Where do I park?", q: "Where is the public parking zone?" },
    { label: "🎟️ Where is Gate B?", q: "Where is Gate B located?" },
    { label: "🚾 Nearest restroom?", q: "Where is the nearest restroom or bathroom?" },
    { label: "🍔 Food courts?", q: "Where can I buy food, beer and drinks?" },
    { label: "🏥 Medical room?", q: "Where is the first aid or medical room?" },
    { label: "💺 Seat finder?", q: "How do I find my row and seat?" }
  ];

  const handleKioskSubmit = async (queryText: string) => {
    if (!queryText.trim()) return;
    setLoading(true);
    try {
      const response = await fetch("/api/fan-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: queryText })
      });
      const data = await response.json();
      if (data.success && data.fanResponse) {
        setFanResponse(data.fanResponse);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setInputText("");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="fan-tab">
      {/* LEFT COLUMN: INTERACTIVE STADIUM MAP */}
      <div className="lg:col-span-6 space-y-4">
        <div className="rounded-2xl glass p-6 space-y-4">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-cyber-blue/10 text-cyber-blue">
              <Compass className="h-5 w-5" />
            </span>
            <h3 className="font-display font-semibold text-white">Live Kiosk Navigation Map</h3>
          </div>

          <p className="text-xs text-slate-400 font-sans">
            A real-time visual blueprint of Metropolis National Arena. Current focus area highlights dynamically based on your navigation queries.
          </p>

          {/* Stadium Vector Map Container */}
          <div className="relative aspect-square w-full max-w-md mx-auto rounded-xl bg-[#050507] border border-white/5 overflow-hidden p-6 flex flex-col justify-between">
            {/* Ambient Background Grid lines representing seating rows */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none" />

            {/* Stadium Shape Mockup using pure Tailwind elements */}
            <div className="relative flex-1 flex items-center justify-center">
              {/* Outer Outer Circle (Parking Zone) */}
              <div className={`absolute h-72 w-72 rounded-full border border-dashed transition-all duration-500 flex items-center justify-center ${
                fanResponse.mapHighlight === "parking" 
                  ? "border-cyber-yellow bg-cyber-yellow/5 scale-105 neon-glow-yellow" 
                  : "border-white/10"
              }`}>
                <span className="absolute top-1 text-[9px] font-mono text-gray-500 font-semibold uppercase">🚗 WEST PARKING</span>
              </div>

              {/* Gate B Circle Focus */}
              <div className={`absolute top-12 right-12 h-14 w-14 rounded-full border flex items-center justify-center transition-all duration-500 ${
                fanResponse.mapHighlight === "gate_b"
                  ? "border-cyber-blue bg-cyber-blue/10 scale-110 neon-glow-blue"
                  : "border-white/10"
              }`}>
                <span className="text-[8px] font-mono text-gray-500 font-bold">🎟️ GATE B</span>
              </div>

              {/* Seating / Stadium Stand Ring */}
              <div className={`absolute h-48 w-48 rounded-full border-4 transition-all duration-500 flex items-center justify-center ${
                fanResponse.mapHighlight === "seating"
                  ? "border-cyber-purple bg-cyber-purple/5 neon-glow-purple"
                  : "border-slate-800 bg-slate-900/60"
              }`}>
                <span className="text-[9px] font-mono text-gray-500 font-semibold tracking-wide">GRANDSTANDS</span>
              </div>

              {/* Food Court Center Area */}
              <div className={`absolute h-28 w-28 rounded-full border flex items-center justify-center transition-all duration-500 ${
                fanResponse.mapHighlight === "food_court"
                  ? "border-cyber-yellow bg-cyber-yellow/10 scale-105 neon-glow-yellow"
                  : "border-white/5 bg-slate-950/40"
              }`}>
                <span className="text-[8px] font-mono text-gray-500 font-bold uppercase">🍔 FOOD PLAZA</span>
              </div>

              {/* Restroom Icon Block */}
              <div className={`absolute bottom-20 left-20 h-10 w-10 rounded border flex items-center justify-center transition-all duration-500 ${
                fanResponse.mapHighlight === "restroom"
                  ? "border-cyber-green bg-cyber-green/10 scale-110 neon-glow-green"
                  : "border-white/5"
              }`}>
                <span className="text-xs">🚾</span>
              </div>

              {/* Medical Room Block */}
              <div className={`absolute bottom-20 right-20 h-10 w-10 rounded border flex items-center justify-center transition-all duration-500 ${
                fanResponse.mapHighlight === "medical"
                  ? "border-cyber-red bg-cyber-red/10 scale-110 neon-glow-red"
                  : "border-white/5"
              }`}>
                <span className="text-xs">🏥</span>
              </div>

              {/* Central Pitch / Field */}
              <div className="absolute h-14 w-20 rounded-md border border-cyber-green/30 bg-cyber-green/10 flex items-center justify-center">
                <span className="text-[8px] font-mono text-cyber-green font-bold">PITCH</span>
              </div>
            </div>

            {/* Map Legend indicators */}
            <div className="flex flex-wrap items-center justify-center gap-4 border-t border-white/5 pt-3 text-[10px] text-slate-400 font-mono">
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-cyber-yellow" /> Parking
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-cyber-blue" /> Gate B
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-cyber-green" /> Restroom
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-cyber-red" /> First Aid
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: CHAT INTERFACE & LISTS */}
      <div className="lg:col-span-6 space-y-4">
        <div className="rounded-2xl glass p-6 h-full flex flex-col justify-between min-h-[480px]">
          
          <div className="space-y-5 flex-1 flex flex-col">
            {/* Header / Brand */}
            <div className="border-b border-white/5 pb-4 flex items-center justify-between">
              <div>
                <span className="text-xs text-brand-500 font-medium uppercase font-display tracking-wider">AI Stadium Host</span>
                <h4 className="font-display font-bold text-white text-base">Guest Assistance Terminal</h4>
              </div>
              <HelpCircle className="h-5 w-5 text-slate-500" />
            </div>

            {/* AI Answer Bubble */}
            <div className="flex-1 space-y-4">
              <div className="rounded-xl bg-[#050507] border border-white/5 p-4 relative">
                <div className="absolute -top-2 left-4 px-2 py-0.5 rounded bg-brand-500/10 text-brand-500 border border-brand-500/20 text-[9px] font-semibold uppercase tracking-widest flex items-center gap-1 font-mono">
                  <Sparkles className="h-2.5 w-2.5 animate-pulse" />
                  Kiosk AI Host
                </div>

                {loading ? (
                  <div className="flex items-center gap-2 text-xs text-slate-400 p-2 font-sans">
                    <Loader2 className="h-4 w-4 animate-spin text-brand-500" />
                    Calculating physical route vectors...
                  </div>
                ) : (
                  <p className="text-xs text-slate-300 leading-relaxed font-sans pt-1">
                    {fanResponse.answer}
                  </p>
                )}
              </div>

              {/* Wayfinding directions steps checklist */}
              <div className="space-y-2">
                <h5 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-display">Step-by-Step Wayfinding Path</h5>
                <div className="space-y-1.5">
                  {fanResponse.checklist.map((step, idx) => (
                    <div 
                      key={idx} 
                      className="flex items-start gap-2 p-2 rounded bg-[#050507]/40 border border-white/5 text-xs text-slate-300 transition duration-300 hover:border-brand-500/10 action-card"
                    >
                      <CornerDownRight className="h-3.5 w-3.5 text-cyber-blue shrink-0 mt-0.5" />
                      <span className="font-sans">{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Input Panel and Quick Questions Grid */}
          <div className="border-t border-white/5 pt-4 space-y-4">
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {quickQuestions.map((qq, idx) => (
                <button
                  key={idx}
                  disabled={loading}
                  onClick={() => handleKioskSubmit(qq.q)}
                  className="px-2 py-1.5 rounded-lg bg-slate-950/30 hover:bg-slate-950/60 text-[10px] text-slate-300 text-left border border-white/5 hover:border-brand-500/20 transition truncate cursor-pointer action-card"
                >
                  {qq.label}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Ask: Where is my row? Where are snacks?"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleKioskSubmit(inputText)}
                className="flex-1 px-3 py-2 rounded-lg bg-[#050507] border border-white/10 text-white text-xs focus:outline-none focus:border-brand-500 transition"
              />
              <button
                onClick={() => handleKioskSubmit(inputText)}
                disabled={loading || !inputText.trim()}
                className="p-2 px-4 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold flex items-center gap-1 transition cursor-pointer disabled:opacity-50"
              >
                <Send className="h-3 w-3" />
                Query
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
