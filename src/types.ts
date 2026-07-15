export interface Match {
  id: string;
  homeTeam: string;
  awayTeam: string;
  ground: string;
  timeSlot: string;
  status: 'Scheduled' | 'Live' | 'Completed' | 'Delayed';
  conflicts?: string[];
  restWarning?: boolean;
}

export interface ScheduleInput {
  teams: string[];
  grounds: string[];
  slots: string[];
  restRules: string;
}

export interface Volunteer {
  id: string;
  name: string;
  skills: string[];
  availability: 'Available' | 'Unavailable';
  assignedRole: string | null;
  assignedZone: string | null;
}

export interface VolunteerRoleAllocation {
  volunteerId: string;
  volunteerName: string;
  role: string;
  zone: string;
  status: 'Confirmed' | 'Pending' | 'Reallocated';
}

export interface Incident {
  id: string;
  description: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Open' | 'Investigating' | 'Resolved';
  reportedAt: string;
  actions: string[];
  requiredTeams: string[];
  communication: {
    pa: string;
    sms: string;
    staff: string;
  };
  checklist: { task: string; completed: boolean }[];
  reportMarkdown: string;
}

export interface Announcement {
  id: string;
  topic: string;
  timestamp: string;
  channels: {
    professional: string;
    public: string;
    social: string;
    sms: string;
    pa: string;
  };
}

export interface StadiumStatus {
  readinessScore: number;
  volunteerStatus: { available: number; total: number; gate: number; medical: number; field: number; security: number };
  medicalReady: boolean;
  securityReady: boolean;
  parkingStatus: string; // "Normal" | "Filling" | "Full"
  parkingPercentage: number;
  energyUsage: number; // in kW
  alertsCount: number;
  countdownMinutes: number;
}

export interface AICommandResponse {
  success: boolean;
  title: string;
  markdown: string;
  timestamp: string;
  type: string;
  metadata?: any;
}

export interface InsightDetail {
  category: 'efficiency' | 'risk' | 'crowd' | 'staff';
  title: string;
  explanation: string;
  rootCause: string;
  recommendation: string;
  metricImpact: string;
}
