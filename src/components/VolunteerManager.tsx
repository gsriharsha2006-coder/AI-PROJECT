import { useState, useEffect } from "react";
import { 
  Users, CheckCircle2, XCircle, RefreshCw, Loader2, ShieldAlert, Sparkles, UserCheck 
} from "lucide-react";
import { collection, onSnapshot, setDoc, doc, updateDoc } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { Volunteer } from "../types";

export default function VolunteerManager() {
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [loading, setLoading] = useState<string | null>(null);
  const [aiReason, setAiReason] = useState<string | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  // Sync volunteer roster from Firestore in real-time
  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, "volunteers"),
      (snapshot) => {
        const list: Volunteer[] = [];
        snapshot.forEach((doc) => {
          list.push(doc.data() as Volunteer);
        });

        if (list.length === 0) {
          // Auto-seed if empty
          const defaultVolunteers: Volunteer[] = [
            { id: "V-1", name: "Marcus Vance", skills: ["Ticket scanning", "First Aid"], availability: "Available", assignedRole: "Gate Staff Coordinator", assignedZone: "Gate A" },
            { id: "V-2", name: "Sarah Jenkins", skills: ["First Aid", "Trauma care"], availability: "Available", assignedRole: "Medical Response Team A", assignedZone: "East Stand Patrol" },
            { id: "V-3", name: "Dr. Robert Chen", skills: ["Physician", "Emergency response"], availability: "Available", assignedRole: "Lead Trauma Doctor", assignedZone: "Tunnel 4 Medical Room" },
            { id: "V-4", name: "Liam Kowalski", skills: ["Traffic management", "Logistics"], availability: "Available", assignedRole: "Parking Supervisor", assignedZone: "Sector Blue Lot" },
            { id: "V-5", name: "Emily Rose", skills: ["Media operations", "Hospitality"], availability: "Available", assignedRole: "Media Liaison Officer", assignedZone: "Press Box Center" },
            { id: "V-6", name: "Jessica Alvarez", skills: ["Ticket scanning", "Customer Support"], availability: "Available", assignedRole: "Turnstile Operator", assignedZone: "Gate B" },
            { id: "V-7", name: "Rajesh Kumar", skills: ["Security Control", "Logistics"], availability: "Available", assignedRole: "General Stand Steward", assignedZone: "West Grandstand" },
            { id: "V-8", name: "Claire Dupont", skills: ["Customer Support", "Hospitality"], availability: "Available", assignedRole: "Hospitality Host", assignedZone: "VIP Suite 2" }
          ];
          defaultVolunteers.forEach(async (v) => {
            try {
              await setDoc(doc(db, "volunteers", v.id), v);
            } catch (err) {
              handleFirestoreError(err, OperationType.CREATE, `volunteers/${v.id}`);
            }
          });
        } else {
          list.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true, sensitivity: 'base' }));
          setVolunteers(list);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, "volunteers");
      }
    );
    return () => unsub();
  }, []);

  const toggleAvailability = async (id: string) => {
    const target = volunteers.find(v => v.id === id);
    if (!target) return;

    const newAvailability = target.availability === "Available" ? "Unavailable" : "Available";
    
    // Create preview update locally for fluid UI transition
    const updatedVolunteers = volunteers.map(v => {
      if (v.id === id) {
        return { 
          ...v, 
          availability: newAvailability, 
          assignedRole: newAvailability === "Unavailable" ? null : v.assignedRole,
          assignedZone: newAvailability === "Unavailable" ? null : v.assignedZone
        } as Volunteer;
      }
      return v;
    });

    try {
      // First, update the target volunteer status in Firestore
      await setDoc(doc(db, "volunteers", id), {
        ...target,
        availability: newAvailability,
        assignedRole: newAvailability === "Unavailable" ? null : target.assignedRole,
        assignedZone: newAvailability === "Unavailable" ? null : target.assignedZone
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `volunteers/${id}`);
    }

    // If marked unavailable, perform AI reallocation
    if (newAvailability === "Unavailable") {
      setLoading(id);
      setAiReason(null);
      setHighlightedId(null);

      try {
        const response = await fetch("/api/volunteer-manager/reallocate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            volunteers: updatedVolunteers,
            unavailableId: id
          })
        });
        const data = await response.json();
        if (data.success && data.reallocations.length > 0) {
          const realloc = data.reallocations[0];
          
          // Update the reallocated volunteer in Firestore
          const reallocTarget = volunteers.find(v => v.id === realloc.volunteerId);
          if (reallocTarget) {
            await updateDoc(doc(db, "volunteers", realloc.volunteerId), {
              assignedRole: realloc.role,
              assignedZone: realloc.zone
            });
          }

          setAiReason(data.reason);
          setHighlightedId(realloc.volunteerId);
        } else {
          setAiReason("AI Rationale: No compatible back-ups available. Central Operations emergency broadcast initiated.");
        }
      } catch (err) {
        console.error("Reallocation error:", err);
      } finally {
        setLoading(null);
      }
    } else {
      setAiReason(null);
      setHighlightedId(null);
    }
  };

  return (
    <div className="space-y-6" id="volunteer-tab">
      {/* 1. Header and AI Insight banner */}
      <div className="rounded-2xl glass p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h3 className="font-display font-semibold text-white text-lg flex items-center gap-2">
            <Users className="h-5 w-5 text-brand-500 animate-pulse" />
            AI Volunteer & Staffing Manager
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl font-sans">
            Continuously monitors staff check-ins and active sectors. Mark any staff member unavailable to trigger instantaneous AI reallocation, re-balancing roles to safeguard high-risk stadium zones.
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="px-3 py-1.5 rounded-lg bg-cyber-green/10 text-cyber-green border border-cyber-green/20 font-semibold">
            Available: {volunteers.filter(v => v.availability === "Available").length}
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-cyber-red/10 text-cyber-red border border-cyber-red/20 font-semibold">
            Unavailable: {volunteers.filter(v => v.availability === "Unavailable").length}
          </div>
        </div>
      </div>

      {/* 2. Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Volunteers Table Panel */}
        <div className="lg:col-span-8 rounded-2xl glass overflow-hidden">
          <div className="p-4 border-b border-white/5 bg-slate-950/40">
            <h4 className="font-display font-semibold text-sm text-white">Active Operational Staff Roster</h4>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-white/5">
              <thead>
                <tr className="bg-slate-950/20 text-[10px] uppercase font-semibold text-slate-400 tracking-wider font-display">
                  <th className="px-5 py-3 text-left">Staff Name</th>
                  <th className="px-5 py-3 text-left">Credentials & Skills</th>
                  <th className="px-5 py-3 text-left">Assignment Zone</th>
                  <th className="px-5 py-3 text-left">Operational Role</th>
                  <th className="px-5 py-3 text-left">Status</th>
                  <th className="px-5 py-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm">
                {volunteers.map((vol) => (
                  <tr 
                    key={vol.id} 
                    className={`transition-all ${
                      highlightedId === vol.id ? "bg-cyber-green/5 border-l-2 border-cyber-green" : "hover:bg-white/5"
                    }`}
                  >
                    {/* Name */}
                    <td className="px-5 py-4 whitespace-nowrap">
                      <div className="font-medium text-white">{vol.name}</div>
                      <div className="text-[10px] text-gray-500 font-mono mt-0.5">{vol.id}</div>
                    </td>

                    {/* Skills */}
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {vol.skills.map((s, idx) => (
                          <span key={idx} className="text-[9px] px-2 py-0.5 rounded bg-white/5 text-slate-400 border border-white/5">
                            {s}
                          </span>
                        ))}
                      </div>
                    </td>

                    {/* Zone */}
                    <td className="px-5 py-4 whitespace-nowrap text-gray-300">
                      {vol.assignedZone || <span className="text-gray-600 italic">Unassigned</span>}
                    </td>

                    {/* Role */}
                    <td className="px-5 py-4">
                      {vol.assignedRole ? (
                        <span className={`text-xs ${highlightedId === vol.id ? "text-cyber-green font-semibold" : "text-gray-300"}`}>
                          {vol.assignedRole}
                        </span>
                      ) : (
                        <span className="text-gray-600 italic">Unassigned</span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="px-5 py-4 whitespace-nowrap">
                      {vol.availability === "Available" ? (
                        <span className="inline-flex items-center gap-1.5 text-xs text-cyber-green bg-cyber-green/10 px-2.5 py-0.5 rounded-full border border-cyber-green/20">
                          <CheckCircle2 className="h-3 w-3" />
                          On Post
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs text-cyber-red bg-cyber-red/10 px-2.5 py-0.5 rounded-full border border-cyber-red/20 animate-pulse">
                          <XCircle className="h-3 w-3" />
                          Absent
                        </span>
                      )}
                    </td>

                    {/* Action */}
                    <td className="px-5 py-4 whitespace-nowrap text-center">
                      <button
                        onClick={() => toggleAvailability(vol.id)}
                        disabled={loading !== null}
                        className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition cursor-pointer ${
                          vol.availability === "Available"
                            ? "bg-cyber-red/10 border-cyber-red/20 text-cyber-red hover:bg-cyber-red/20"
                            : "bg-cyber-green/10 border-cyber-green/20 text-cyber-green hover:bg-cyber-green/20"
                        }`}
                      >
                        {loading === vol.id ? (
                          <Loader2 className="h-3 w-3 animate-spin mx-auto" />
                        ) : vol.availability === "Available" ? (
                          "Mark Absent"
                        ) : (
                          "Return to Post"
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* AI Rationale Panel */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl glass p-6 space-y-5 h-full flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="p-1.5 rounded-lg bg-brand-600/10 text-brand-500">
                  <Sparkles className="h-5 w-5 animate-pulse" />
                </span>
                <h4 className="font-display font-semibold text-white">Dynamic Handover Engine</h4>
              </div>

              {aiReason ? (
                <div className="rounded-xl border border-cyber-green/30 bg-cyber-green/5 p-4 space-y-3 relative overflow-hidden neon-glow-green">
                  <div className="absolute top-0 right-0 h-10 w-10 bg-gradient-to-bl from-cyber-green/10 to-transparent pointer-events-none" />
                  
                  <div className="flex items-center gap-2 text-cyber-green text-xs font-semibold uppercase tracking-wider">
                    <UserCheck className="h-4 w-4" />
                    Reallocation Authorized
                  </div>
                  
                  <p className="text-xs text-gray-300 leading-relaxed font-mono font-sans">
                    {aiReason}
                  </p>
                  
                  <div className="text-[10px] text-slate-500 flex items-center gap-1 border-t border-white/5 pt-2 font-mono">
                    <RefreshCw className="h-3 w-3 animate-spin-slow" />
                    Roster modified at {new Date().toLocaleTimeString()}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-white/5 bg-[#050507] p-5 text-center space-y-3">
                  <ShieldAlert className="h-8 w-8 text-slate-700 mx-auto" />
                  <p className="text-xs font-medium text-slate-400">Monitoring Roster Integrity</p>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    If an active team member is marked absent, the AI will immediately scan credentials, proximity, and queue loads to recommend the optimal coverage pathway.
                  </p>
                </div>
              )}
            </div>

            <div className="rounded-xl bg-[#050507] p-4 border border-white/5 text-[11px] text-slate-500 leading-relaxed font-sans space-y-1">
              <p className="font-semibold text-slate-400 uppercase tracking-wider text-[9px] mb-1">Safety Guidelines</p>
              <p>• Medical rovers must always maintain a response radius under 90 seconds.</p>
              <p>• Turnstiles require at least 1 verified scanning credentialed steward present.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
