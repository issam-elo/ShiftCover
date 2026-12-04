import React, { useEffect, useRef, useState } from 'react';
import { AgentRecord, Shift, TimezoneMode } from '../types/shift';
import { formatRelativePosted, formatShiftInZone } from '../utils/timezone';

interface AcceptCoverPageProps {
  shift: Shift | null;
  timezone: TimezoneMode;
  agents: Record<string, AgentRecord>;
  initialAgent: AgentRecord | null;
  focusWithdraw?: boolean;
  onAccept: (payload: {
    shiftId: string;
    name: string;
    agentId: string;
    tlId: string;
    pin: string;
    trainedConfirmed: boolean;
  }) => { ok: boolean; error?: string };
  onWithdraw: (shiftId: string, pin: string) => { ok: boolean; error?: string };
  onBackToBoard: () => void;
}

export const AcceptCoverPage: React.FC<AcceptCoverPageProps> = ({
  shift,
  timezone,
  agents,
  initialAgent,
  focusWithdraw = false,
  onAccept,
  onWithdraw,
  onBackToBoard,
}) => {
  const [name, setName] = useState(initialAgent?.name ?? '');
  const [agentId, setAgentId] = useState(initialAgent?.agentId ?? '');
  const [tlId, setTlId] = useState(initialAgent?.tlId ?? '');
  const [pin, setPin] = useState('');
  const [trainedConfirmed, setTrainedConfirmed] = useState(true);
  const [acceptError, setAcceptError] = useState<string | null>(null);

  const [withdrawPin, setWithdrawPin] = useState('');
  const [withdrawError, setWithdrawError] = useState<string | null>(null);

  const withdrawInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (focusWithdraw && withdrawInputRef.current) {
      withdrawInputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      withdrawInputRef.current.focus();
    }
  }, [focusWithdraw, shift?.id]);

  if (!shift) {
    return (
      <div className="p-8 text-center flex flex-col items-center gap-3">
        <h1 className="m-0 text-[24px] font-extrabold text-[#14122B] dark:text-[#F1F0FF]">
          This shift is no longer on the board
        </h1>
        <p className="m-0 text-[14px] text-[#55546F] dark:text-[#B5B2DC]">
          It was already covered or withdrawn by the poster.
        </p>
        <button
          type="button"
          onClick={onBackToBoard}
          className="mt-2 min-h-[44px] px-6 rounded-full border-0 bg-[#5B3DF5] dark:bg-[#6C4DF4] text-white font-bold text-[14px] cursor-pointer"
        >
          ← Back to live board
        </button>
      </div>
    );
  }

  // Accept page shows BOTH zones (Morocco primary, Canada ET secondary when Morocco is active;
  // or selected timezone primary and the other timezone secondary).
  const primaryZone: TimezoneMode = timezone;
  const secondaryZone: TimezoneMode = timezone === 'morocco' ? 'canada' : 'morocco';

  const primaryFormatted = formatShiftInZone(
    shift.startUtcMs,
    shift.endUtcMs,
    primaryZone
  );
  const secondaryFormatted = formatShiftInZone(
    shift.startUtcMs,
    shift.endUtcMs,
    secondaryZone
  );

  const existingAgentKnown = Boolean(agentId.trim() && agents[agentId.trim()]);

  const handleAcceptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAcceptError(null);
    const res = onAccept({
      shiftId: shift.id,
      name,
      agentId,
      tlId,
      pin,
      trainedConfirmed,
    });
    if (!res.ok) {
      setAcceptError(res.error ?? 'Could not accept shift.');
    }
  };

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setWithdrawError(null);
    const res = onWithdraw(shift.id, withdrawPin);
    if (!res.ok) {
      setWithdrawError(res.error ?? 'Could not withdraw shift.');
    }
  };

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="w-full max-w-[1760px] mx-auto px-3 sm:px-5 lg:px-7 pt-3 sm:pt-5 pb-2.5 sm:pb-3.5 shrink-0">
        <h1 className="m-0 text-[22px] sm:text-[28px] font-extrabold tracking-[-0.02em] text-[#14122B] dark:text-[#F1F0FF]">
          Accept this shift cover
        </h1>
        <p className="mt-0.5 sm:mt-1 mb-0 text-[12.5px] sm:text-[14px] text-[#55546F] dark:text-[#B5B2DC]">
          Check the details, add yours, and it’s yours. The card leaves the board for everyone right away.
        </p>
      </div>

      <div className="w-full max-w-[1760px] mx-auto flex-1 min-h-0 overflow-y-auto grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-[clamp(14px,1.4vw,22px)] px-3 sm:px-5 lg:px-7 pb-24 md:pb-6">
        {/* Left Column: Summary card + What happens next */}
        <div className="flex flex-col gap-3 sm:gap-[14px]">
          <article className="bg-white dark:bg-[#1C1A3A] border border-transparent dark:border-[#38336E] rounded-[22px] sm:rounded-[26px] p-[6px] sm:p-[8px] flex flex-col gap-2.5 sm:gap-3">
            <div className="sc-featured-hero text-white rounded-[17px] sm:rounded-[20px] p-3.5 sm:p-4 flex flex-col gap-1 sm:gap-1.5">
              <div className="flex items-center gap-2 text-[12px] sm:text-[12.5px] font-semibold">
                <span>{formatRelativePosted(shift.createdAtMs)}</span>
                <span className="ml-auto bg-white text-[#14122B] font-mono-tabular font-bold text-[11px] sm:text-[12px] px-2.5 py-[4px] sm:py-[5px] rounded-full leading-none">
                  {primaryFormatted.durationLabel}
                </span>
              </div>

              <div className="font-bold text-[14px] sm:text-[16px] mt-1.5 sm:mt-2.5">
                {primaryFormatted.dayLabel}
              </div>
              <div className="font-mono-tabular font-bold text-[28px] sm:text-[38px] tracking-[-0.03em] leading-[1.1]">
                {primaryFormatted.timeRange}
              </div>
              <div className="text-[11px] font-bold tracking-[0.06em] uppercase flex items-center gap-2">
                <span>{primaryFormatted.zoneLabel}</span>
                {primaryFormatted.endsNextDay && (
                  <span className="bg-[#FFE08A] text-[#5C3B00] rounded-[6px] px-1.5 py-0.5 text-[11px] font-bold tracking-normal normal-case">
                    ends +1d
                  </span>
                )}
              </div>

              {/* Secondary timezone confirmation row */}
              <div className="mt-2 bg-white/16 rounded-[14px] px-3.5 py-2.5 flex justify-between items-center gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold tracking-[0.06em] uppercase">
                    {secondaryFormatted.zoneLabel}
                  </span>
                  {secondaryFormatted.endsNextDay && (
                    <span className="bg-[#FFE08A] text-[#5C3B00] rounded-[6px] px-1.5 py-0.5 text-[11px] font-bold tracking-normal normal-case">
                      ends +1d
                    </span>
                  )}
                </div>
                <b className="font-mono-tabular font-bold text-[17px]">
                  {secondaryFormatted.timeRange}
                </b>
              </div>
            </div>

            <div className="px-3 pb-3 flex flex-col gap-3">
              <div className="flex gap-1.5 flex-wrap">
                <span className="bg-[#14122B] dark:bg-[#F1F0FF] text-white dark:text-[#14122B] font-bold text-[12px] px-[11px] py-[6px] rounded-full leading-none">
                  {shift.queue}
                </span>
                <span className="bg-[#EFEBFF] dark:bg-[#2E2A66] text-[#4A2FE0] dark:text-[#D5CEFF] font-bold text-[12px] px-[11px] py-[6px] rounded-full leading-none">
                  {shift.agentType}
                </span>
              </div>

              <div className="flex items-center gap-2 text-[13px] text-[#55546F] dark:text-[#B5B2DC]">
                <span className="font-mono-tabular font-bold text-[11.5px] bg-[#E3E7FF] dark:bg-[#26235A] text-[#3730A3] dark:text-[#C7D2FE] px-2 py-[5px] rounded-[8px] shrink-0">
                  TL {shift.posterTlId}
                </span>
                <span>
                  Posted by {shift.posterName} · ID {shift.posterAgentId}
                </span>
              </div>

              {shift.note && (
                <p className="m-0 text-[14px] leading-[1.5] text-[#3B3A55] dark:text-[#E5E2FF] bg-[#F7F7FB] dark:bg-[#2A2658] rounded-[14px] px-3.5 py-3">
                  {shift.note}
                </p>
              )}
            </div>
          </article>

          <section className="bg-white dark:bg-[#1C1A3A] border border-transparent dark:border-[#38336E] rounded-[24px] p-5 flex flex-col gap-3.5 flex-1">
            <div className="flex items-center gap-2.5 font-extrabold text-[16px] text-[#14122B] dark:text-[#F1F0FF]">
              <span>What happens next</span>
            </div>

            <div className="flex gap-3 items-start text-[13.5px] leading-[1.45] text-[#3B3A55] dark:text-[#E5E2FF]">
              <span className="w-[26px] h-[26px] rounded-full bg-[#EFEBFF] dark:bg-[#2E2A66] text-[#4A2FE0] dark:text-[#D5CEFF] font-extrabold text-[12px] grid place-items-center shrink-0">
                1
              </span>
              <span>The card disappears from the board for everyone.</span>
            </div>

            <div className="flex gap-3 items-start text-[13.5px] leading-[1.45] text-[#3B3A55] dark:text-[#E5E2FF]">
              <span className="w-[26px] h-[26px] rounded-full bg-[#EFEBFF] dark:bg-[#2E2A66] text-[#4A2FE0] dark:text-[#D5CEFF] font-extrabold text-[12px] grid place-items-center shrink-0">
                2
              </span>
              <span>
                Both team leaders ({shift.posterTlId} and yours) are emailed automatically.
              </span>
            </div>

            <div className="flex gap-3 items-start text-[13.5px] leading-[1.45] text-[#3B3A55] dark:text-[#E5E2FF]">
              <span className="w-[26px] h-[26px] rounded-full bg-[#EFEBFF] dark:bg-[#2E2A66] text-[#4A2FE0] dark:text-[#D5CEFF] font-extrabold text-[12px] grid place-items-center shrink-0">
                3
              </span>
              <span>
                The shift is yours. Use your PIN to withdraw if plans change.
              </span>
            </div>
          </section>
        </div>

        {/* Right Column: Your details form + Red Withdraw panel */}
        <div className="flex flex-col gap-[14px]">
          <form
            id="accept-shift-form"
            onSubmit={handleAcceptSubmit}
            className="bg-white dark:bg-[#1C1A3A] border border-transparent dark:border-[#38336E] rounded-[24px] p-5 flex flex-col gap-3.5"
          >
            <div className="flex items-center gap-2.5 font-extrabold text-[16px] text-[#14122B] dark:text-[#F1F0FF]">
              <span>Your details</span>
              <span className="ml-auto font-medium text-[12px] text-[#6B6A85] dark:text-[#B5B2DC]">
                Covering agent
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1.5 text-[13px] font-bold text-[#14122B] dark:text-[#F1F0FF]">
                <span>Name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Hajar M."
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
                  placeholder="e.g. 41090"
                  className="min-h-[48px] rounded-[14px] border border-[#DDDCEA] dark:border-[#38336E] bg-[#F7F7FB] dark:bg-[#2A2658] px-3.5 text-[15px] font-mono-tabular font-medium text-[#14122B] dark:text-[#F1F0FF] placeholder:text-[#6B6A85] dark:placeholder:text-[#B5B2DC] w-full"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-[13px] font-bold text-[#14122B] dark:text-[#F1F0FF]">
                <span>Your Team Leader ID</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={tlId}
                  onChange={(e) => setTlId(e.target.value)}
                  placeholder="e.g. 7731"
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
                : 'First time with this ID? This creates your PIN.'}
            </span>

            <label className="flex items-center gap-2.5 min-h-[44px] text-[13.5px] font-semibold text-[#14122B] dark:text-[#F1F0FF] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={trainedConfirmed}
                onChange={(e) => setTrainedConfirmed(e.target.checked)}
                className="w-[22px] h-[22px] accent-[#5B3DF5] dark:accent-[#6C4DF4] m-0 shrink-0"
              />
              <span>
                I’m trained for {shift.queue} · {shift.agentType}
              </span>
            </label>

            {acceptError && (
              <div
                role="alert"
                className="rounded-[14px] bg-[#FFF1F0] dark:bg-[#2B1214] border border-[#F4C7C3] dark:border-[#6B2A2E] px-3.5 py-2.5 text-[13px] font-semibold text-[#8F1D16] dark:text-[#FFB4AB]"
              >
                {acceptError}
              </div>
            )}

            <button
              type="submit"
              className="hidden md:block w-full min-h-[54px] rounded-full border-0 bg-[#5B3DF5] dark:bg-[#6C4DF4] text-white font-extrabold text-[16px] cursor-pointer sc-cta-shadow hover:opacity-95"
            >
              Accept this shift
            </button>
          </form>

          {/* Red Withdraw Panel */}
          <form
            onSubmit={handleWithdrawSubmit}
            className="bg-[#FFF1F0] dark:bg-[#2B1214] border border-[#F4C7C3] dark:border-[#6B2A2E] rounded-[20px] sm:rounded-[24px] p-4 sm:p-5 flex flex-col gap-3"
          >
            <h2 className="m-0 text-[16px] font-extrabold text-[#8F1D16] dark:text-[#FFB4AB]">
              Posted this shift? Withdraw it
            </h2>
            <p className="m-0 text-[13px] leading-[1.5] text-[#5E2A26] dark:text-[#F4C7C3]">
              Enter the PIN you created when you posted. The card is removed from the board and nobody is emailed.
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                ref={withdrawInputRef}
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={withdrawPin}
                onChange={(e) => setWithdrawPin(e.target.value)}
                aria-label="Poster PIN"
                placeholder="Your PIN"
                className="w-full sm:flex-1 min-h-[44px] sm:min-h-[48px] rounded-[14px] border border-[#F0B3AD] dark:border-[#6B2A2E] bg-white dark:bg-[#1C1A3A] px-3.5 text-[14px] sm:text-[15px] font-mono-tabular font-medium text-[#14122B] dark:text-[#F1F0FF] placeholder:text-[#6B6A85] dark:placeholder:text-[#B5B2DC]"
              />
              <button
                type="submit"
                className="w-full sm:w-auto shrink-0 border-0 rounded-full min-h-[44px] sm:min-h-[48px] px-5 bg-[#B3261E] dark:bg-[#D93025] text-white font-extrabold text-[14px] cursor-pointer hover:opacity-95"
              >
                Withdraw
              </button>
            </div>
            {withdrawError && (
              <p
                role="alert"
                className="m-0 text-[12.5px] font-bold text-[#8F1D16] dark:text-[#FFB4AB]"
              >
                {withdrawError}
              </p>
            )}
          </form>
        </div>
      </div>

      {/* Mobile Sticky Bottom Accept Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-[#1C1A3A]/95 backdrop-blur-sm border-t border-[#E4E3F0] dark:border-[#38336E] px-4 py-2.5 flex flex-col gap-1.5">
        <p className="m-0 text-[11.5px] text-center font-medium text-[#55546F] dark:text-[#B5B2DC]">
          Both team leaders ({shift.posterTlId} and yours) are emailed automatically.
        </p>
        <button
          type="submit"
          form="accept-shift-form"
          className="w-full min-h-[48px] rounded-full border-0 bg-[#5B3DF5] dark:bg-[#6C4DF4] text-white font-extrabold text-[15px] cursor-pointer sc-cta-shadow"
        >
          Accept this shift
        </button>
      </div>
    </div>
  );
};
