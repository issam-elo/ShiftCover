import React from 'react';
import { EmailLog, Shift, TimezoneMode } from '../types/shift';
import { computeKpis } from '../utils/shiftLogic';

interface TlDocsPageProps {
  shifts: Shift[];
  emailLogs: EmailLog[];
  timezone: TimezoneMode;
  onPostClick: () => void;
  onBackToBoard: () => void;
}

export const TlDocsPage: React.FC<TlDocsPageProps> = ({
  shifts,
  emailLogs,
  timezone,
  onPostClick,
  onBackToBoard,
}) => {
  const kpis = computeKpis(shifts, emailLogs);
  const latestEmail = emailLogs[0] ?? null;

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="w-full max-w-[1760px] mx-auto px-4 sm:px-5 lg:px-7 pt-5 pb-3.5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="m-0 text-[26px] sm:text-[28px] font-extrabold tracking-[-0.02em] text-[#14122B] dark:text-[#F1F0FF]">
            Team Leaders &amp; Docs
          </h1>
          <p className="mt-1 mb-0 text-[14px] text-[#55546F] dark:text-[#B5B2DC]">
            Live board metrics, agent &amp; Team Leader workflow, and automatic dual-TL email notifications.
          </p>
        </div>

        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={onBackToBoard}
            className="min-h-[44px] px-4 rounded-full border-[1.5px] border-[#5B3DF5] dark:border-[#8B74FF] bg-white dark:bg-transparent text-[#4A2FE0] dark:text-[#D5CEFF] font-bold text-[13.5px] cursor-pointer"
          >
            View live board
          </button>
          <button
            type="button"
            onClick={onPostClick}
            className="min-h-[44px] px-5 rounded-full border-0 bg-[#5B3DF5] dark:bg-[#6C4DF4] text-white font-bold text-[13.5px] cursor-pointer"
          >
            + Post a cover
          </button>
        </div>
      </div>

      <div className="w-full max-w-[1760px] mx-auto flex-1 min-h-0 overflow-y-auto px-4 sm:px-5 lg:px-7 pb-7 flex flex-col gap-4">
        {/* Live KPI Cards */}
        <section aria-label="Live board metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="bg-white dark:bg-[#1C1A3A] border border-transparent dark:border-[#38336E] rounded-[22px] p-4 flex flex-col gap-1">
            <span className="text-[12px] font-bold text-[#6B6A85] dark:text-[#B5B2DC]">
              Open shifts
            </span>
            <span className="font-mono-tabular font-bold text-[28px] text-[#14122B] dark:text-[#F1F0FF]">
              {kpis.openCount}
            </span>
            <span className="text-[12px] text-[#55546F] dark:text-[#B5B2DC]">
              Mon–Sat · {timezone === 'morocco' ? 'Morocco time' : 'Canada · ET'}
            </span>
          </div>

          <div className="bg-white dark:bg-[#1C1A3A] border border-transparent dark:border-[#38336E] rounded-[22px] p-4 flex flex-col gap-1">
            <span className="text-[12px] font-bold text-[#6B6A85] dark:text-[#B5B2DC]">
              Shifts covered
            </span>
            <span className="font-mono-tabular font-bold text-[28px] text-[#14122B] dark:text-[#F1F0FF]">
              {kpis.coveredCount}
            </span>
            <span className="text-[12px] text-[#55546F] dark:text-[#B5B2DC]">
              Removed instantly on accept
            </span>
          </div>

          <div className="bg-white dark:bg-[#1C1A3A] border border-transparent dark:border-[#38336E] rounded-[22px] p-4 flex flex-col gap-1">
            <span className="text-[12px] font-bold text-[#6B6A85] dark:text-[#B5B2DC]">
              TL emails dispatched
            </span>
            <span className="font-mono-tabular font-bold text-[28px] text-[#5B3DF5] dark:text-[#D5CEFF]">
              {kpis.emailsSentCount}
            </span>
            <span className="text-[12px] text-[#55546F] dark:text-[#B5B2DC]">
              2 per accepted shift (both TLs)
            </span>
          </div>

          <div className="bg-white dark:bg-[#1C1A3A] border border-transparent dark:border-[#38336E] rounded-[22px] p-4 flex flex-col gap-1">
            <span className="text-[12px] font-bold text-[#6B6A85] dark:text-[#B5B2DC]">
              Avg open shift length
            </span>
            <span className="font-mono-tabular font-bold text-[28px] text-[#14122B] dark:text-[#F1F0FF]">
              {kpis.avgShiftHoursLabel}
            </span>
            <span className="text-[12px] text-[#55546F] dark:text-[#B5B2DC]">
              Across active open blocks
            </span>
          </div>
        </section>

        {/* Two-column body: Workflow guide + Email preview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {/* Workflow Guide */}
          <section className="bg-white dark:bg-[#1C1A3A] border border-transparent dark:border-[#38336E] rounded-[24px] p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="m-0 text-[16px] font-extrabold text-[#14122B] dark:text-[#F1F0FF]">
                Agent &amp; Team Leader workflow
              </h2>
              <span className="text-[12px] font-semibold text-[#6B6A85] dark:text-[#B5B2DC]">
                Zero-login · PIN protected
              </span>
            </div>

            <div className="flex gap-3 items-start text-[13.5px] leading-[1.5] text-[#3B3A55] dark:text-[#E5E2FF]">
              <span className="w-7 h-7 rounded-full bg-[#5B3DF5] dark:bg-[#6C4DF4] text-white font-extrabold text-[12px] grid place-items-center shrink-0">
                1
              </span>
              <div>
                <b className="text-[#14122B] dark:text-[#F1F0FF]">Post with Name, IDs &amp; PIN:</b>{' '}
                Agents enter Name, Agent ID, Team Leader ID, and a 4–6 digit PIN (created automatically on first use). No emails are sent on post.
              </div>
            </div>

            <div className="flex gap-3 items-start text-[13.5px] leading-[1.5] text-[#3B3A55] dark:text-[#E5E2FF]">
              <span className="w-7 h-7 rounded-full bg-[#5B3DF5] dark:bg-[#6C4DF4] text-white font-extrabold text-[12px] grid place-items-center shrink-0">
                2
              </span>
              <div>
                <b className="text-[#14122B] dark:text-[#F1F0FF]">Real IANA timezone math:</b>{' '}
                Cards display one timezone at a time (<span className="font-mono-tabular">Africa/Casablanca</span> or <span className="font-mono-tabular">America/Toronto</span>), automatically adjusting for Canadian DST and Morocco’s Ramadan clock changes. Overnight shifts carry an <span className="bg-[#FFE08A] text-[#5C3B00] rounded-[6px] px-1.5 py-0.5 text-[11px] font-bold">ends +1d</span> badge.
              </div>
            </div>

            <div className="flex gap-3 items-start text-[13.5px] leading-[1.5] text-[#3B3A55] dark:text-[#E5E2FF]">
              <span className="w-7 h-7 rounded-full bg-[#5B3DF5] dark:bg-[#6C4DF4] text-white font-extrabold text-[12px] grid place-items-center shrink-0">
                3
              </span>
              <div>
                <b className="text-[#14122B] dark:text-[#F1F0FF]">Dual-zone confirmation &amp; instant removal:</b>{' '}
                On Accept, the covering agent checks both Morocco time and Canada (ET), confirms queue/language training, and claims the shift. The card leaves the board immediately.
              </div>
            </div>

            <div className="flex gap-3 items-start text-[13.5px] leading-[1.5] text-[#3B3A55] dark:text-[#E5E2FF]">
              <span className="w-7 h-7 rounded-full bg-[#5B3DF5] dark:bg-[#6C4DF4] text-white font-extrabold text-[12px] grid place-items-center shrink-0">
                4
              </span>
              <div>
                <b className="text-[#14122B] dark:text-[#F1F0FF]">Automatic TL notification or silent withdraw:</b>{' '}
                Accepting emails both Team Leaders automatically for roster &amp; payroll updates. Withdrawing with the poster’s PIN removes the shift silently without emailing any TL.
              </div>
            </div>
          </section>

          {/* Automatic Team Leader Email Preview */}
          <section className="bg-white dark:bg-[#1C1A3A] border border-transparent dark:border-[#38336E] rounded-[24px] p-5 flex flex-col gap-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="m-0 text-[16px] font-extrabold text-[#14122B] dark:text-[#F1F0FF]">
                {latestEmail
                  ? 'Latest automatic TL email'
                  : 'Sample automatic TL email'}
              </h2>
              <span className="bg-[#EFEBFF] dark:bg-[#2E2A66] text-[#4A2FE0] dark:text-[#D5CEFF] font-bold text-[11.5px] px-2.5 py-1 rounded-full">
                {latestEmail ? 'Dispatched' : 'Template preview'}
              </span>
            </div>

            <div className="rounded-[18px] bg-[#F7F7FB] dark:bg-[#2A2658] border border-[#DDDCEA] dark:border-[#38336E] p-4 flex flex-col gap-3 text-[13px] text-[#14122B] dark:text-[#F1F0FF]">
              <div className="flex flex-col gap-1.5 pb-3 border-b border-[#DDDCEA] dark:border-[#38336E]">
                <div className="flex gap-2">
                  <span className="font-bold text-[#6B6A85] dark:text-[#B5B2DC] w-16 shrink-0">
                    To:
                  </span>
                  <span className="font-mono-tabular font-bold">
                    TL {latestEmail?.posterTlId ?? '5102'}, TL{' '}
                    {latestEmail?.coveringTlId ?? '7731'}
                  </span>
                </div>
                <div className="flex gap-2">
                  <span className="font-bold text-[#6B6A85] dark:text-[#B5B2DC] w-16 shrink-0">
                    Subject:
                  </span>
                  <span className="font-bold">
                    [ShiftCover] Shift Covered — {latestEmail?.queue ?? 'Callback'} ·{' '}
                    {latestEmail?.agentType ?? 'French only'} (
                    {latestEmail?.durationLabel ?? '8h'})
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2 leading-[1.55] text-[#3B3A55] dark:text-[#E5E2FF]">
                <p className="m-0">Hello Team Leaders,</p>
                <p className="m-0">
                  A shift cover has been confirmed on ShiftCover. Please update your WFM roster accordingly:
                </p>

                <div className="rounded-[14px] bg-white dark:bg-[#1C1A3A] border border-[#DDDCEA] dark:border-[#38336E] p-3 flex flex-col gap-1.5 font-mono-tabular text-[12.5px]">
                  <div>
                    <span className="text-[#6B6A85] dark:text-[#B5B2DC]">Morocco: </span>
                    <b>{latestEmail?.moroccoSummary ?? 'Thu 10 Dec · 23:00–07:00 (+1d)'}</b>
                  </div>
                  <div>
                    <span className="text-[#6B6A85] dark:text-[#B5B2DC]">Canada ET: </span>
                    <b>{latestEmail?.canadaSummary ?? 'Thu 10 Dec · 18:00–02:00 (+1d)'}</b>
                  </div>
                  <div>
                    <span className="text-[#6B6A85] dark:text-[#B5B2DC]">Released by: </span>
                    <b>
                      {latestEmail
                        ? `${latestEmail.posterName} (ID ${latestEmail.posterAgentId}, TL ${latestEmail.posterTlId})`
                        : 'Youssef K. (ID 38864, TL 5102)'}
                    </b>
                  </div>
                  <div>
                    <span className="text-[#6B6A85] dark:text-[#B5B2DC]">Covered by: </span>
                    <b>
                      {latestEmail
                        ? `${latestEmail.coveringName} (ID ${latestEmail.coveringAgentId}, TL ${latestEmail.coveringTlId})`
                        : 'Hajar M. (ID 41090, TL 7731)'}
                    </b>
                  </div>
                </div>

                <p className="m-0 text-[12px] text-[#6B6A85] dark:text-[#B5B2DC]">
                  Confirmed training: {latestEmail?.queue ?? 'Callback'} ·{' '}
                  {latestEmail?.agentType ?? 'French only'}.
                </p>
              </div>
            </div>

            {emailLogs.length > 1 && (
              <div className="text-[12px] text-[#55546F] dark:text-[#B5B2DC] font-semibold">
                {emailLogs.length} shift covers processed in this workspace.
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
