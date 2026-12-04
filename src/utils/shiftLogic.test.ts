import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildShiftUtcRange,
  formatShiftInZone,
  getWorkingDays,
} from './timezone';
import {
  acceptShiftCover,
  createSeedAgents,
  createSeedShifts,
  filterShifts,
  getNewestShiftId,
  INITIAL_FILTERS,
  postShiftCover,
  withdrawShiftCover,
} from './shiftLogic';

test('winter IANA conversion: Jan 10 2026 23:00–07:00 Morocco equals 17:00–01:00 Canada ET (6h diff) with +1d in both', () => {
  const { startUtcMs, endUtcMs } = buildShiftUtcRange('2026-01-10', 23, 0, 7, 0, 'morocco');
  const ma = formatShiftInZone(startUtcMs, endUtcMs, 'morocco');
  const ca = formatShiftInZone(startUtcMs, endUtcMs, 'canada');

  assert.equal(ma.dayLabel, 'Sat 10 Jan');
  assert.equal(ma.timeRange, '23:00–07:00');
  assert.equal(ma.endsNextDay, true);
  assert.equal(ma.durationLabel, '8h');

  assert.equal(ca.dayLabel, 'Sat 10 Jan');
  assert.equal(ca.timeRange, '17:00–01:00');
  assert.equal(ca.endsNextDay, true);
  assert.equal(ca.durationLabel, '8h');
});

test('summer DST conversion: Jul 15 2026 14:00–22:00 Morocco equals 09:00–17:00 Canada ET (5h diff)', () => {
  const { startUtcMs, endUtcMs } = buildShiftUtcRange('2026-07-15', 14, 0, 22, 0, 'morocco');
  const ca = formatShiftInZone(startUtcMs, endUtcMs, 'canada');

  assert.equal(ca.timeRange, '09:00–17:00');
  assert.equal(ca.endsNextDay, false);
  assert.equal(ca.durationHours, 8);
});

test('Ramadan & DST transition: Mar 4 2026 (5h diff) vs Mar 11 2026 (4h diff) between Casablanca and Toronto', () => {
  // On Mar 4, 2026: Morocco is UTC+0 (Ramadan), Toronto is EST (UTC-5) -> 5h diff
  const mar4 = buildShiftUtcRange('2026-03-04', 15, 0, 21, 0, 'morocco');
  const mar4Ca = formatShiftInZone(mar4.startUtcMs, mar4.endUtcMs, 'canada');
  assert.equal(mar4Ca.timeRange, '10:00–16:00');

  // On Mar 11, 2026: Morocco is still UTC+0 (Ramadan), Toronto has moved to EDT (UTC-4) -> 4h diff
  const mar11 = buildShiftUtcRange('2026-03-11', 15, 0, 21, 0, 'morocco');
  const mar11Ca = formatShiftInZone(mar11.startUtcMs, mar11.endUtcMs, 'canada');
  assert.equal(mar11Ca.timeRange, '11:00–17:00');
});

test('ends +1d is computed per selected timezone independently', () => {
  // 20:00–02:00 Morocco crosses midnight in Morocco (+1d), but is same-day in Canada ET
  const { startUtcMs, endUtcMs } = buildShiftUtcRange('2026-01-10', 20, 0, 2, 0, 'morocco');
  const ma = formatShiftInZone(startUtcMs, endUtcMs, 'morocco');
  const ca = formatShiftInZone(startUtcMs, endUtcMs, 'canada');

  assert.equal(ma.endsNextDay, true);
  assert.equal(ca.endsNextDay, false);
  assert.equal(ca.timeRange, '14:00–20:00');
});

test('working days list returns 6 Mon–Sat days and never includes Sunday', () => {
  const days = getWorkingDays(Date.UTC(2026, 11, 3, 12, 0), 'morocco');
  assert.equal(days.length, 6);
  assert.deepEqual(
    days.map((d) => d.dayKey),
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  );
  assert.equal(days[0].dateIso, '2026-12-07');
  assert.equal(days[5].dateIso, '2026-12-12');
});

test('filters combine with AND across queue, day, agentType, length, and search', () => {
  const shifts = createSeedShifts(1_700_000_000_000);

  const onlyCallback = filterShifts(
    shifts,
    { ...INITIAL_FILTERS, queue: 'Callback' },
    'morocco'
  );
  assert.equal(onlyCallback.length, 1);
  assert.equal(onlyCallback[0].posterAgentId, '38864');

  const shortShifts = filterShifts(
    shifts,
    { ...INITIAL_FILTERS, length: 'short' },
    'morocco'
  );
  assert.equal(shortShifts.length, 2);

  const tl5102AndLong = filterShifts(
    shifts,
    { ...INITIAL_FILTERS, search: '5102', length: 'long' },
    'morocco'
  );
  assert.equal(tl5102AndLong.length, 2);

  const tl5102AndThu = filterShifts(
    shifts,
    { ...INITIAL_FILTERS, search: '5102', days: ['Thu'] },
    'morocco'
  );
  assert.equal(tl5102AndThu.length, 1);
  assert.equal(tl5102AndThu[0].posterName, 'Youssef K.');
});

test('posting creates a new shift, registers new PIN, rejects wrong PIN for existing ID, and updates NEW badge', () => {
  const baseShifts = createSeedShifts(1_700_000_000_000);
  const baseAgents = createSeedAgents();

  // Wrong PIN for existing ID 40217
  const badPin = postShiftCover(baseShifts, baseAgents, {
    name: 'Samira B.',
    agentId: '40217',
    tlId: '7731',
    pin: '9999',
    queue: 'Ignite',
    agentType: 'English only',
    dateIso: '2026-12-10',
    startHour: 14,
    startMinute: 0,
    endHour: 22,
    endMinute: 0,
    inputZone: 'morocco',
    nowMs: 1_700_000_050_000,
  });
  assert.equal(badPin.ok, false);

  // Brand-new agent ID creates PIN and adds newest shift
  const good = postShiftCover(baseShifts, baseAgents, {
    name: 'Nadia L.',
    agentId: '42900',
    tlId: '5102',
    pin: '5678',
    queue: 'VA',
    agentType: 'Billing',
    dateIso: '2026-12-11',
    startHour: 15,
    startMinute: 0,
    endHour: 23,
    endMinute: 0,
    inputZone: 'morocco',
    nowMs: 1_700_000_100_000,
  });
  assert.equal(good.ok, true);
  assert.equal(good.shifts.length, 7);
  assert.equal(good.agents['42900'].pin, '5678');
  assert.equal(getNewestShiftId(good.shifts), good.createdShift?.id);
});

test('accepting removes shift immediately and records dual-TL email; withdrawing requires poster PIN', () => {
  const baseShifts = createSeedShifts(1_700_000_000_000);
  const baseAgents = createSeedAgents();

  // Withdraw fails with wrong PIN
  const badWithdraw = withdrawShiftCover(baseShifts, baseAgents, 'shift-youssef-38864', '0000');
  assert.equal(badWithdraw.ok, false);
  assert.equal(badWithdraw.shifts.length, 6);

  // Accept fails without trained checkbox
  const untrained = acceptShiftCover(baseShifts, baseAgents, {
    shiftId: 'shift-youssef-38864',
    name: 'Hajar M.',
    agentId: '41090',
    tlId: '7731',
    pin: '1234',
    trainedConfirmed: false,
  });
  assert.equal(untrained.ok, false);

  // Accept succeeds and generates email to both TLs (5102 and 7731)
  const accepted = acceptShiftCover(baseShifts, baseAgents, {
    shiftId: 'shift-youssef-38864',
    name: 'Hajar M.',
    agentId: '41090',
    tlId: '7731',
    pin: '1234',
    trainedConfirmed: true,
    nowMs: 1_700_000_200_000,
  });
  assert.equal(accepted.ok, true);
  assert.equal(accepted.shifts.length, 5);
  assert.equal(accepted.emailLog?.posterTlId, '5102');
  assert.equal(accepted.emailLog?.coveringTlId, '7731');

  // Withdraw succeeds on remaining shift with poster PIN 1234
  const withdrawn = withdrawShiftCover(accepted.shifts, accepted.agents, 'shift-samira-40217', '1234');
  assert.equal(withdrawn.ok, true);
  assert.equal(withdrawn.shifts.length, 4);
});

import { simulateLiveBoardEvent } from './shiftLogic';

test('live simulation posts new shift cover and removes older covers while protecting active shift', () => {
  const baseShifts = createSeedShifts(1_700_000_000_000);
  const baseAgents = createSeedAgents();

  // Tick 0 with 6 shifts -> posts a new shift
  const posted = simulateLiveBoardEvent(
    baseShifts,
    baseAgents,
    [],
    'morocco',
    null,
    0,
    1_700_000_300_000
  );
  assert.equal(posted.kind, 'posted');
  assert.equal(posted.shifts.length, 7);
  assert.equal(getNewestShiftId(posted.shifts), posted.shiftId);

  // Tick 1 with 7 shifts -> covers & removes an older shift, protecting shift-salma-41377
  const covered = simulateLiveBoardEvent(
    posted.shifts,
    posted.agents,
    posted.emailLogs,
    'morocco',
    'shift-salma-41377',
    1,
    1_700_000_400_000
  );
  assert.equal(covered.kind, 'covered');
  assert.equal(covered.shifts.length, 6);
  assert.equal(covered.emailLogs.length, 1);
  assert.ok(covered.shifts.some((s) => s.id === 'shift-salma-41377'));
});

