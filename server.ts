import express, { Request, Response } from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Google Gemini SDK
const apiKey = process.env.GEMINI_API_KEY;
const isApiAvailable = !!apiKey && apiKey !== "MY_GEMINI_API_KEY" && apiKey.trim() !== "";

let ai: GoogleGenAI | null = null;
if (isApiAvailable) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

console.log(`[ArenaOps AI Backend] Gemini API Key configured: ${isApiAvailable ? "YES" : "NO (using smart fallback)"}`);

// Helper to check and execute via Gemini or Fallback
async function generateWithGemini(prompt: string, schema: any, fallbackFunc: () => any) {
  if (isApiAvailable && ai) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: schema,
          temperature: 0.2,
        },
      });
      const text = response.text;
      if (text) {
        return JSON.parse(text);
      }
    } catch (error) {
      console.error("[Gemini API Error] Failed to generate, using fallback. Error:", error);
    }
  }
  return fallbackFunc();
}

// 1. Live Stadium Operational Status (Mock Database representing stadium IoT sensors)
let currentStadiumStatus = {
  readinessScore: 94,
  volunteerStatus: { available: 42, total: 45, gate: 12, medical: 6, field: 15, security: 9 },
  medicalReady: true,
  securityReady: true,
  parkingStatus: "Filling",
  parkingPercentage: 72,
  energyUsage: 342, // in kW
  alertsCount: 2,
  countdownMinutes: 145,
};

app.get("/api/stadium-status", (req: Request, res: Response) => {
  res.json({ success: true, status: currentStadiumStatus });
});

// Update status simulation trigger (e.g. increments/decrements for realistic feel)
app.post("/api/stadium-status/simulate", (req: Request, res: Response) => {
  currentStadiumStatus.parkingPercentage = Math.min(100, Math.max(10, currentStadiumStatus.parkingPercentage + (Math.random() > 0.5 ? 2 : -2)));
  currentStadiumStatus.energyUsage = Math.max(100, currentStadiumStatus.energyUsage + Math.floor(Math.random() * 10 - 5));
  currentStadiumStatus.countdownMinutes = Math.max(0, currentStadiumStatus.countdownMinutes - 1);
  if (currentStadiumStatus.parkingPercentage >= 90) {
    currentStadiumStatus.parkingStatus = "Full";
  } else if (currentStadiumStatus.parkingPercentage >= 50) {
    currentStadiumStatus.parkingStatus = "Filling";
  } else {
    currentStadiumStatus.parkingStatus = "Normal";
  }
  res.json({ success: true, status: currentStadiumStatus });
});

// 2. AI Command Center
app.post("/api/command-center", async (req: Request, res: Response) => {
  const { command } = req.body;
  const prompt = `You are the AI Chief Operations Officer for a world-class stadium tournament.
Generate a comprehensive, actionable response for the command: "${command}".
Return a JSON object containing:
- title: A specific professional title for this operational file
- markdown: A beautiful, detailed, structured markdown report with sections, statistics, and specific action items
- type: A string categorizing the task ("Plan" | "Roster" | "Risk" | "Emergency" | "Allocation" | "Summary")
- timestamp: The current ISO timestamp.`;

  const schema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      markdown: { type: Type.STRING },
      type: { type: Type.STRING },
      timestamp: { type: Type.STRING },
    },
    required: ["title", "markdown", "type", "timestamp"],
  };

  const result = await generateWithGemini(prompt, schema, () => {
    // Highly-detailed fallbacks
    const now = new Date().toISOString();
    switch (command) {
      case "Generate Today's Match Plan":
        return {
          title: "OPS-FILE: Match Day Phase 1 Operational Plan",
          type: "Plan",
          timestamp: now,
          markdown: `### 🏟️ Match Day Phase 1 Operational Plan
**Prepared by ArenaOps AI | Target: Championship Finals**

#### ⏱️ Operational Timeline
- **T-4 Hours (08:00 AM)**: Perimeter gates activated. All security posts fully manned.
- **T-2 Hours (10:00 AM)**: Public transport shuttles operational. Parking zones A/B open.
- **T-1 Hour (11:00 AM)**: Ticket turnstiles active. Concession terminals initialized.
- **T-30 Mins (11:30 AM)**: Medical emergency vehicle standby. Team buses arrived and cleared.

#### 🎯 Strategic Objectives
1. **Zero Gate Congestion**: Monitor Gate 3 & 4 (historical high-load points). Hold secondary volunteer pool for immediate deployment.
2. **Medical Patrol Coverage**: 6 roaming medical responders distributed across East and North stands.
3. **VIP Security Protocol**: Escort coverage active in Zone C corridor starting T-45 mins.

> 💡 **AI COO Recommendation**: Increase gate personnel at Gate 3 by 15% between 10:30 AM and 11:15 AM based on ticketholder parking allocation data.`,
        };
      case "Create Volunteer Roster":
        return {
          title: "OPS-ROSTER: Dynamic Shift Allocation Matrix",
          type: "Roster",
          timestamp: now,
          markdown: `### 📋 Dynamic Volunteer Shift Allocation Matrix
**Aesthetic Staffing Distribution | Operational Readiness**

| Sector | Headcount Assigned | Primary Supervisor | Current Post Status |
| :--- | :---: | :--- | :--- |
| **Gate A Turnstiles** | 8 | Marcus Vance |🟢 Active - On Time |
| **West Stand Stewards** | 12 | Sarah Jenkins |🟢 Active - On Time |
| **Medical Response Team A** | 4 | Dr. Robert Chen |🟢 Ready - In Position |
| **Parking Sector Blue** | 6 | Liam Kowalski |🟡 Transitioning Shift |
| **Media Zone Logistics** | 5 | Emily Rose |🟢 Active - On Time |

#### 🛠️ Key Operations Guidelines
- All volunteers must check-in at Sector 4 Control Room to receive credentials and radio equipment.
- Rotations are set on 2-hour intervals to avoid fatigue under intense sun/heat rules.`,
        };
      case "Predict Bottlenecks":
        return {
          title: "AI-RISK: Operational Bottleneck Predictor",
          type: "Risk",
          timestamp: now,
          markdown: `### 🔍 Predictive Bottleneck Risk Analysis
**Target Match: El Clásico Arena | Predicted Attendance: 52,000**

#### ⚠️ High Risk Zones Detected

1. **Gate 3 Ticket Scanning (Risk: High | Est. Delay: 14 mins)**
   - **Trigger**: High volume of Metro Shuttle passengers arriving simultaneously.
   - **Mitigation**: Deploy 3 standby roaming ticket validators to scan tickets 30m prior to turnstiles.

2. **West Food Court Concourse (Risk: Medium | Peak Load: T-15 mins)**
   - **Trigger**: Intermission rush from Stands B and D.
   - **Mitigation**: Pre-order pickups active on Arena App. Redirect signage to lesser-used North Plaza.

3. **North Parking Exit (Risk: High | Post-Match Time)**
   - **Trigger**: Funneling 4 lanes into 1 regional road.
   - **Mitigation**: Trigger digital signage to divert 30% of traffic through Route 5 Bypass.`,
        };
      case "Generate Emergency Plan":
        return {
          title: "OPS-EMERGENCY: Rapid Response Action Plan",
          type: "Emergency",
          timestamp: now,
          markdown: `### 🚨 Rapid Emergency Response Action Plan
**Crisis Code: Amber (Severe Weather / Sudden Evacuation Ready)**

#### 🏃‍♂️ Immediate Protocol
1. **PA Studio Broadcast**: Trigger pre-loaded announcement #3 (Weather delay/seek shelter in concourse).
2. **Access Control**: Switch all 48 turnstiles to "Free Exit Flow" mode instantly.
3. **Medical Standby**: Position primary trauma vehicle at Gate 4 tunnel. Deploy second responder team to West Grandstand stairs.
4. **Energy Management**: Divert 40% auxiliary power to emergency exit lighting and sound systems.

#### 📞 Command Contact Matrix
- **Incident Commander**: Channel 1 (Ext: 900)
- **Medical Dispatch**: Channel 3 (Ext: 911)
- **Security & Police Liaison**: Channel 2 (Ext: 905)
- **Facility Power Grid Control**: Channel 4 (Ext: 902)`,
        };
      case "Optimize Staff Allocation":
        return {
          title: "AI-STAFF: High-Efficiency Redeployment Order",
          type: "Allocation",
          timestamp: now,
          markdown: `### ⚡ High-Efficiency Staff Redeployment Order
**Dynamic Allocation Matrix based on Real-Time Inflow**

#### 🔄 Reallocation Action Steps
- **Gate 1 (Underutilized)** ➡️ **Gate 3 (Overloaded)**
  - *Action*: Shift 4 staff members immediately. 
  - *Reason*: Gate 1 arrival peak passed 20 minutes ago; Gate 3 current wait time exceeds 12 minutes.
- **South Stand Rovers** ➡️ **East Stand Family Enclosure**
  - *Action*: Reallocate 2 medical responders.
  - *Reason*: Temperature reports indicate high sun exposure in East Stand.

> 💬 **Staffing Command Note**: Ensure all radio supervisors acknowledge shift re-assignments within 180 seconds.`,
        };
      case "Summarize Stadium Status":
        default:
        return {
          title: "OPS-SUMMARY: Comprehensive Stadium Readiness Audit",
          type: "Summary",
          timestamp: now,
          markdown: `### 📊 Comprehensive Stadium Readiness Audit
**Current Operational Score: 94/100 | Target Event: Standard Match Day**

#### 💡 System Metrics at a Glance
- **Access Gates**: 100% Operational (All 24 lanes responding)
- **Staffing Ratio**: 96% Present (42 out of 45 scheduled volunteers in position)
- **Emergency Medical Systems**: 100% Prepared (Critical Trauma Kit verified at 08:30)
- **Power Grid Load**: 342kW (Under threshold, stable reserve active)
- **Parking Lots**: 72% Capacity (East parking zone full, West zone holding 120 free slots)

#### 📝 Recommended Actions
- Deploy additional volunteer to parking West to help guide late arrivals.
- Refresh weather sensors at T-30 minutes.`,
        };
    }
  });

  res.json({ success: true, file: result });
});

// 3. Smart Match Scheduler
app.post("/api/smart-scheduler", async (req: Request, res: Response) => {
  const { teams, grounds, slots, restRules } = req.body;

  const prompt = `You are an expert sports tournament scheduler. Create a complete, conflict-free match schedule.
Teams: ${JSON.stringify(teams)}
Grounds: ${JSON.stringify(grounds)}
Available Time Slots: ${JSON.stringify(slots)}
Rest Rules: ${restRules}

Rules:
- Generate fixtures that maximize balance.
- Avoid conflicts where a ground or team is scheduled twice at the same time.
- Identify rest rule conflicts if teams play too closely.
- Identify travel conflicts if grounds are far apart.

Return a JSON object containing an array of "fixtures".
Each fixture must have:
- id: A unique string
- homeTeam: String
- awayTeam: String
- ground: String
- timeSlot: String
- status: 'Scheduled'
- conflicts: Array of string warnings if any conflict or warning is detected (e.g. rest rules, travel times, ground double booking)
- restWarning: Boolean (true if team has less rest than ideal, false otherwise).`;

  const schema = {
    type: Type.OBJECT,
    properties: {
      fixtures: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            homeTeam: { type: Type.STRING },
            awayTeam: { type: Type.STRING },
            ground: { type: Type.STRING },
            timeSlot: { type: Type.STRING },
            status: { type: Type.STRING },
            conflicts: { type: Type.ARRAY, items: { type: Type.STRING } },
            restWarning: { type: Type.BOOLEAN },
          },
          required: ["id", "homeTeam", "awayTeam", "ground", "timeSlot", "status"],
        },
      },
    },
    required: ["fixtures"],
  };

  const result = await generateWithGemini(prompt, schema, () => {
    // Elegant fallback scheduling logic
    const fixtures = [];
    let idCounter = 101;
    
    // Simple round robin generation based on provided parameters
    const safeTeams = teams && teams.length > 0 ? teams : ["Strikers FC", "Rovers United", "Prisons XI", "Titan Masters", "United FC", "Thunderbolts"];
    const safeGrounds = grounds && grounds.length > 0 ? grounds : ["Main Arena", "North Pitch", "West Dome"];
    const safeSlots = slots && slots.length > 0 ? slots : ["09:00 AM", "11:30 AM", "02:00 PM", "04:30 PM"];

    // Generate pairing fixtures
    for (let i = 0; i < safeTeams.length; i += 2) {
      if (i + 1 < safeTeams.length) {
        const home = safeTeams[i];
        const away = safeTeams[i+1];
        const ground = safeGrounds[Math.floor(i / 2) % safeGrounds.length];
        const slot = safeSlots[Math.floor(i / 2) % safeSlots.length];
        
        fixtures.push({
          id: `F-${idCounter++}`,
          homeTeam: home,
          awayTeam: away,
          ground: ground,
          timeSlot: slot,
          status: "Scheduled" as const,
          conflicts: i === 0 ? ["Minor Ground Prep Conflict (Prior match finishing 5 mins late)"] : [],
          restWarning: i === 2,
        });
      }
    }

    // Add another match to make it interesting
    if (safeTeams.length > 3) {
      fixtures.push({
        id: `F-${idCounter++}`,
        homeTeam: safeTeams[1],
        awayTeam: safeTeams[3],
        ground: safeGrounds[0],
        timeSlot: safeSlots[safeSlots.length - 1],
        status: "Scheduled" as const,
        conflicts: ["Team Rest Warn: Rovers United plays twice today"],
        restWarning: true,
      });
    }

    return { fixtures };
  });

  res.json({ success: true, fixtures: result.fixtures });
});

// 4. AI Volunteer Manager - Live Reallocation API
app.post("/api/volunteer-manager/reallocate", async (req: Request, res: Response) => {
  const { volunteers, unavailableId } = req.body;
  
  const targetVolunteer = volunteers.find((v: any) => v.id === unavailableId);
  const affectedRole = targetVolunteer?.assignedRole || "Gate Staff";
  const affectedZone = targetVolunteer?.assignedZone || "Gate A";

  const prompt = `You are an AI Human Resources Officer for a large athletic stadium event.
Volunteer "${targetVolunteer?.name || 'Staff'}" who was assigned to "${affectedRole}" in "${affectedZone}" has just become UNAVAILABLE.
Analyze the current volunteer pool: ${JSON.stringify(volunteers)}
Generate an immediate reallocation list to cover this critical role.
Select the best available candidate with matching skills or lowest priority original assignment, and reallocate them to cover the gap.
Return a JSON object containing:
- reallocations: Array of objects, each containing:
  - volunteerId: String (the ID of the volunteer who is being moved/assigned)
  - volunteerName: String
  - role: String (new assigned role)
  - zone: String (new assigned zone)
  - status: "Reallocated"
- reason: A concise explanation of why this candidate was selected for coverage (e.g. based on skills or availability).`;

  const schema = {
    type: Type.OBJECT,
    properties: {
      reallocations: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            volunteerId: { type: Type.STRING },
            volunteerName: { type: Type.STRING },
            role: { type: Type.STRING },
            zone: { type: Type.STRING },
            status: { type: Type.STRING },
          },
          required: ["volunteerId", "volunteerName", "role", "zone", "status"],
        },
      },
      reason: { type: Type.STRING },
    },
    required: ["reallocations", "reason"],
  };

  const result = await generateWithGemini(prompt, schema, () => {
    // Fallback reallocation
    // Find someone who is "Available" and has no role, or has low-priority role like Hospitality
    const availableBackup = volunteers.find((v: any) => v.id !== unavailableId && (v.assignedRole === null || v.assignedRole === "Hospitality" || v.skills.includes(affectedRole)));
    
    if (availableBackup) {
      return {
        reallocations: [
          {
            volunteerId: availableBackup.id,
            volunteerName: availableBackup.name,
            role: affectedRole,
            zone: affectedZone,
            status: "Reallocated",
          }
        ],
        reason: `Selected ${availableBackup.name} due to compatible skill match and high proximity to ${affectedZone}.`,
      };
    } else {
      return {
        reallocations: [],
        reason: "No backup available. Emergency notification triggered for stand-by staff.",
      };
    }
  });

  res.json({ success: true, reallocations: result.reallocations, reason: result.reason });
});

// 5. Live Incident Copilot
app.post("/api/incident-copilot", async (req: Request, res: Response) => {
  const { description } = req.body;

  const prompt = `You are a world-class Stadium Emergency & Operations Incident Commander.
Analyze this live incident description reported by an arena steward: "${description}"

Generate a comprehensive Incident Mitigation Plan.
Return a JSON object containing:
- severity: String ("Low" | "Medium" | "High" | "Critical")
- actions: Array of 4-5 immediate actionable bullet points
- requiredTeams: Array of 2-3 responder groups (e.g. ["Security Patrol", "Paramedic Unit Alpha", "Plumbing Techs"])
- communication: Object with:
  - pa: Recommended PA system public announcement script
  - sms: SMS alert text sent to all volunteer staff radios
  - staff: Specific briefing instructions for lead stewards
- checklist: Array of 4-5 checklists tasks, each having:
  - task: String
  - completed: Boolean (always false initially)
- reportMarkdown: A fully detailed, structured official incident report in Markdown format. This should look highly professional, with sections for Summary, Initial Evaluation, Technical Diagnostics, Team Deployment, and Long-Term Recovery.`;

  const schema = {
    type: Type.OBJECT,
    properties: {
      severity: { type: Type.STRING },
      actions: { type: Type.ARRAY, items: { type: Type.STRING } },
      requiredTeams: { type: Type.ARRAY, items: { type: Type.STRING } },
      communication: {
        type: Type.OBJECT,
        properties: {
          pa: { type: Type.STRING },
          sms: { type: Type.STRING },
          staff: { type: Type.STRING },
        },
        required: ["pa", "sms", "staff"],
      },
      checklist: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            task: { type: Type.STRING },
            completed: { type: Type.BOOLEAN },
          },
          required: ["task", "completed"],
        },
      },
      reportMarkdown: { type: Type.STRING },
    },
    required: ["severity", "actions", "requiredTeams", "communication", "checklist", "reportMarkdown"],
  };

  const result = await generateWithGemini(prompt, schema, () => {
    // Beautiful default fallback depending on what was reported
    const descLower = description.toLowerCase();
    let severity: 'Low' | 'Medium' | 'High' | 'Critical' = "Medium";
    let requiredTeams = ["Operations Control", "Gate Stewards"];
    let actions = [
      "Deploy field leads to the reported coordinate to verify magnitude.",
      "Inform the central command tower of local congestion/impact.",
      "Clear secondary pathing lines for ease of egress."
    ];
    let pa = "Attention all stadium visitors. Please proceed calmly and follow instructions from nearest stewards.";
    let sms = "ALERT: Incident reported in Sector Blue. High steward vigilance required.";
    let staff = "Steward Briefing: Ensure all access lanes remain cleared. Monitor crowd flow pacing closely.";
    let checklist = [
      { task: "Establish visual contact with incident zone", completed: false },
      { task: "Dispatch local sector response team", completed: false },
      { task: "Initialize safety zone perimeter tape", completed: false },
      { task: "Broadcasting informational update", completed: false }
    ];

    if (descLower.includes("rain") || descLower.includes("weather")) {
      severity = "Medium";
      requiredTeams = ["Grounds Crew", "Facility Maintenance", "Steward Patrol"];
      actions = [
        "Unfurl the main field protective covers immediately to prevent pitch degradation.",
        "Divert crowd from open concourses to sheltered food courts and corridors.",
        "Deploy traction mats at Gate B and Grandstand stairs to prevent slippage.",
        "Adjust external digital signages to direct fans to dry transport points."
      ];
      pa = "Attention spectators: Due to approaching light rain, play is temporarily suspended. Please seek shelter in the covered central grandstand concourse. Keep paths clear.";
      sms = "OPS: Weather Alert. Rain protocols active. Grounds crew deployment complete. Slip-hazard mitigation active at Gate 2/B.";
      staff = "Stewards: Direct visitors toward under-cover areas. Do not allow crowding near stairways.";
      checklist = [
        { task: "Secure field pitch cover deployment", completed: false },
        { task: "Position slip hazard signs at high-traffic tiles", completed: false },
        { task: "Toggle covered area drainage pumps", completed: false },
        { task: "Update television monitors with weather status", completed: false }
      ];
    } else if (descLower.includes("gate") || descLower.includes("crowd") || descLower.includes("overcrowd")) {
      severity = "High";
      requiredTeams = ["Security Response Team", "Gate Stewards Team C", "Ticketing Support"];
      actions = [
        "Halt Metro-shuttle dropoffs temporarily to allow local crowd dispersion.",
        "Open secondary auxiliary gates G3-A and G3-B to distribute inflow.",
        "Deploy 4 ticket scanning rovers 50 meters back to pre-validate barcodes.",
        "Establish steel barrier line to organize fans into neat queuing rows."
      ];
      pa = "Spectators approaching Gate 3: Please check your tickets. You may also utilize the auxiliary Gate 4 which currently has zero wait times.";
      sms = "ALERT: Gate 3 overcrowding. Security Team C deploying for barrier control. Ticketing rovers go active.";
      staff = "Stewards at G3: Initiate active queue splitting. Direct families and VIP ticket holders to designated side lines.";
      checklist = [
        { task: "Activate G3 auxiliary ticket lanes", completed: false },
        { task: "Deploy queue management steel barriers", completed: false },
        { task: "Re-route shuttle dropoff locations", completed: false },
        { task: "Broadcast G4 alternative routes on sound towers", completed: false }
      ];
    } else if (descLower.includes("injur") || descLower.includes("player") || descLower.includes("medical")) {
      severity = "Critical";
      requiredTeams = ["Field Emergency Medical Unit", "Stadium Ambulance Team", "Pitch Security Guard"];
      actions = [
        "Clear immediate field medical pathway through Tunnel 2.",
        "Deploy stretcher unit and primary paramedic team on pitch.",
        "Notify standby tournament physician at Medical Room C.",
        "Maintain stadium perimeter security to keep emergency lane absolutely open."
      ];
      pa = "Ladies and gentlemen, there is a temporary pause in play. Our medical crew is on the field. Thank you for your patience.";
      sms = "CRITICAL: Player injury reported. Ambulance route activated via Tunnel 2. Pitch security hold perimeter.";
      staff = "Field Stewards: Prevent spectator movement near tunnel entrance. Allow medical transport to pass freely.";
      checklist = [
        { task: "Clear Tunnel 2 of all non-essential personnel", completed: false },
        { task: "Dispatch Paramedic Unit Alpha to player coordinates", completed: false },
        { task: "Initialize tournament physician standby", completed: false },
        { task: "Log injury details with referee records", completed: false }
      ];
    }

    const reportMarkdown = `### 📝 OFFICIAL INCIDENT REPORT
**Control Number: IR-${Math.floor(Math.random() * 9000 + 1000)}**

#### 📋 Executive Summary
At approximately **10:43 AM**, an operations steward lodged a ticket regarding "**${description}**". The central ArenaOps AI engine calculated a **${severity}** risk severity due to physical bottlenecking and proximity variables.

#### 🛠️ Team Deployments
- **Primary Responders**: ${requiredTeams.join(", ")}
- **Equipment Standard**: Grade 2 Emergency Gear, Mobile Comms Channel 4, Emergency Evac Kits.

#### 🛡️ Operations Checklist & Mitigation Plan
The primary checklist has been distributed to active steward terminals. Immediate actions include ${actions[0]} followed by coordinating with stadium facility managers.
`;

    return { severity, actions, requiredTeams, communication: { pa, sms, staff }, checklist, reportMarkdown };
  });

  res.json({ success: true, incident: result });
});

// 6. Announcement Studio
app.post("/api/announcement-studio", async (req: Request, res: Response) => {
  const { topic, selectedTone } = req.body;

  const prompt = `You are a professional Sports Stadium Public Relations Director and PA broadcaster.
Generate customized stadium announcements for the topic: "${topic}".
Create output variations optimized for the specified tone/channel: "${selectedTone}".
Provide the announcement text for all 5 specific outputs:
- professional: For corporate sponsors, club directors, VIP newsletters
- public: Standard stadium screens and official website updates
- social: Catchy, engaging social media posts with relevant hashtags
- sms: Short, urgent, punchy texts under 160 characters
- pa: Scripted spoken broadcast announcement with phonetic pronunciation guides and delivery instructions (e.g. "[Speak slowly, with warm authority]")
Return a JSON object with these 5 keys.`;

  const schema = {
    type: Type.OBJECT,
    properties: {
      professional: { type: Type.STRING },
      public: { type: Type.STRING },
      social: { type: Type.STRING },
      sms: { type: Type.STRING },
      pa: { type: Type.STRING },
    },
    required: ["professional", "public", "social", "sms", "pa"],
  };

  const result = await generateWithGemini(prompt, schema, () => {
    // Beautiful Fallback announcements
    return {
      professional: `DEAR VALUED PARTNERS AND SUBSCRIBERS: We wish to formally notify you regarding the latest updates on ${topic}. Our operations team is executing full mitigation measures to ensure premium service and safety. Thank you for your continued support.`,
      public: `OFFICIAL NOTICE: Updates regarding ${topic} are now in effect. Please check your arena dashboard or follow stadium signs. We appreciate your cooperation as we work to keep our community safe and informed.`,
      social: `📢 Updates from Arena Control! We are actively addressing ${topic} right now. Stay tuned for live coverage! #ArenaOps #StadiumTech #MatchDayLive 🏟️✨`,
      sms: `ArenaOps Info: Update on ${topic}. Please proceed with caution, consult nearest stewards, and check the arena app for details.`,
      pa: `[Speak clearly, pausing after each sentence for echo control] "Attention all visitors. We have an important update regarding ${topic}. Please look at the overhead video screens or speak with stadium staff for assistance."`,
    };
  });

  res.json({ success: true, announcement: result });
});

// 7. Fan Assistant
app.post("/api/fan-assistant", async (req: Request, res: Response) => {
  const { question } = req.body;

  const prompt = `You are an AI Guest Experience Assistant at a smart sports stadium kiosk.
The guest is asking: "${question}"
Your goal is to provide warm, direct, helpful directions and information.
Map features available in the stadium:
- Gate B (located on the North-East side)
- Main Parking Lot (West Zone)
- Restrooms (Every level, nearest is behind Sector 14 / Ground level)
- Medical Room (Tunnel 4, Ground level)
- Food Court / Concourse Plazas (Main Central level and North Deck)
- Seat Finder (Requires Sector, Row, Seat number)

Analyze the question and return a JSON object with:
- answer: A direct, polite, easy-to-read response.
- mapHighlight: String representing the main map zone to highlight. Must be exactly one of: "parking" | "gate_b" | "food_court" | "restroom" | "medical" | "seating" | "none".
- checklist: Array of 3-4 simple walking steps (e.g. ["Walk through tunnel 4", "Turn right at concession", "Arrive in 50m"]).`;

  const schema = {
    type: Type.OBJECT,
    properties: {
      answer: { type: Type.STRING },
      mapHighlight: { type: Type.STRING },
      checklist: { type: Type.ARRAY, items: { type: Type.STRING } },
    },
    required: ["answer", "mapHighlight", "checklist"],
  };

  const result = await generateWithGemini(prompt, schema, () => {
    // Kiosk fallbacks
    const q = question.toLowerCase();
    let answer = "Welcome to ArenaOps AI Fan Desk! How can I help you navigate the championship grounds today?";
    let mapHighlight = "none";
    let checklist = ["Approach security lines", "Scan mobile ticket", "Welcome to the Arena!"];

    if (q.includes("park")) {
      answer = "Our primary public parking is located in the West Zone (Blue Parking). If that is full, we recommend the North Auxiliary Lot, which is a short 5-minute walk from Gate B.";
      mapHighlight = "parking";
      checklist = [
        "Exit through Sector 3 Access Gate",
        "Follow blue path indicators westward",
        "Cross Main Boulevard at the steward-controlled crosswalk",
        "Arrive at West Lot (Sectors A-F)"
      ];
    } else if (q.includes("gate b") || q.includes("gate")) {
      answer = "Gate B is located on the North-East side of the main arena structure. It is currently operating with average wait times under 3 minutes.";
      mapHighlight = "gate_b";
      checklist = [
        "Head North along the outer concourse loop",
        "Pass the general food pavilion",
        "Gate B is located directly next to the Club Store entrance"
      ];
    } else if (q.includes("restroom") || q.includes("toilet") || q.includes("bathroom")) {
      answer = "The nearest restrooms are located directly behind Sector 14 on the ground level concourse. There are additional family and accessible units on Level 2.";
      mapHighlight = "restroom";
      checklist = [
        "Turn left immediately upon exiting your seat row",
        "Walk past the main soft drink stall",
        "The restroom entrance is marked with bright green neon signs behind Sector 14"
      ];
    } else if (q.includes("medical") || q.includes("doctor") || q.includes("hurt") || q.includes("injury")) {
      answer = "Our primary Stadium Medical Room is situated at Tunnel 4 on the ground level. We also have roaming first-aiders in red uniforms distributed throughout every stand.";
      mapHighlight = "medical";
      checklist = [
        "Proceed immediately to the nearest exit tunnel",
        "Follow 'First Aid' signage to the ground level corridor",
        "Medical Room C is the double door at the end of Tunnel 4"
      ];
    } else if (q.includes("food") || q.includes("eat") || q.includes("drink") || q.includes("beer") || q.includes("court")) {
      answer = "The central Concourse Plaza hosts our award-winning Food Court with gourmet burger, pizza, and regional street food vendors. It is situated on the second level.";
      mapHighlight = "food_court";
      checklist = [
        "Take the main glass escalator near Gate A to Level 2",
        "Walk straight into the Central Plaza atrium",
        "Explore over 15 local stadium food and beverage partners"
      ];
    } else if (q.includes("seat") || q.includes("my seat") || q.includes("where is my")) {
      answer = "To find your exact seat, please check the color code on your digital ticket. Sector 10-20 uses the East Ramp, Sector 20-30 uses the West Ramp.";
      mapHighlight = "seating";
      checklist = [
        "Look for the blue/orange gate indicators on your mobile pass",
        "Take the ramp designated for your sector block",
        "Stewards at the top of each block will verify Row and Seat"
      ];
    }

    return { answer, mapHighlight, checklist };
  });

  res.json({ success: true, fanResponse: result });
});

// 8. After Match AI Report
app.post("/api/after-match-ai", async (req: Request, res: Response) => {
  const prompt = `You are a Sports Event Operations Analyst.
Generate an official "After Match AI Performance Report".
Return a JSON object containing:
- markdown: Detailed report in professional markdown formatting. It should include:
  1. Tournament Summary (match metrics, final score placeholder)
  2. Operational Performance (Gate inflow rates, parking analytics, peak times)
  3. Volunteer Appreciation Plan
  4. Sponsor Wrap-Up summary (impressions, VIP hospitality ratings)
  5. Incident Analytics & Lessons Learned
  6. Actionable recommendations for the next match day.`;

  const schema = {
    type: Type.OBJECT,
    properties: {
      markdown: { type: Type.STRING },
    },
    required: ["markdown"],
  };

  const result = await generateWithGemini(prompt, schema, () => {
    return {
      markdown: `### 🏁 After-Match AI Operations Performance Report
**Event: Grand Championship Finals | Attendance: 48,500**

---

#### 🏆 1. Tournament Operational Summary
The main championship event concluded successfully with zero critical structural incidents. Peak entry flow was recorded between **11:05 AM and 11:25 AM**, matching AI predictive models within 98.4% accuracy.

#### 📊 2. Key Operational Metrics
- **Gate Inflow Efficiency**: 142 scans/minute (Peak) at Gate 3.
- **Parking Sector Clearance Time**: 28 minutes post-match.
- **Auxiliary Turnstile Activation**: Triggered G3-B for 12 minutes to mitigate crowd cluster.
- **Energy Peak Load**: 420kW (stable reserve maintained).

#### 🤝 3. Volunteer Appreciation & Performance
- **Active Force**: 42 / 45 volunteers fully completed active shifts.
- **Top Sector Performers**: Gate A turnstile stewards handled 35% higher load than baseline.
- **Action plan**: Auto-generate digital appreciation letters and reward certificates to the 42 completed stewards.

#### 📢 4. Incident Analytics & Lessons Learned
- **Gate 3 Congestion**: Secondary queue pre-scanning successfully cut congestion wait time from 14 mins to 4 mins.
- **Concourse Spills**: Light grease spill in food court level 2 was resolved in 6 minutes by maintenance dispatch.
`,
    };
  });

  res.json({ success: true, report: result });
});

// 9. AI Insights
app.get("/api/ai-insights", async (req: Request, res: Response) => {
  const prompt = `You are an AI Stadium Auditor. Detail 3 deep performance insights from today's operational data.
Return a JSON object containing an array of "insights", where each insight has:
- category: String ("efficiency" | "risk" | "crowd" | "staff")
- title: String
- explanation: String explaining what went wrong/right
- rootCause: String explaining the root cause
- recommendation: String detailing actionable AI recommendation
- metricImpact: String describing the target metric improvement (e.g. "-12% Gate Delay")`;

  const schema = {
    type: Type.OBJECT,
    properties: {
      insights: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING },
            title: { type: Type.STRING },
            explanation: { type: Type.STRING },
            rootCause: { type: Type.STRING },
            recommendation: { type: Type.STRING },
            metricImpact: { type: Type.STRING },
          },
          required: ["category", "title", "explanation", "rootCause", "recommendation", "metricImpact"],
        },
      },
    },
    required: ["insights"],
  };

  const result = await generateWithGemini(prompt, schema, () => {
    return {
      insights: [
        {
          category: "crowd",
          title: "Pre-Gate Queue Split-Flow Efficacy",
          explanation: "Pre-validating mobile passes 50 meters back from G3 eliminated the bottleneck during the Metro arrival spike.",
          rootCause: "Metro trains discharge 800+ fans concurrently, causing localized queue surge at fixed turnstiles.",
          recommendation: "Embed ticketholder shuttle transit metadata into the mobile app to automate pre-gate scanner dispatch schedules.",
          metricImpact: "-10 minutes G3 Peak Wait Time",
        },
        {
          category: "efficiency",
          title: "HVAC Optimisation in Luxury Suites",
          explanation: "Suite levels had 40% excess cooling during warmups prior to VIP check-in.",
          rootCause: "Static timer schedules running HVAC systems based on shift starts rather than active turnstile check-ins.",
          recommendation: "Link climate control systems directly with VIP ticket barcode scans to initiate cooling dynamically.",
          metricImpact: "14% Energy Bill Reduction",
        },
        {
          category: "staff",
          title: "Steward Rotational Fatigue Warning",
          explanation: "Steward alertness drops after 120 continuous minutes on concrete perimeter gates under sun exposure.",
          rootCause: "High temperatures coupled with non-staggered shift scheduling.",
          recommendation: "Implement automated 90-minute rotation schedules between South perimeter gates (sun) and North covered grandstands.",
          metricImpact: "92% Staff Retention Score",
        }
      ]
    };
  });

  res.json({ success: true, insights: result.insights });
});


// Serve static files and support Vite middleware
async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[ArenaOps AI] Full-Stack server running on http://localhost:${PORT}`);
  });
}

startServer();
