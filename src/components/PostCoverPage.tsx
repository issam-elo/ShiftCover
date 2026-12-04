import React, { useMemo, useState } from 'react';
import {
  AgentRecord,
  AgentType,
  QueueType,
  TimezoneMode,
} from '../types/shift';
import { AGENT_TYPES, QUEUES } from '../utils/shiftLogic';
import {
  buildShiftUtcRange,
  formatShiftInZone,
  getWorkingDays,
} from '../utils/timezone';

interface PostCoverPageProps {
  timezone: TimezoneMode;
  agents: Record<string, AgentRecord>;
  initialAgent: AgentRecord | null;
  onSubmit: (payload: {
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
    note: string;
    inputZone: TimezoneMode;
  }) => { ok: boolean; error?: string };
}

const TIME_PRESETS: Record<
  TimezoneMode,
  Array<{ label: string; sh: string; sm: string; eh: string; em: string }>
> = {
  morocco: [
    { label: '08:00–16:00', sh: '08', sm: '00', eh: '16', em: '00' },
    { label: '14:00–22:00', sh: '14', sm: '00', eh: '22', em: '00' },
    { label: '23:00–07:00', sh: '23', sm: '00', eh: '07', em: '00' },
  ],
  canada: [
    { label: '02:00–10:00', sh: '02', sm: '00', eh: '10', em: '00' },
    { label: '08:00–16:00', sh: '08', sm: '00', eh: '16', em: '00' },
    { label: '17:00–01:00', sh: '17', sm: '00', eh: '01', em: '00' },
  ],
};

export const PostCoverPage: React.FC<PostCoverPageProps> = ({
  timezone,
  agents,
  initialAgent,
  onSubmit,
}) => {
  const workingDays = useMemo(
    () => getWorkingDays(Date.now(), timezone),
    [timezone]
  );

  const [name, setName] = useState(initialAgent?.name ?? '');
  const [agentId, setAgentId] = useState(initialAgent?.agentId ?? '');
  const [tlId, setTlId] = useState(initialAgent?.tlId ?? '');
  const [pin, setPin] = useState('');
  const [queue, setQueue] = useState<QueueType>('Callback');
  const [agentType, setAgentType] = useState<AgentType>('French only');
  const [selectedDateIso, setSelectedDateIso] = useState<string>(
    workingDays[3]?.dateIso ?? workingDays[0]?.dateIso ?? '2026-12-10'
  );
  const [note, setNote] = useState('');

  const [startHour, setStartHour] = useState(timezone === 'morocco' ? '23' : '17');
  const [startMinute, setStartMinute] = useState('00');
  const [endHour, setEndHour] = useState(timezone === 'morocco' ? '07' : '01');
  const [endMinute, setEndMinute] = useState('00');
  const [error, setError] = useState<string | null>(null);

  const parsedTimes = useMemo(() => {
    const sh = Number(startHour);
    const sm = Number(startMinute);
    const eh = Number(endHour);
    const em = Number(endMinute);
    const valid =
      startHour.trim() !== '' &&
      startMinute.trim() !== '' &&
      endHour.trim() !== '' &&
      endMinute.trim() !== '' &&
      Number.isInteger(sh) &&
      sh >= 0 &&
      sh <= 23 &&
      Number.isInteger(sm) &&
      sm >= 0 &&
      sm <= 59 &&
      Number.isInteger(eh) &&
      eh >= 0 &&
      eh <= 23 &&
      Number.isInteger(em) &&
      em >= 0 &&
      em <= 59;

    if (!valid) {
      return null;
    }

    const { startUtcMs, endUtcMs } = buildShiftUtcRange(
      selectedDateIso,
      sh,
      sm,
      eh,
      em,
      timezone
    );
    const formatted = formatShiftInZone(startUtcMs, endUtcMs, timezone);
    return { sh, sm, eh, em, formatted };
  }, [startHour, startMinute, endHour, endMinute, selectedDateIso, timezone]);

  const presets = TIME_PRESETS[timezone];
  const currentTimeStr =
    parsedTimes?.formatted.timeRange ?? `${startHour}:${startMinute}–${endHour}:${endMinute}`;

  const existingAgentKnown = Boolean(agentId.trim() && agents[agentId.trim()]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!parsedTimes) {
      setError('Enter valid 24-hour start and end times (00:00–23:59).');
      return;
    }

    const res = onSubmit({
      name,
      agentId,
      tlId,
      pin,
      queue,
      agentType,
      dateIso: selectedDateIso,
      startHour: parsedTimes.sh,
      startMinute: parsedTimes.sm,
      endHour: parsedTimes.eh,
      endMinute: parsedTimes.em,
      note,
      inputZone: timezone,
    });

    if (!res.ok) {
      setError(res.error ?? 'Could not post shift cover.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
      <div className="w-full max-w-[1760px] mx-auto px-3 sm:px-5 lg:px-7 pt-3 sm:pt-5 pb-2.5 sm:pb-3.5 shrink-0">
        <h1 className="m-0 text-[22px] sm:text-[28px] font-extrabold tracking-[-0.02em] text-[#14122B] dark:text-[#F1F0FF]">
          Post a shift cover
        </h1>
        <p className="mt-0.5 sm:mt-1 mb-0 text-[12.5px] sm:text-[14px] text-[#55546F] dark:text-[#B5B2DC]">
          No account needed. Takes about a minute.
        </p>
      </div>

      <div className="w-full max-w-[1760px] mx-auto flex-1 min-h-0 overflow-y-auto grid grid-cols-1 lg:grid-cols-[1fr_clamp(300px,24vw,390px)] gap-3 sm:gap-[clamp(14px,1.4vw,22px)] px-3 sm:px-5 lg:px-7 pb-20 lg:pb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 md:grid-rows-[auto_1fr] gap-3 sm:gap-[14px]">
          {/* Step 1: About you */}
          <section className="bg-white dark:bg-[#1C1A3A] border border-transparent dark:border-[#38336E] rounded-[20px] sm:rounded-[24px] p-4 sm:p-5 flex flex-col gap-3 sm:gap-3.5">
            <div className="flex items-center gap-2.5 font-extrabold text-[16px] text-[#14122B] dark:text-[#F1F0FF]">
              <span className="w-7 h-7 rounded-full bg-[#5B3DF5] dark:bg-[#6C4DF4] text-white font-extrabold text-[13px] grid place-items-center shrink-0">
                1
              </span>
              <span>About you</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1.5 text-[13px] font-bold text-[#14122B] dark:text-[#F1F0FF]">
                <span>Name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Samira B."
                  className="min-h-[48px] rounded-[14px] border border-[#DDDCEA] dark:border-[#38336E] bg-[#F7F7FB] dark:bg-[#2A2658] px-3.5 text-[15px] font-medium text-[#14122B] dark:text-[#F1F0FF] placeholder:text-[#6B6A85] dark:placeholder:text-[#B5B2DC] w-full"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-[13px] font-bold text-[#14122B] dark:text-[#F1F0FF]">
                <span>Agent ID</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={agentId}
                  onChange={(e) => setAgentId(e.target.value)}
                  placeholder="e.g. 40217"
                  className="min-h-[48px] rounded-[14px] border border-[#DDDCEA] dark:border-[#38336E] bg-[#F7F7FB] dark:bg-[#2A2658] px-3.5 text-[15px] font-mono-tabular font-medium text-[#14122B] dark:text-[#F1F0FF] placeholder:text-[#6B6A85] dark:placeholder:text-[#B5B2DC] w-full"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-[13px] font-bold text-[#14122B] dark:text-[#F1F0FF]">
                <span>Team Leader ID</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={tlId}
                  onChange={(e) => setTlId(e.target.value)}
                  placeholder="e.g. 5102"
                  className="min-h-[48px] rounded-[14px] border border-[#DDDCEA] dark:border-[#38336E] bg-[#F7F7FB] dark:bg-[#2A2658] px-3.5 text-[15px] font-mono-tabular font-medium text-[#14122B] dark:text-[#F1F0FF] placeholder:text-[#6B6A85] dark:placeholder:text-[#B5B2DC] w-full"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-[13px] font-bold text-[#14122B] dark:text-[#F1F0FF]">
                <span>PIN (4–6 digits)</span>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="••••"
                  className="min-h-[48px] rounded-[14px] border border-[#DDDCEA] dark:border-[#38336E] bg-[#F7F7FB] dark:bg-[#2A2658] px-3.5 text-[15px] font-mono-tabular font-medium text-[#14122B] dark:text-[#F1F0FF] placeholder:text-[#6B6A85] dark:placeholder:text-[#B5B2DC] w-full"
                />
              </label>
            </div>

            <span className="text-[12px] font-medium text-[#6B6A85] dark:text-[#B5B2DC]">
              {existingAgentKnown
                ? `Agent ID ${agentId.trim()} already has a PIN — enter it to verify.`
                : 'First time with this ID? This creates your PIN. You need it to withdraw.'}
            </span>
          </section>

          {/* Step 2: Queue and agent type */}
          <section className="bg-white dark:bg-[#1C1A3A] border border-transparent dark:border-[#38336E] rounded-[24px] p-5 flex flex-col gap-3.5">
            <div className="flex items-center gap-2.5 font-extrabold text-[16px] text-[#14122B] dark:text-[#F1F0FF]">
              <span className="w-7 h-7 rounded-full bg-[#5B3DF5] dark:bg-[#6C4DF4] text-white font-extrabold text-[13px] grid place-items-center shrink-0">
                2
              </span>
              <span>Queue and agent type</span>
            </div>

            <div className="flex gap-2 flex-wrap" role="group" aria-label="Queue">
              {QUEUES.map((q) => (
                <button
                  key={q}
                  type="button"
                  aria-pressed={queue === q}
                  onClick={() => setQueue(q)}
                  className={`min-h-[44px] px-3.5 rounded-full border-0 font-semibold text-[13px] cursor-pointer transition-colors ${
                    queue === q
                      ? 'bg-[#5B3DF5] dark:bg-[#6C4DF4] text-white'
                      : 'bg-[#F0F1F7] dark:bg-[#2A2658] text-[#14122B] dark:text-[#F1F0FF]'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>

            <div
              role="group"
              aria-label="Agent type"
              className="flex bg-[#F0F1F7] dark:bg-[#2A2658] rounded-full p-1"
            >
              {AGENT_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  aria-pressed={agentType === type}
                  onClick={() => setAgentType(type)}
                  className={`flex-1 text-center py-2.5 px-2 sm:px-3 rounded-full text-[12px] sm:text-[13px] font-bold border-0 cursor-pointer transition-colors whitespace-nowrap ${
                    agentType === type
                      ? 'bg-[#5B3DF5] dark:bg-[#6C4DF4] text-white'
                      : 'bg-transparent text-[#4B4A66] dark:text-[#B5B2DC]'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </section>

          {/* Step 3: Which day? */}
          <section className="bg-white dark:bg-[#1C1A3A] border border-transparent dark:border-[#38336E] rounded-[24px] p-5 flex flex-col gap-3.5">
            <div className="flex items-center gap-2.5 font-extrabold text-[16px] text-[#14122B] dark:text-[#F1F0FF]">
              <span className="w-7 h-7 rounded-full bg-[#5B3DF5] dark:bg-[#6C4DF4] text-white font-extrabold text-[13px] grid place-items-center shrink-0">
                3
              </span>
              <span>Which day?</span>
              <span className="ml-auto font-medium text-[12px] text-[#6B6A85] dark:text-[#B5B2DC]">
                Sunday is always off
              </span>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2" role="group" aria-label="Working day">
              {workingDays.map((day) => {
                const selected = selectedDateIso === day.dateIso;
                return (
                  <button
                    key={day.dateIso}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setSelectedDateIso(day.dateIso)}
                    className={`min-h-[64px] rounded-[16px] border-[1.5px] font-extrabold text-[15px] flex flex-col items-center justify-center gap-0.5 p-0 cursor-pointer transition-colors ${
                      selected
                        ? 'bg-[#5B3DF5] dark:bg-[#6C4DF4] border-[#5B3DF5] dark:border-[#6C4DF4] text-white sc-day-tile-active-shadow'
                        : 'bg-white dark:bg-[#2A2658] border-[#DDDCEA] dark:border-[#38336E] text-[#14122B] dark:text-[#F1F0FF] sc-day-tile-shadow'
                    }`}
                  >
                    <span>{day.dayKey}</span>
                    <small
                      className={`font-mono-tabular font-semibold text-[12px] ${
                        selected
                          ? 'text-[#E0D9FF]'
                          : 'text-[#6B6A85] dark:text-[#B5B2DC]'
                      }`}
                    >
                      {day.dayNumber}
                    </small>
                  </button>
                );
              })}
            </div>

            <label className="flex flex-col gap-1.5 text-[13px] font-bold text-[#14122B] dark:text-[#F1F0FF]">
              <span>Note (optional)</span>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Anything the covering agent should know"
                className="min-h-[48px] rounded-[14px] border border-[#DDDCEA] dark:border-[#38336E] bg-[#F7F7FB] dark:bg-[#2A2658] px-3.5 text-[15px] font-medium text-[#14122B] dark:text-[#F1F0FF] placeholder:text-[#6B6A85] dark:placeholder:text-[#B5B2DC] w-full"
              />
            </label>
          </section>

          {/* Step 4: What time? */}
          <section className="bg-white dark:bg-[#1C1A3A] border border-transparent dark:border-[#38336E] rounded-[24px] p-5 flex flex-col gap-3.5">
            <div className="flex items-center gap-2.5 font-extrabold text-[16px] text-[#14122B] dark:text-[#F1F0FF]">
              <span className="w-7 h-7 rounded-full bg-[#5B3DF5] dark:bg-[#6C4DF4] text-white font-extrabold text-[13px] grid place-items-center shrink-0">
                4
              </span>
              <span>What time?</span>
              <span className="ml-auto font-medium text-[12px] text-[#6B6A85] dark:text-[#B5B2DC]">
                Entered in {timezone === 'morocco' ? 'Morocco time' : 'Canada (ET)'}
              </span>
            </div>

            <div className="flex gap-2 flex-wrap">
              {presets.map((p) => {
                const isActive =
                  startHour === p.sh &&
                  startMinute === p.sm &&
                  endHour === p.eh &&
                  endMinute === p.em;
                return (
                  <button
                    key={p.label}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => {
                      setStartHour(p.sh);
                      setStartMinute(p.sm);
                      setEndHour(p.eh);
                      setEndMinute(p.em);
                    }}
                    className={`min-h-[44px] px-[11px] rounded-full border-0 font-mono-tabular font-bold text-[12px] cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-[#5B3DF5] dark:bg-[#6C4DF4] text-white'
                        : 'bg-[#F0F1F7] dark:bg-[#2A2658] text-[#14122B] dark:text-[#F1F0FF]'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-1.5 font-extrabold text-[20px] text-[#14122B] dark:text-[#F1F0FF]">
                <label
                  htmlFor="post-start-hour"
                  className="font-bold text-[12px] min-w-[34px] text-[#14122B] dark:text-[#F1F0FF]"
                >
                  Start
                </label>
                <input
                  id="post-start-hour"
                  type="text"
                  inputMode="numeric"
                  maxLength={2}
                  value={startHour}
                  onChange={(e) => setStartHour(e.target.value)}
                  className="w-[50px] min-h-[52px] rounded-[14px] border border-[#DDDCEA] dark:border-[#38336E] bg-[#F7F7FB] dark:bg-[#2A2658] font-mono-tabular font-bold text-[20px] text-center text-[#14122B] dark:text-[#F1F0FF] p-0"
                />
                <span>:</span>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={2}
                  aria-label="Start minute"
                  value={startMinute}
                  onChange={(e) => setStartMinute(e.target.value)}
                  className="w-[50px] min-h-[52px] rounded-[14px] border border-[#DDDCEA] dark:border-[#38336E] bg-[#F7F7FB] dark:bg-[#2A2658] font-mono-tabular font-bold text-[20px] text-center text-[#14122B] dark:text-[#F1F0FF] p-0"
                />
              </div>

              <div className="flex items-center gap-1.5 font-extrabold text-[20px] text-[#14122B] dark:text-[#F1F0FF]">
                <label
                  htmlFor="post-end-hour"
                  className="font-bold text-[12px] min-w-[34px] text-[#14122B] dark:text-[#F1F0FF]"
                >
                  End
                </label>
                <input
                  id="post-end-hour"
                  type="text"
                  inputMode="numeric"
                  maxLength={2}
                  value={endHour}
                  onChange={(e) => setEndHour(e.target.value)}
                  className="w-[50px] min-h-[52px] rounded-[14px] border border-[#DDDCEA] dark:border-[#38336E] bg-[#F7F7FB] dark:bg-[#2A2658] font-mono-tabular font-bold text-[20px] text-center text-[#14122B] dark:text-[#F1F0FF] p-0"
                />
                <span>:</span>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={2}
                  aria-label="End minute"
                  value={endMinute}
                  onChange={(e) => setEndMinute(e.target.value)}
                  className="w-[50px] min-h-[52px] rounded-[14px] border border-[#DDDCEA] dark:border-[#38336E] bg-[#F7F7FB] dark:bg-[#2A2658] font-mono-tabular font-bold text-[20px] text-center text-[#14122B] dark:text-[#F1F0FF] p-0"
                />
              </div>
            </div>

            <div className="flex gap-2 items-center flex-wrap">
              <span className="bg-[#EFEBFF] dark:bg-[#2E2A66] text-[#4A2FE0] dark:text-[#D5CEFF] font-mono-tabular font-bold text-[12px] px-2.5 py-1.5 rounded-full">
                {parsedTimes ? parsedTimes.formatted.durationLabel : '—'}
              </span>
              {parsedTimes?.formatted.endsNextDay && (
                <span className="bg-[#FFE08A] text-[#5C3B00] rounded-[6px] px-1.5 py-0.5 text-[11px] font-bold">
                  ends +1d
                </span>
              )}
              <span className="text-[12px] font-medium text-[#6B6A85] dark:text-[#B5B2DC]">
                Everyone sees it in their own timezone.
              </span>
            </div>
          </section>
        </div>

        {/* Right 300px column: Sticky Live Preview */}
        <aside className="flex flex-col gap-3 lg:sticky lg:top-0 self-start">
          <div className="flex items-center gap-2 font-extrabold text-[12px] tracking-[0.05em] uppercase text-[#4B4A66] dark:text-[#B5B2DC]">
            <span className="w-2 h-2 rounded-full bg-[#22C55E]" aria-hidden="true" />
            <span>Live preview</span>
          </div>

          <article className="bg-white dark:bg-[#1C1A3A] border border-transparent dark:border-[#38336E] rounded-[26px] p-[8px] flex flex-col gap-[10px]">
            <div className="sc-featured-hero text-white rounded-[20px] p-[14px] min-h-[140px] flex flex-col">
              <div className="flex items-center gap-[6px] min-h-[26px]">
                <span className="bg-[#FFD21F] text-[#14122B] font-extrabold text-[11px] px-[10px] py-[5px] rounded-full leading-none">
                  NEW
                </span>
                <span className="ml-auto bg-white text-[#14122B] font-mono-tabular font-bold text-[12px] px-[10px] py-[5px] rounded-full leading-none">
                  {parsedTimes ? parsedTimes.formatted.durationLabel : '—'}
                </span>
              </div>
              <div className="font-bold text-[14px] mt-auto">
                {parsedTimes
                  ? parsedTimes.formatted.dayLabel
                  : workingDays.find((d) => d.dateIso === selectedDateIso)?.fullLabel ??
                    'Thu 10 Dec'}
              </div>
              <div className="font-mono-tabular font-bold text-[25px] tracking-[-0.02em] leading-[1.2]">
                {currentTimeStr}
              </div>
              <div className="text-[11px] font-bold tracking-[0.06em] uppercase flex items-center gap-2 mt-0.5">
                <span>
                  {timezone === 'morocco' ? 'Morocco time' : 'Canada · ET'}
                </span>
                {parsedTimes?.formatted.endsNextDay && (
                  <span className="bg-[#FFE08A] text-[#5C3B00] rounded-[6px] px-[6px] py-[2px] text-[11px] font-bold tracking-normal normal-case">
                    ends +1d
                  </span>
                )}
              </div>
            </div>

            <div className="px-[10px] pt-[2px] pb-[10px] flex flex-col gap-[10px]">
              <div className="flex gap-[6px] flex-wrap">
                <span className="bg-[#14122B] dark:bg-[#F1F0FF] text-white dark:text-[#14122B] font-bold text-[12px] px-[11px] py-[6px] rounded-full leading-none">
                  {queue}
                </span>
                <span className="bg-[#EFEBFF] dark:bg-[#2E2A66] text-[#4A2FE0] dark:text-[#D5CEFF] font-bold text-[12px] px-[11px] py-[6px] rounded-full leading-none">
                  {agentType}
                </span>
              </div>

              <div className="flex items-center gap-2 text-[12.5px] text-[#55546F] dark:text-[#B5B2DC]">
                <span className="font-mono-tabular font-bold text-[11.5px] bg-[#E3E7FF] dark:bg-[#26235A] text-[#3730A3] dark:text-[#C7D2FE] px-2 py-[5px] rounded-[8px] shrink-0">
                  TL {tlId.trim() || '5102'}
                </span>
                <span className="truncate">
                  {name.trim() || 'Your name'} · {agentId.trim() || 'Agent ID'}
                </span>
              </div>

              <button
                type="button"
                tabIndex={-1}
                disabled
                className="w-full min-h-[44px] rounded-full border-0 bg-[#5B3DF5] dark:bg-[#6C4DF4] text-white font-bold text-[14px] opacity-55 cursor-default"
              >
                Accept this shift
              </button>
            </div>
          </article>

          <p className="text-[12.5px] leading-[1.5] text-[#55546F] dark:text-[#B5B2DC] text-center m-0">
            It appears on the board instantly. Your team leader is emailed when someone accepts it. Withdraw any time with your PIN.
          </p>

          {error && (
            <div
              role="alert"
              className="rounded-[14px] bg-[#FFF1F0] dark:bg-[#2B1214] border border-[#F4C7C3] dark:border-[#6B2A2E] px-3.5 py-2.5 text-[13px] font-semibold text-[#8F1D16] dark:text-[#FFB4AB]"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            className="hidden lg:block mt-auto w-full min-h-[54px] rounded-full border-0 bg-[#5B3DF5] dark:bg-[#6C4DF4] text-white font-extrabold text-[16px] cursor-pointer sc-cta-shadow hover:opacity-95"
          >
            Post shift cover
          </button>
        </aside>
      </div>

      {/* Mobile & Tablet Sticky Bottom Action Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-[#1C1A3A]/95 backdrop-blur-sm border-t border-[#E4E3F0] dark:border-[#38336E] px-4 py-2.5">
        <button
          type="submit"
          className="w-full min-h-[50px] rounded-full border-0 bg-[#5B3DF5] dark:bg-[#6C4DF4] text-white font-extrabold text-[15px] cursor-pointer sc-cta-shadow"
        >
          Post shift cover
        </button>
      </div>
    </form>
  );
};
