import {
  AgentRecord,
  AgentType,
  BoardFilters,
  DayKey,
  EmailLog,
  QueueType,
  Shift,
  TimezoneMode,
} from '../types/shift';
import { buildShiftUtcRange, formatShiftInZone } from './timezone';

export const QUEUES: QueueType[] = [
  'Ignite',
  'VA',
  'Callback',
  'Tech Support',
  'Credit Ops',
  'Customer Support',
];

export const AGENT_TYPES: AgentType[] = ['Billing', 'English only', 'French only'];

export const INITIAL_FILTERS: BoardFilters = {
  queue: 'ALL',
  days: [],
  agentTypes: [...AGENT_TYPES],
  length: 'any',
  search: '',
};

export function createSeedShifts(nowMs: number = Date.now()): Shift[] {
  const mkRange = (dateIso: string, sh: number, sm: number, eh: number, em: number) =>
    buildShiftUtcRange(dateIso, sh, sm, eh, em, 'morocco');

  return [
    {
      id: 'shift-samira-40217',
      posterName: 'Samira B.',
      posterAgentId: '40217',
      posterTlId: '7731',
      queue: 'Ignite',
      agentType: 'English only',
      ...mkRange('2026-12-09', 15, 0, 23, 0),
      createdAtMs: nowMs - 15 * 60_000,
    },
    {
      id: 'shift-youssef-38864',
      posterName: 'Youssef K.',
      posterAgentId: '38864',
      posterTlId: '5102',
      queue: 'Callback',
      agentType: 'French only',
      ...mkRange('2026-12-10', 23, 0, 7, 0),
      createdAtMs: nowMs - 60 * 60_000,
      note: 'Late block, happy to swap for a morning later in the week.',
    },
    {
      id: 'shift-hajar-41090',
      posterName: 'Hajar M.',
      posterAgentId: '41090',
      posterTlId: '7731',
      queue: 'VA',
      agentType: 'Billing',
      ...mkRange('2026-12-11', 14, 0, 22, 0),
      createdAtMs: nowMs - 2 * 3_600_000,
    },
    {
      id: 'shift-imane-40533',
      posterName: 'Imane R.',
      posterAgentId: '40533',
      posterTlId: '2284',
      queue: 'Credit Ops',
      agentType: 'French only',
      ...mkRange('2026-12-12', 15, 0, 21, 0),
      createdAtMs: nowMs - 3 * 3_600_000,
    },
    {
      id: 'shift-omar-39712',
      posterName: 'Omar T.',
      posterAgentId: '39712',
      posterTlId: '5102',
      queue: 'Tech Support',
      agentType: 'English only',
      ...mkRange('2026-12-14', 22, 0, 6, 0),
      createdAtMs: nowMs - 4 * 3_600_000,
    },
    {
      id: 'shift-salma-41377',
      posterName: 'Salma A.',
      posterAgentId: '41377',
      posterTlId: '6640',
      queue: 'Customer Support',
      agentType: 'Billing',
      ...mkRange('2026-12-15', 17, 0, 23, 0),
      createdAtMs: nowMs - 5 * 3_600_000,
    },
  ];
}

export function createSeedAgents(): Record<string, AgentRecord> {
  return {
    '40217': { agentId: '40217', name: 'Samira B.', tlId: '7731', pin: '1234' },
    '38864': { agentId: '38864', name: 'Youssef K.', tlId: '5102', pin: '1234' },
    '41090': { agentId: '41090', name: 'Hajar M.', tlId: '7731', pin: '1234' },
    '40533': { agentId: '40533', name: 'Imane R.', tlId: '2284', pin: '1234' },
    '39712': { agentId: '39712', name: 'Omar T.', tlId: '5102', pin: '1234' },
    '41377': { agentId: '41377', name: 'Salma A.', tlId: '6640', pin: '1234' },
  };
}

/**
 * Returns the ID of the single most recent open shift (for the NEW badge).
 */
export function getNewestShiftId(shifts: Shift[]): string | null {
  if (shifts.length === 0) return null;
  let newest = shifts[0];
  for (const s of shifts) {
    if (s.createdAtMs > newest.createdAtMs) {
      newest = s;
    }
  }
  return newest.id;
}

/**
 * Filters shifts using AND across all active filters in the selected timezone.
 */
export function filterShifts(
  shifts: Shift[],
  filters: BoardFilters,
  zoneMode: TimezoneMode
): Shift[] {
  const query = filters.search.trim().toLowerCase();

  return shifts.filter((shift) => {
    if (filters.queue !== 'ALL' && shift.queue !== filters.queue) {
      return false;
    }

    if (!filters.agentTypes.includes(shift.agentType)) {
      return false;
    }

    const formatted = formatShiftInZone(shift.startUtcMs, shift.endUtcMs, zoneMode);

    if (filters.days.length > 0) {
      if (!filters.days.includes(formatted.weekday as DayKey)) {
        return false;
      }
    }

    if (filters.length === 'short' && formatted.durationHours > 6) {
      return false;
    }
    if (filters.length === 'long' && formatted.durationHours < 8) {
      return false;
    }

    if (query) {
      const hay = `${shift.posterName} ${shift.posterAgentId} ${shift.posterTlId}`.toLowerCase();
      if (!hay.includes(query)) {
        return false;
      }
    }

    return true;
  });
}

export function isValidPin(pin: string): boolean {
  return /^\d{4,6}$/.test(pin.trim());
}

export interface AgentVerificationResult {
  ok: boolean;
  error?: string;
  updatedRegistry: Record<string, AgentRecord>;
  isNewAgent: boolean;
}

export function verifyOrRegisterAgent(
  registry: Record<string, AgentRecord>,
  input: { name: string; agentId: string; tlId: string; pin: string }
): AgentVerificationResult {
  const name = input.name.trim();
  const agentId = input.agentId.trim();
  const tlId = input.tlId.trim();
  const pin = input.pin.trim();

  if (!name) {
    return { ok: false, error: 'Please enter your name.', updatedRegistry: registry, isNewAgent: false };
  }
  if (!agentId) {
    return { ok: false, error: 'Please enter your Agent ID.', updatedRegistry: registry, isNewAgent: false };
  }
  if (!tlId) {
    return { ok: false, error: 'Please enter your Team Leader ID.', updatedRegistry: registry, isNewAgent: false };
  }
  if (!isValidPin(pin)) {
    return {
      ok: false,
      error: 'PIN must be 4–6 digits.',
      updatedRegistry: registry,
      isNewAgent: false,
    };
  }

  const existing = registry[agentId];
  if (existing) {
    if (existing.pin !== pin) {
      return {
        ok: false,
        error: `Incorrect PIN for Agent ID ${agentId}.`,
        updatedRegistry: registry,
        isNewAgent: false,
      };
    }
    const updatedRegistry: Record<string, AgentRecord> = {
      ...registry,
      [agentId]: {
        agentId,
        name,
        tlId,
        pin: existing.pin,
      },
    };
    return { ok: true, updatedRegistry, isNewAgent: false };
  }

  const updatedRegistry: Record<string, AgentRecord> = {
    ...registry,
    [agentId]: {
      agentId,
      name,
      tlId,
      pin,
    },
  };
  return { ok: true, updatedRegistry, isNewAgent: true };
}

export interface PostShiftInput {
  name: string;
  agentId: string;
  tlId: string;
  pin: string;
  queue: QueueType;
  agentType: AgentType;
  dateIso: string;
  startHour: number;
  startMinute: number;
  endHour: number;
  endMinute: number;
  note?: string;
  inputZone: TimezoneMode;
  nowMs?: number;
}

export interface PostShiftResult {
  ok: boolean;
  error?: string;
  shifts: Shift[];
  agents: Record<string, AgentRecord>;
  createdShift?: Shift;
}

export function postShiftCover(
  currentShifts: Shift[],
  currentAgents: Record<string, AgentRecord>,
  input: PostShiftInput
): PostShiftResult {
  if (
    !Number.isInteger(input.startHour) ||
    input.startHour < 0 ||
    input.startHour > 23 ||
    !Number.isInteger(input.startMinute) ||
    input.startMinute < 0 ||
    input.startMinute > 59 ||
    !Number.isInteger(input.endHour) ||
    input.endHour < 0 ||
    input.endHour > 23 ||
    !Number.isInteger(input.endMinute) ||
    input.endMinute < 0 ||
    input.endMinute > 59
  ) {
    return {
      ok: false,
      error: 'Enter valid 24-hour start and end times (00:00–23:59).',
      shifts: currentShifts,
      agents: currentAgents,
    };
  }

  const verification = verifyOrRegisterAgent(currentAgents, {
    name: input.name,
    agentId: input.agentId,
    tlId: input.tlId,
    pin: input.pin,
  });
  if (!verification.ok) {
    return {
      ok: false,
      error: verification.error,
      shifts: currentShifts,
      agents: currentAgents,
    };
  }

  const { startUtcMs, endUtcMs } = buildShiftUtcRange(
    input.dateIso,
    input.startHour,
    input.startMinute,
    input.endHour,
    input.endMinute,
    input.inputZone
  );

  const durationHours = (endUtcMs - startUtcMs) / 3_600_000;
  if (durationHours < 1 || durationHours > 16) {
    return {
      ok: false,
      error: 'Shift length must be between 1 and 16 hours.',
      shifts: currentShifts,
      agents: currentAgents,
    };
  }

  const nowMs = input.nowMs ?? Date.now();
  const createdShift: Shift = {
    id: `shift-${input.agentId.trim()}-${nowMs}`,
    posterName: input.name.trim(),
    posterAgentId: input.agentId.trim(),
    posterTlId: input.tlId.trim(),
    queue: input.queue,
    agentType: input.agentType,
    startUtcMs,
    endUtcMs,
    createdAtMs: nowMs,
    note: input.note?.trim() || undefined,
  };

  return {
    ok: true,
    shifts: [createdShift, ...currentShifts],
    agents: verification.updatedRegistry,
    createdShift,
  };
}

export interface AcceptShiftInput {
  shiftId: string;
  name: string;
  agentId: string;
  tlId: string;
  pin: string;
  trainedConfirmed: boolean;
  nowMs?: number;
}

export interface AcceptShiftResult {
  ok: boolean;
  error?: string;
  shifts: Shift[];
  agents: Record<string, AgentRecord>;
  emailLog?: EmailLog;
}

export function acceptShiftCover(
  currentShifts: Shift[],
  currentAgents: Record<string, AgentRecord>,
  input: AcceptShiftInput
): AcceptShiftResult {
  const target = currentShifts.find((s) => s.id === input.shiftId);
  if (!target) {
    return {
      ok: false,
      error: 'This shift was already covered or withdrawn.',
      shifts: currentShifts,
      agents: currentAgents,
    };
  }

  if (!input.trainedConfirmed) {
    return {
      ok: false,
      error: `Please confirm you are trained for ${target.queue} · ${target.agentType}.`,
      shifts: currentShifts,
      agents: currentAgents,
    };
  }

  const verification = verifyOrRegisterAgent(currentAgents, {
    name: input.name,
    agentId: input.agentId,
    tlId: input.tlId,
    pin: input.pin,
  });
  if (!verification.ok) {
    return {
      ok: false,
      error: verification.error,
      shifts: currentShifts,
      agents: currentAgents,
    };
  }

  if (input.agentId.trim() === target.posterAgentId) {
    return {
      ok: false,
      error: 'You cannot accept your own posted shift. Use Withdraw below with your PIN instead.',
      shifts: currentShifts,
      agents: currentAgents,
    };
  }

  const nowMs = input.nowMs ?? Date.now();
  const morocco = formatShiftInZone(target.startUtcMs, target.endUtcMs, 'morocco');
  const canada = formatShiftInZone(target.startUtcMs, target.endUtcMs, 'canada');

  const emailLog: EmailLog = {
    id: `email-${target.id}-${nowMs}`,
    sentAtMs: nowMs,
    shiftId: target.id,
    posterName: target.posterName,
    posterAgentId: target.posterAgentId,
    posterTlId: target.posterTlId,
    coveringName: input.name.trim(),
    coveringAgentId: input.agentId.trim(),
    coveringTlId: input.tlId.trim(),
    queue: target.queue,
    agentType: target.agentType,
    moroccoSummary: `${morocco.dayLabel} · ${morocco.timeRange}${morocco.endsNextDay ? ' (+1d)' : ''}`,
    canadaSummary: `${canada.dayLabel} · ${canada.timeRange}${canada.endsNextDay ? ' (+1d)' : ''}`,
    durationLabel: morocco.durationLabel,
  };

  return {
    ok: true,
    shifts: currentShifts.filter((s) => s.id !== target.id),
    agents: verification.updatedRegistry,
    emailLog,
  };
}

export interface WithdrawShiftResult {
  ok: boolean;
  error?: string;
  shifts: Shift[];
}

export function withdrawShiftCover(
  currentShifts: Shift[],
  currentAgents: Record<string, AgentRecord>,
  shiftId: string,
  pin: string
): WithdrawShiftResult {
  const target = currentShifts.find((s) => s.id === shiftId);
  if (!target) {
    return {
      ok: false,
      error: 'Shift not found or already removed.',
      shifts: currentShifts,
    };
  }

  const trimmedPin = pin.trim();
  if (!isValidPin(trimmedPin)) {
    return {
      ok: false,
      error: 'Enter your 4–6 digit PIN to withdraw.',
      shifts: currentShifts,
    };
  }

  const posterRecord = currentAgents[target.posterAgentId];
  if (!posterRecord || posterRecord.pin !== trimmedPin) {
    return {
      ok: false,
      error: 'Incorrect poster PIN. Check your PIN and try again.',
      shifts: currentShifts,
    };
  }

  return {
    ok: true,
    shifts: currentShifts.filter((s) => s.id !== shiftId),
  };
}

export function computeKpis(shifts: Shift[], emailLogs: EmailLog[]): {
  openCount: number;
  coveredCount: number;
  emailsSentCount: number;
  avgShiftHoursLabel: string;
} {
  const openCount = shifts.length;
  const coveredCount = emailLogs.length;
  // Each accepted shift emails BOTH TLs (poster TL + covering TL)
  const emailsSentCount = emailLogs.length * 2;
  const avgHours =
    openCount === 0
      ? 0
      : shifts.reduce((acc, s) => acc + (s.endUtcMs - s.startUtcMs) / 3_600_000, 0) / openCount;

  const avgShiftHoursLabel = openCount === 0 ? '—' : `${Number(avgHours.toFixed(1))}h`;

  return {
    openCount,
    coveredCount,
    emailsSentCount,
    avgShiftHoursLabel,
  };
}

interface SimulatedShiftTemplate {
  posterName: string;
  posterAgentId: string;
  posterTlId: string;
  queue: QueueType;
  agentType: AgentType;
  dateIso: string;
  sh: number;
  sm: number;
  eh: number;
  em: number;
  note?: string;
}

const SIMULATED_POST_POOL: SimulatedShiftTemplate[] = [
  {
    posterName: 'Kenza B.',
    posterAgentId: '41892',
    posterTlId: '5102',
    queue: 'Ignite',
    agentType: 'English only',
    dateIso: '2026-12-10',
    sh: 16,
    sm: 0,
    eh: 22,
    em: 0,
    note: 'Short 6h block, happy to cover next week.',
  },
  {
    posterName: 'Mehdi N.',
    posterAgentId: '42015',
    posterTlId: '2284',
    queue: 'Tech Support',
    agentType: 'Billing',
    dateIso: '2026-12-11',
    sh: 23,
    sm: 0,
    eh: 7,
    em: 0,
  },
  {
    posterName: 'Amina F.',
    posterAgentId: '41608',
    posterTlId: '7731',
    queue: 'Callback',
    agentType: 'French only',
    dateIso: '2026-12-12',
    sh: 14,
    sm: 0,
    eh: 22,
    em: 0,
  },
  {
    posterName: 'Tariq H.',
    posterAgentId: '40921',
    posterTlId: '6640',
    queue: 'VA',
    agentType: 'English only',
    dateIso: '2026-12-14',
    sh: 15,
    sm: 0,
    eh: 21,
    em: 0,
  },
  {
    posterName: 'Zineb C.',
    posterAgentId: '42310',
    posterTlId: '5102',
    queue: 'Credit Ops',
    agentType: 'Billing',
    dateIso: '2026-12-09',
    sh: 22,
    sm: 0,
    eh: 6,
    em: 0,
  },
  {
    posterName: 'Rayan S.',
    posterAgentId: '41944',
    posterTlId: '2284',
    queue: 'Customer Support',
    agentType: 'French only',
    dateIso: '2026-12-15',
    sh: 14,
    sm: 0,
    eh: 20,
    em: 0,
  },
];

const SIMULATED_COVER_AGENTS = [
  { name: 'Nabil D.', agentId: '42511', tlId: '7731', pin: '1234' },
  { name: 'Lina M.', agentId: '42608', tlId: '6640', pin: '1234' },
  { name: 'Hamza O.', agentId: '42730', tlId: '5102', pin: '1234' },
];

export interface LiveBoardEventResult {
  kind: 'posted' | 'covered' | 'withdrawn';
  shifts: Shift[];
  agents: Record<string, AgentRecord>;
  emailLogs: EmailLog[];
  title: string;
  detail: string;
  shiftId: string;
}

export function simulateLiveBoardEvent(
  currentShifts: Shift[],
  currentAgents: Record<string, AgentRecord>,
  currentEmailLogs: EmailLog[],
  zoneMode: TimezoneMode,
  protectedShiftId: string | null,
  tickIndex: number,
  nowMs: number = Date.now()
): LiveBoardEventResult {
  const newestId = getNewestShiftId(currentShifts);
  const removable = currentShifts.filter(
    (s) => s.id !== protectedShiftId && (currentShifts.length <= 2 || s.id !== newestId)
  );

  const shouldPost =
    currentShifts.length <= 4 ||
    (currentShifts.length < 8 && tickIndex % 2 === 0) ||
    removable.length === 0;

  if (shouldPost) {
    const activePosterIds = new Set(currentShifts.map((s) => s.posterAgentId));
    const candidate =
      SIMULATED_POST_POOL.find((t) => !activePosterIds.has(t.posterAgentId)) ??
      SIMULATED_POST_POOL[tickIndex % SIMULATED_POST_POOL.length];

    const existingPin = currentAgents[candidate.posterAgentId]?.pin ?? '1234';
    const postRes = postShiftCover(currentShifts, currentAgents, {
      name: candidate.posterName,
      agentId: candidate.posterAgentId,
      tlId: candidate.posterTlId,
      pin: existingPin,
      queue: candidate.queue,
      agentType: candidate.agentType,
      dateIso: candidate.dateIso,
      startHour: candidate.sh,
      startMinute: candidate.sm,
      endHour: candidate.eh,
      endMinute: candidate.em,
      note: candidate.note,
      inputZone: 'morocco',
      nowMs,
    });

    if (postRes.ok && postRes.createdShift) {
      const formatted = formatShiftInZone(
        postRes.createdShift.startUtcMs,
        postRes.createdShift.endUtcMs,
        zoneMode
      );
      return {
        kind: 'posted',
        shifts: postRes.shifts,
        agents: postRes.agents,
        emailLogs: currentEmailLogs,
        title: 'New cover posted',
        detail: `${candidate.posterName} · ${candidate.queue} (${formatted.dayLabel}, ${formatted.timeRange})`,
        shiftId: postRes.createdShift.id,
      };
    }
  }

  // Otherwise cover or withdraw an older open shift
  const target = removable[removable.length - 1] ?? currentShifts[currentShifts.length - 1];
  if (!target) {
    return {
      kind: 'withdrawn',
      shifts: currentShifts,
      agents: currentAgents,
      emailLogs: currentEmailLogs,
      title: 'Board synced',
      detail: 'Live shift board is up to date.',
      shiftId: '',
    };
  }

  const formatted = formatShiftInZone(target.startUtcMs, target.endUtcMs, zoneMode);
  const coverAgent =
    SIMULATED_COVER_AGENTS.find((a) => a.agentId !== target.posterAgentId) ??
    SIMULATED_COVER_AGENTS[0];

  if (tickIndex % 3 !== 2) {
    const acceptRes = acceptShiftCover(currentShifts, currentAgents, {
      shiftId: target.id,
      name: coverAgent.name,
      agentId: coverAgent.agentId,
      tlId: coverAgent.tlId,
      pin: coverAgent.pin,
      trainedConfirmed: true,
      nowMs,
    });

    if (acceptRes.ok && acceptRes.emailLog) {
      return {
        kind: 'covered',
        shifts: acceptRes.shifts,
        agents: acceptRes.agents,
        emailLogs: [acceptRes.emailLog, ...currentEmailLogs],
        title: 'Shift covered & removed',
        detail: `${target.posterName} (${target.queue}) taken by ${coverAgent.name} · TLs emailed`,
        shiftId: target.id,
      };
    }
  }

  return {
    kind: 'withdrawn',
    shifts: currentShifts.filter((s) => s.id !== target.id),
    agents: currentAgents,
    emailLogs: currentEmailLogs,
    title: 'Cover removed',
    detail: `${target.posterName} withdrew ${target.queue} (${formatted.dayLabel}, ${formatted.timeRange})`,
    shiftId: target.id,
  };
}

