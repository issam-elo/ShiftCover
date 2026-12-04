export type TimezoneMode = 'morocco' | 'canada';

export type QueueType =
  | 'Ignite'
  | 'VA'
  | 'Callback'
  | 'Tech Support'
  | 'Credit Ops'
  | 'Customer Support';

export type AgentType = 'Billing' | 'English only' | 'French only';

export type DayKey = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';

export type ShiftLengthFilter = 'any' | 'short' | 'long';

export type PageRoute = 'board' | 'post' | 'accept' | 'docs';

export type ThemeMode = 'light' | 'dark';

export interface Shift {
  id: string;
  posterName: string;
  posterAgentId: string;
  posterTlId: string;
  queue: QueueType;
  agentType: AgentType;
  startUtcMs: number;
  endUtcMs: number;
  createdAtMs: number;
  note?: string;
}

export interface AgentRecord {
  agentId: string;
  name: string;
  tlId: string;
  pin: string;
}

export interface EmailLog {
  id: string;
  sentAtMs: number;
  shiftId: string;
  posterName: string;
  posterAgentId: string;
  posterTlId: string;
  coveringName: string;
  coveringAgentId: string;
  coveringTlId: string;
  queue: QueueType;
  agentType: AgentType;
  moroccoSummary: string;
  canadaSummary: string;
  durationLabel: string;
}

export interface BoardFilters {
  queue: QueueType | 'ALL';
  days: DayKey[];
  agentTypes: AgentType[];
  length: ShiftLengthFilter;
  search: string;
}

export interface WorkingDayOption {
  dateIso: string; // YYYY-MM-DD
  dayKey: DayKey;
  dayNumber: string;
  monthShort: string;
  fullLabel: string; // e.g. "Thu 10 Dec"
}
