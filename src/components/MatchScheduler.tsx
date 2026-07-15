import { useState, useEffect } from "react";
import { 
  Plus, X, Calendar, MapPin, Clock, AlertTriangle, Printer, Sparkles, Loader2, RefreshCw 
} from "lucide-react";
import { collection, onSnapshot, setDoc, doc, deleteDoc, getDocs } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { Match, ScheduleInput } from "../types";

interface MatchSchedulerProps {
  onScheduleGenerated: (fixtures: Match[]) => void;
}

export default function MatchScheduler({ onScheduleGenerated }: MatchSchedulerProps) {
  const [teams, setTeams] = useState<string[]>([
    "Phoenix Strikers FC", "Rovers United", "Prisons XI", "Titan Masters", "United FC", "Thunderbolts"
  ]);
  const [newTeam, setNewTeam] = useState("");

  const [grounds, setGrounds] = useState<string[]>([
    "Main Arena", "North Pitch", "West Dome"
  ]);
  const [newGround, setNewGround] = useState("");

  const [slots, setSlots] = useState<string[]>([
    "09:00 AM", "11:30 AM", "02:00 PM", "04:30 PM", "07:00 PM"
  ]);
  const [newSlot, setNewSlot] = useState("");

  const [restRule, setRestRule] = useState("Minimum 4 hours rest between matches per team");
  const [loading, setLoading] = useState(false);
  const [fixtures, setFixtures] = useState<Match[]>([]);

  // Real-time matches synchronization with Firestore
  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, "matches"),
      (snapshot) => {
        const matchesList: Match[] = [];
        snapshot.forEach((doc) => {
          matchesList.push(doc.data() as Match);
        });

        if (matchesList.length === 0) {
          // Auto-seed with default matches if empty
          const defaultMatches: Match[] = [
            { id: "F-101", homeTeam: "Phoenix Strikers FC", awayTeam: "Rovers United", ground: "Main Arena", timeSlot: "09:00 AM", status: "Scheduled" },
            { id: "F-102", homeTeam: "Prisons XI", awayTeam: "Titan Masters", ground: "North Pitch", timeSlot: "11:30 AM", status: "Scheduled", conflicts: ["Ground Prep Conflict: North Pitch maintenance finishes 5 mins late"] },
            { id: "F-103", homeTeam: "United FC", awayTeam: "Thunderbolts", ground: "West Dome", timeSlot: "02:00 PM", status: "Scheduled" },
            { id: "F-104", homeTeam: "Rovers United", awayTeam: "Titan Masters", ground: "Main Arena", timeSlot: "07:00 PM", status: "Scheduled", conflicts: ["Team Rest Warning: Rovers United has less than 4 hours rest"], restWarning: true }
          ];
          defaultMatches.forEach(async (m) => {
            try {
              await setDoc(doc(db, "matches", m.id), m);
            } catch (err) {
              handleFirestoreError(err, OperationType.CREATE, `matches/${m.id}`);
            }
          });
        } else {
          matchesList.sort((a, b) => a.id.localeCompare(b.id));
          setFixtures(matchesList);
          onScheduleGenerated(matchesList);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, "matches");
      }
    );
    return () => unsub();
  }, []);

  const addTeam = () => {
    if (newTeam.trim() && !teams.includes(newTeam.trim())) {
      setTeams([...teams, newTeam.trim()]);
      setNewTeam("");
    }
  };

  const removeTeam = (item: string) => {
    setTeams(teams.filter(t => t !== item));
  };

  const addGround = () => {
    if (newGround.trim() && !grounds.includes(newGround.trim())) {
      setGrounds([...grounds, newGround.trim()]);
      setNewGround("");
    }
  };

  const removeGround = (item: string) => {
    setGrounds(grounds.filter(g => g !== item));
  };

  const addSlot = () => {
    if (newSlot.trim() && !slots.includes(newSlot.trim())) {
      setSlots([...slots, newSlot.trim()]);
      setNewSlot("");
    }
  };

  const removeSlot = (item: string) => {
    setSlots(slots.filter(s => s !== item));
  };

  const generateSchedule = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/smart-scheduler", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teams,
          grounds,
          slots,
          restRules: restRule
        })
      });
      const data = await response.json();
      if (data.success && data.fixtures) {
        // Delete all old matches
        const querySnapshot = await getDocs(collection(db, "matches"));
        const deletePromises = querySnapshot.docs.map(docSnapshot => deleteDoc(doc(db, "matches", docSnapshot.id)));
        await Promise.all(deletePromises);

        // Upload new fixtures to Firestore
        const writePromises = (data.fixtures as Match[]).map(async (m) => {
          try {
            await setDoc(doc(db, "matches", m.id), m);
          } catch (err) {
            handleFirestoreError(err, OperationType.CREATE, `matches/${m.id}`);
          }
        });
        await Promise.all(writePromises);
      }
    } catch (e) {
      console.error("Scheduling error:", e);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="scheduler-tab">
      {/* INPUT CONTROLS PANEL */}
      <div className="lg:col-span-5 space-y-4">
        <div className="rounded-2xl glass p-6 space-y-5">
          <div className="flex items-center gap-2 mb-2">
            <span className="p-1.5 rounded-lg bg-brand-600/10 text-brand-500">
              <Calendar className="h-5 w-5" />
            </span>
            <h3 className="font-display font-semibold text-white text-base">Match Scheduling Inputs</h3>
          </div>

          {/* Teams Input */}
          <div>
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest font-display">Teams Registered</label>
            <div className="flex gap-2 mt-2">
              <input
                type="text"
                placeholder="Add Team..."
                value={newTeam}
                onChange={(e) => setNewTeam(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addTeam()}
                className="flex-1 px-3 py-2 rounded-lg bg-[#050507] border border-white/10 text-white text-sm focus:outline-none focus:border-brand-500 transition"
              />
              <button 
                onClick={addTeam}
                className="p-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white transition cursor-pointer"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2.5 max-h-32 overflow-y-auto pr-1">
              {teams.map((t, idx) => (
                <span key={idx} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/5 border border-white/10 text-xs text-slate-300">
                  {t}
                  <button onClick={() => removeTeam(t)} className="text-gray-500 hover:text-cyber-red transition">
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Grounds / Pitches */}
          <div>
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest font-display">Grounds / Pitches</label>
            <div className="flex gap-2 mt-2">
              <input
                type="text"
                placeholder="Add Stadium Ground..."
                value={newGround}
                onChange={(e) => setNewGround(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addGround()}
                className="flex-1 px-3 py-2 rounded-lg bg-[#050507] border border-white/10 text-white text-sm focus:outline-none focus:border-brand-500 transition"
              />
              <button 
                onClick={addGround}
                className="p-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white transition cursor-pointer"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {grounds.map((g, idx) => (
                <span key={idx} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/5 border border-white/10 text-xs text-slate-300">
                  {g}
                  <button onClick={() => removeGround(g)} className="text-gray-500 hover:text-cyber-red transition">
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Time Slots */}
          <div>
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest font-display">Available Time Slots</label>
            <div className="flex gap-2 mt-2">
              <input
                type="text"
                placeholder="Add Slot (e.g. 10:00 AM)..."
                value={newSlot}
                onChange={(e) => setNewSlot(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addSlot()}
                className="flex-1 px-3 py-2 rounded-lg bg-[#050507] border border-white/10 text-white text-sm focus:outline-none focus:border-brand-500 transition"
              />
              <button 
                onClick={addSlot}
                className="p-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white transition cursor-pointer"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {slots.map((s, idx) => (
                <span key={idx} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/5 border border-white/10 text-xs text-slate-300">
                  {s}
                  <button onClick={() => removeSlot(s)} className="text-gray-500 hover:text-cyber-red transition">
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Rest Rules */}
          <div>
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest font-display">Rest Constraints & Rules</label>
            <select
              value={restRule}
              onChange={(e) => setRestRule(e.target.value)}
              className="w-full mt-2 px-3 py-2 rounded-lg bg-[#050507] border border-white/10 text-white text-sm focus:outline-none focus:border-brand-500 transition"
            >
              <option>Minimum 4 hours rest between matches per team</option>
              <option>Minimum 6 hours rest between matches per team</option>
              <option>No team plays back-to-back matches</option>
              <option>Flexible rest (High congestion allowed)</option>
            </select>
          </div>

          {/* Generate Button */}
          <button
            onClick={generateSchedule}
            disabled={loading || teams.length < 2 || grounds.length < 1}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-brand-600 to-brand-700 hover:from-brand-500 hover:to-brand-600 text-white text-sm font-semibold shadow-lg transition-all disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Optimizing Conflict Matrix...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 animate-pulse" />
                Generate AI Optimized Schedule
              </>
            )}
          </button>
        </div>
      </div>

      {/* GENERATED SCHEDULE DISPLAY */}
      <div className="lg:col-span-7">
        <div className="rounded-2xl glass h-full flex flex-col overflow-hidden relative print:bg-white print:text-black">
          
          {/* Header */}
          <div className="p-5 border-b border-white/5 bg-slate-950/40 flex items-center justify-between gap-4 print:hidden">
            <div>
              <span className="text-xs text-brand-500 font-medium tracking-wider uppercase font-display">Optimized Itinerary</span>
              <h3 className="font-display font-bold text-white text-base mt-0.5">Match Allocation Calendar</h3>
            </div>
            
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-medium text-gray-300 hover:text-white border border-white/10 transition cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              Export & Print PDF
            </button>
          </div>

          {/* Schedule Body */}
          <div className="flex-1 p-6 space-y-4 overflow-y-auto max-h-[580px] bg-slate-950/10">
            <div className="hidden print:block mb-6">
              <h1 className="text-2xl font-bold text-black font-display">ArenaOps AI - Smart Match Schedule</h1>
              <p className="text-xs text-gray-600 mt-1">Exported on: {new Date().toLocaleDateString()}</p>
              <p className="text-xs text-gray-600">Rest Constraint Rule: {restRule}</p>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center p-12 text-center h-full">
                <Loader2 className="h-10 w-10 text-brand-500 animate-spin mb-3" />
                <p className="text-sm font-medium text-white">Triggering AI Scheduler Constraints Engine...</p>
                <p className="text-xs text-gray-500 mt-1">Mapping grounds, balancing travel paths, and evaluating rest periods...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3">
                {fixtures.map((fix) => (
                  <div 
                    key={fix.id} 
                    className="p-4 rounded-xl bg-slate-950/40 border border-white/5 hover:border-brand-500/20 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 print:border-black print:text-black print:bg-transparent"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-brand-500/10 text-brand-500 font-bold border border-brand-500/20 print:border-black print:text-black">
                          {fix.id}
                        </span>
                        <div className="flex items-center gap-1 text-xs text-gray-400 font-medium">
                          <Clock className="h-3.5 w-3.5 text-cyber-blue" />
                          {fix.timeSlot}
                        </div>
                      </div>
                      <h4 className="font-display font-bold text-white text-base print:text-black">
                        {fix.homeTeam} <span className="text-gray-500 font-normal">vs</span> {fix.awayTeam}
                      </h4>
                      <p className="text-xs text-gray-400 flex items-center gap-1.5 print:text-black">
                        <MapPin className="h-3.5 w-3.5 text-cyber-green" />
                        Pitch: {fix.ground}
                      </p>
                    </div>

                    <div className="space-y-1.5 text-right flex flex-col items-end">
                      {fix.conflicts && fix.conflicts.map((c, idx) => (
                        <span key={idx} className="text-[10px] px-2.5 py-1 rounded bg-cyber-red/10 text-cyber-red border border-cyber-red/20 font-medium inline-flex items-center gap-1">
                          <AlertTriangle className="h-3 w-3" />
                          {c}
                        </span>
                      ))}
                      {fix.restWarning && (
                        <span className="text-[10px] px-2.5 py-1 rounded bg-cyber-yellow/10 text-cyber-yellow border border-cyber-yellow/20 font-medium inline-flex items-center gap-1">
                          <AlertTriangle className="h-3 w-3" />
                          Rest Warning
                        </span>
                      )}
                      <span className="text-xs font-medium text-cyber-green bg-cyber-green/5 px-2.5 py-0.5 rounded-full border border-cyber-green/10">
                        {fix.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
