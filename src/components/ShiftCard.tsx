import React from 'react';
import { motion } from 'motion/react';
import { Shift, TimezoneMode } from '../types/shift';
import { formatShiftInZone } from '../utils/timezone';

interface ShiftCardProps {
  shift: Shift;
  timezone: TimezoneMode;
  isNewest: boolean;
  showWithdrawAction: boolean;
  onAccept: (shiftId: string) => void;
  onWithdrawClick: (shiftId: string) => void;
}

export const ShiftCard: React.FC<ShiftCardProps> = ({
  shift,
  timezone,
  isNewest,
  showWithdrawAction,
  onAccept,
  onWithdrawClick,
}) => {
  const formatted = formatShiftInZone(shift.startUtcMs, shift.endUtcMs, timezone);

  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, y: -14, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, y: -8 }}
      transition={{
        layout: { type: 'spring', stiffness: 380, damping: 32 },
        opacity: { duration: 0.22 },
        scale: { type: 'spring', stiffness: 420, damping: 28 },
        y: { type: 'spring', stiffness: 420, damping: 28 },
      }}
      whileHover={{ y: -2 }}
      className="bg-white dark:bg-[#1C1A3A] border border-transparent dark:border-[#38336E] rounded-[22px] sm:rounded-[26px] p-[6px] sm:p-[8px] flex flex-col gap-[8px] sm:gap-[10px] transition-shadow hover:shadow-[0_10px_28px_rgba(91,61,245,0.12)] dark:hover:shadow-[0_10px_28px_rgba(0,0,0,0.35)]"
    >
      <div
        className={`rounded-[17px] sm:rounded-[20px] p-3 sm:p-4 min-h-[118px] sm:min-h-[clamp(142px,13vh,178px)] flex flex-col transition-colors duration-300 ${
          isNewest
            ? 'sc-featured-hero text-white'
            : 'bg-[#E9EAF3] dark:bg-[#2A2658] text-[#14122B] dark:text-[#F1F0FF]'
        }`}
      >
        <div className="flex items-center gap-[6px] min-h-[24px] sm:min-h-[26px]">
          {isNewest && (
            <motion.span
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 500, damping: 24 }}
              className="bg-[#FFD21F] text-[#14122B] font-extrabold text-[10.5px] sm:text-[11px] px-2 sm:px-[10px] py-[4px] sm:py-[5px] rounded-full leading-none"
            >
              NEW
            </motion.span>
          )}
          <span
            className={`ml-auto font-mono-tabular font-bold text-[11px] sm:text-[12px] px-2 sm:px-[10px] py-[4px] sm:py-[5px] rounded-full leading-none ${
              isNewest
                ? 'bg-white text-[#14122B]'
                : 'bg-white dark:bg-[#1C1A3A] text-[#14122B] dark:text-[#F1F0FF]'
            }`}
          >
            {formatted.durationLabel}
          </span>
        </div>

        <div className="font-bold text-[13px] sm:text-[14px] mt-auto">{formatted.dayLabel}</div>
        <div className="font-mono-tabular font-bold text-[22px] sm:text-[clamp(23px,1.5vw,28px)] tracking-[-0.02em] leading-[1.2]">
          {formatted.timeRange}
        </div>
        <div className="text-[10.5px] sm:text-[11px] font-bold tracking-[0.06em] uppercase opacity-80 flex items-center gap-2 mt-0.5">
          <span>{formatted.zoneLabel}</span>
          {formatted.endsNextDay && (
            <span className="bg-[#FFE08A] text-[#5C3B00] rounded-[6px] px-[6px] py-[2px] text-[10.5px] sm:text-[11px] font-bold tracking-normal normal-case opacity-100">
              ends +1d
            </span>
          )}
        </div>
      </div>

      <div className="px-2 sm:px-[10px] pt-[1px] sm:pt-[2px] pb-2 sm:pb-[10px] flex flex-col gap-2 sm:gap-[10px]">
        <div className="flex gap-[6px] flex-wrap">
          <span className="bg-[#14122B] dark:bg-[#F1F0FF] text-white dark:text-[#14122B] font-bold text-[11px] sm:text-[12px] px-2.5 sm:px-[11px] py-[5px] sm:py-[6px] rounded-full leading-none">
            {shift.queue}
          </span>
          <span className="bg-[#EFEBFF] dark:bg-[#2E2A66] text-[#4A2FE0] dark:text-[#D5CEFF] font-bold text-[11px] sm:text-[12px] px-2.5 sm:px-[11px] py-[5px] sm:py-[6px] rounded-full leading-none">
            {shift.agentType}
          </span>
        </div>

        <div
          className={`flex items-center text-[#55546F] dark:text-[#B5B2DC] min-h-[36px] sm:min-h-[44px] ${
            showWithdrawAction ? 'gap-[5px] text-[11px]' : 'gap-[8px] text-[12px] sm:text-[12.5px]'
          }`}
        >
          <span
            className={`font-mono-tabular font-bold bg-[#E3E7FF] dark:bg-[#26235A] text-[#3730A3] dark:text-[#C7D2FE] rounded-[8px] shrink-0 ${
              showWithdrawAction ? 'text-[10.5px] px-[6px] py-[4px]' : 'text-[11px] sm:text-[11.5px] px-[7px] sm:px-[8px] py-[4px] sm:py-[5px]'
            }`}
          >
            TL {shift.posterTlId}
          </span>
          <span className="truncate min-w-0">
            {shift.posterName} · {shift.posterAgentId}
          </span>
          {showWithdrawAction && (
            <button
              type="button"
              onClick={() => onWithdrawClick(shift.id)}
              className="ml-auto border-0 bg-transparent text-[#B3261E] dark:text-[#FFB4AB] font-bold text-[11.5px] min-h-[36px] sm:min-h-[44px] px-0 shrink-0 cursor-pointer hover:underline"
            >
              Withdraw
            </button>
          )}
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() => onAccept(shift.id)}
          className={`w-full min-h-[40px] sm:min-h-[44px] rounded-full font-bold text-[13px] sm:text-[14px] cursor-pointer transition-colors ${
            isNewest
              ? 'border-0 bg-[#5B3DF5] dark:bg-[#6C4DF4] text-white hover:opacity-95'
              : 'border-[1.5px] border-[#5B3DF5] dark:border-[#8B74FF] bg-white dark:bg-transparent text-[#4A2FE0] dark:text-[#D5CEFF] hover:bg-[#EFEBFF] dark:hover:bg-[#2A2658]'
          }`}
        >
          Accept this shift
        </motion.button>
      </div>
    </motion.article>
  );
};
