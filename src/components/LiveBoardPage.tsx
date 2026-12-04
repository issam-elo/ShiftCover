import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AgentType,
  BoardFilters,
  DayKey,
  QueueType,
  Shift,
  ShiftLengthFilter,
  TimezoneMode,
} from '../types/shift';
import { AGENT_TYPES, INITIAL_FILTERS, QUEUES } from '../utils/shiftLogic';
import { WORKING_DAY_KEYS } from '../utils/timezone';
import { ShiftCard } from './ShiftCard';

interface LiveBoardPageProps {
  shifts: Shift[];
  filteredShifts: Shift[];
  newestShiftId: string | null;
  timezone: TimezoneMode;
  filters: BoardFilters;
  activeAgentId: string | null;
  bannerMessage: string | null;
  onDismissBanner: () => void;
  onUpdateFilters: (updater: (prev: BoardFilters) => BoardFilters) => void;
  onAcceptShift: (shiftId: string) => void;
  onWithdrawShift: (shiftId: string) => void;
  onPostClick: () => void;
  onDocsClick: () => void;
}

export const LiveBoardPage: React.FC<LiveBoardPageProps> = ({
  filteredShifts,
  newestShiftId,
  timezone,
  filters,
  activeAgentId,
  bannerMessage,
  onDismissBanner,
  onUpdateFilters,
  onAcceptShift,
  onWithdrawShift,
  onPostClick,
  onDocsClick,
}) => {
  const toggleDay = (day: DayKey) => {
    onUpdateFilters((prev) => {
      const exists = prev.days.includes(day);
      return {
        ...prev,
        days: exists ? prev.days.filter((d) => d !== day) : [...prev.days, day],
      };
    });
  };

  const toggleAgentType = (agentType: AgentType) => {
    onUpdateFilters((prev) => {
      const exists = prev.agentTypes.includes(agentType);
      return {
        ...prev,
        agentTypes: exists
          ? prev.agentTypes.filter((a) => a !== agentType)
          : [...prev.agentTypes, agentType],
      };
    });
  };

  const setLength = (length: ShiftLengthFilter) => {
    onUpdateFilters((prev) => ({ ...prev, length }));
  };

  const setQueue = (queue: QueueType | 'ALL') => {
    onUpdateFilters((prev) => ({ ...prev, queue }));
  };

  const resetAllFilters = () => {
    onUpdateFilters(() => ({ ...INITIAL_FILTERS }));
  };

  const zoneText = timezone === 'morocco' ? 'Morocco time' : 'Canada (ET)';

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      <AnimatePresence>
        {bannerMessage && (
          <motion.div
            key="board-banner"
            role="status"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.18 }}
            className="mx-4 sm:mx-6 mt-4 rounded-[16px] bg-[#EFEBFF] dark:bg-[#2E2A66] border border-[#D4CAFF] dark:border-[#494299] px-4 py-3 flex items-center justify-between gap-3 text-[13.5px] font-semibold text-[#3730A3] dark:text-[#E5E2FF] shrink-0"
          >
            <span>{bannerMessage}</span>
            <button
              type="button"
              onClick={onDismissBanner}
              aria-label="Dismiss notice"
              className="min-h-[36px] px-2.5 rounded-full bg-white/70 dark:bg-[#1C1A3A] text-[#14122B] dark:text-[#F1F0FF] text-[12px] font-bold border-0 cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Search Bar */}
      <div className="md:hidden px-3 pt-2.5 shrink-0">
        <input
          type="search"
          value={filters.search}
          onChange={(e) =>
            onUpdateFilters((prev) => ({ ...prev, search: e.target.value }))
          }
          aria-label="Search shifts mobile"
          placeholder="Search name, agent ID or TL ID"
          className="w-full min-h-[40px] rounded-full border-0 bg-white dark:bg-[#2A2658] px-4 text-[13px] font-medium text-[#14122B] dark:text-[#F1F0FF] placeholder:text-[#6B6A85] dark:placeholder:text-[#B5B2DC] focus:outline-2 focus:outline-[#5B3DF5]"
        />
      </div>

      {/* Queue Pill Row */}
      <div
        role="tablist"
        aria-label="Queue filter"
        className="flex gap-2 md:gap-[10px] px-3 sm:px-5 lg:px-7 pt-2.5 sm:pt-4 overflow-x-auto sc-no-scrollbar md:flex-wrap shrink-0"
      >
        <button
          type="button"
          role="tab"
          aria-selected={filters.queue === 'ALL'}
          onClick={() => setQueue('ALL')}
          className={`min-h-[36px] md:min-h-[44px] px-3.5 md:px-[18px] rounded-full border-0 font-semibold text-[12px] md:text-[13px] cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
            filters.queue === 'ALL'
              ? 'bg-[#5B3DF5] dark:bg-[#6C4DF4] text-white'
              : 'bg-white dark:bg-[#2A2658] text-[#14122B] dark:text-[#F1F0FF] hover:bg-[#EFEBFF] dark:hover:bg-[#38336E]'
          }`}
        >
          All queues
        </button>
        {QUEUES.map((q) => (
          <button
            key={q}
            type="button"
            role="tab"
            aria-selected={filters.queue === q}
            onClick={() => setQueue(q)}
            className={`min-h-[36px] md:min-h-[44px] px-3.5 md:px-[18px] rounded-full border-0 font-semibold text-[12px] md:text-[13px] cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
              filters.queue === q
                ? 'bg-[#5B3DF5] dark:bg-[#6C4DF4] text-white'
                : 'bg-white dark:bg-[#2A2658] text-[#14122B] dark:text-[#F1F0FF] hover:bg-[#EFEBFF] dark:hover:bg-[#38336E]'
            }`}
          >
            {q}
          </button>
        ))}
      </div>

      {/* Mobile Agent Type + Day + Shift Length Compact Pill Strip */}
      <div className="md:hidden flex flex-col gap-2 px-3 pt-2 shrink-0">
        <div
          aria-label="Agent type quick filter"
          className="flex gap-1.5 overflow-x-auto sc-no-scrollbar"
        >
          {AGENT_TYPES.map((type) => {
            const active = filters.agentTypes.includes(type);
            return (
              <button
                key={type}
                type="button"
                aria-pressed={active}
                onClick={() => toggleAgentType(type)}
                className={`min-h-[34px] px-3 rounded-full text-[11.5px] font-bold border cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#EFEBFF] dark:bg-[#2E2A66] border-[#5B3DF5] dark:border-[#8B74FF] text-[#4A2FE0] dark:text-[#D5CEFF]'
                    : 'bg-white dark:bg-[#1C1A3A] border-[#DDDCEA] dark:border-[#38336E] text-[#55546F] dark:text-[#B5B2DC]'
                }`}
              >
                {type}
              </button>
            );
          })}
          {WORKING_DAY_KEYS.map((day) => {
            const active = filters.days.includes(day);
            return (
              <button
                key={day}
                type="button"
                aria-pressed={active}
                onClick={() => toggleDay(day)}
                className={`min-h-[34px] px-3 rounded-full text-[11.5px] font-bold border cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#5B3DF5] dark:bg-[#6C4DF4] border-[#5B3DF5] text-white'
                    : 'bg-white dark:bg-[#1C1A3A] border-[#DDDCEA] dark:border-[#38336E] text-[#14122B] dark:text-[#F1F0FF]'
                }`}
              >
                {day}
              </button>
            );
          })}
          {(
            [
              { id: 'short', label: '≤ 6h' },
              { id: 'long', label: '8h+' },
            ] as const
          ).map((opt) => {
            const active = filters.length === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => setLength(active ? 'any' : opt.id)}
                className={`min-h-[34px] px-3 rounded-full text-[11.5px] font-bold border cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#5B3DF5] dark:bg-[#6C4DF4] border-[#5B3DF5] text-white'
                    : 'bg-white dark:bg-[#1C1A3A] border-[#DDDCEA] dark:border-[#38336E] text-[#14122B] dark:text-[#F1F0FF]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop 2-column body: fluid filter sidebar + scrollable card grid */}
      <div className="flex-1 min-h-0 overflow-y-auto md:overflow-hidden grid grid-cols-1 md:grid-cols-[clamp(236px,19.5vw,310px)_1fr] gap-3.5 md:gap-[clamp(16px,1.5vw,26px)] px-3 sm:px-5 lg:px-7 pt-3 md:pt-4 pb-18 md:pb-6">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden md:block md:h-full md:overflow-y-auto md:pr-1">
          <div className="bg-white dark:bg-[#1C1A3A] border border-transparent dark:border-[#38336E] rounded-[22px] p-4 mb-3">
            <div className="flex justify-between items-center font-extrabold text-[15px] mb-2 text-[#14122B] dark:text-[#F1F0FF]">
              <span>Day</span>
              <button
                type="button"
                onClick={() =>
                  onUpdateFilters((prev) => ({ ...prev, days: [] }))
                }
                className="font-medium text-[12px] text-[#6B6A85] dark:text-[#B5B2DC] bg-transparent border-0 p-0 cursor-pointer hover:text-[#5B3DF5] dark:hover:text-[#D5CEFF]"
              >
                Reset
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {WORKING_DAY_KEYS.map((day) => {
                const selected = filters.days.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleDay(day)}
                    className={`min-h-[44px] rounded-[14px] font-bold text-[13px] cursor-pointer transition-colors ${
                      selected
                        ? 'bg-[#5B3DF5] dark:bg-[#6C4DF4] border border-[#5B3DF5] text-white'
                        : 'bg-white dark:bg-[#2A2658] border border-[#DDDCEA] dark:border-[#38336E] text-[#14122B] dark:text-[#F1F0FF] hover:border-[#5B3DF5]'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-white dark:bg-[#1C1A3A] border border-transparent dark:border-[#38336E] rounded-[22px] p-4 mb-3">
            <div className="flex justify-between items-center font-extrabold text-[15px] mb-2 text-[#14122B] dark:text-[#F1F0FF]">
              <span>Agent type</span>
              <button
                type="button"
                onClick={() =>
                  onUpdateFilters((prev) => ({
                    ...prev,
                    agentTypes: [...AGENT_TYPES],
                  }))
                }
                className="font-medium text-[12px] text-[#6B6A85] dark:text-[#B5B2DC] bg-transparent border-0 p-0 cursor-pointer hover:text-[#5B3DF5] dark:hover:text-[#D5CEFF]"
              >
                Reset
              </button>
            </div>
            <div className="flex flex-col">
              {AGENT_TYPES.map((type) => {
                const checked = filters.agentTypes.includes(type);
                return (
                  <label
                    key={type}
                    className="flex items-center justify-between min-h-[44px] text-[14px] font-medium text-[#14122B] dark:text-[#F1F0FF] cursor-pointer select-none"
                  >
                    <span>{type}</span>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAgentType(type)}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`w-[22px] h-[22px] rounded-[7px] font-extrabold text-[13px] grid place-items-center transition-colors ${
                        checked
                          ? 'bg-[#5B3DF5] dark:bg-[#6C4DF4] text-white'
                          : 'bg-[#ECEDF4] dark:bg-[#2A2658] border border-[#DDDCEA] dark:border-[#38336E] text-transparent'
                      }`}
                    >
                      ✓
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="bg-white dark:bg-[#1C1A3A] border border-transparent dark:border-[#38336E] rounded-[22px] p-4 mb-3">
            <div className="flex justify-between items-center font-extrabold text-[15px] mb-2 text-[#14122B] dark:text-[#F1F0FF]">
              <span>Shift length</span>
            </div>
            <div
              role="group"
              aria-label="Shift length"
              className="flex bg-[#ECEDF4] dark:bg-[#2A2658] rounded-full p-1 m-0"
            >
              {(
                [
                  { id: 'any', label: 'Any' },
                  { id: 'short', label: '≤ 6h' },
                  { id: 'long', label: '8h+' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={filters.length === opt.id}
                  onClick={() => setLength(opt.id)}
                  className={`flex-1 text-center py-2.5 px-3 rounded-full text-[13px] font-bold border-0 cursor-pointer transition-colors whitespace-nowrap ${
                    filters.length === opt.id
                      ? 'bg-[#5B3DF5] dark:bg-[#6C4DF4] text-white'
                      : 'bg-transparent text-[#4B4A66] dark:text-[#B5B2DC]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Card Grid Column */}
        <div className="flex flex-col md:h-full md:min-h-0">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] sm:text-[13px] text-[#55546F] dark:text-[#B5B2DC] mb-2.5 sm:mb-3.5 shrink-0">
            <b className="text-[#14122B] dark:text-[#F1F0FF] text-[14px] sm:text-[15px] font-extrabold">
              {filteredShifts.length}{' '}
              {filteredShifts.length === 1 ? 'open shift' : 'open shifts'}
            </b>
            <div className="flex items-center gap-3">
              <span>Live · times in {zoneText}</span>
              <button
                type="button"
                onClick={onDocsClick}
                className="md:hidden text-[12px] font-bold text-[#4A2FE0] dark:text-[#D5CEFF] bg-transparent border-0 p-0 cursor-pointer underline"
              >
                TL &amp; Docs
              </button>
            </div>
          </div>

          <main className="sc-card-grid md:flex-1 md:min-h-0 md:overflow-y-auto md:pr-1 pb-2">
            {filteredShifts.length === 0 ? (
              <motion.div
                key="empty-state"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2 }}
                className="col-span-full bg-white dark:bg-[#1C1A3A] border border-transparent dark:border-[#38336E] rounded-[26px] p-8 text-center flex flex-col items-center gap-3"
              >
                <p className="m-0 font-bold text-[16px] text-[#14122B] dark:text-[#F1F0FF]">
                  No open shifts match those filters
                </p>
                <p className="m-0 text-[13.5px] text-[#55546F] dark:text-[#B5B2DC] max-w-md">
                  Try clearing your search or resetting the day, queue, agent type, or shift length filters.
                </p>
                <div className="flex gap-3 mt-1 flex-wrap justify-center">
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="min-h-[44px] px-5 rounded-full border-[1.5px] border-[#5B3DF5] dark:border-[#8B74FF] bg-white dark:bg-transparent text-[#4A2FE0] dark:text-[#D5CEFF] font-bold text-[13.5px] cursor-pointer"
                  >
                    Reset filters
                  </button>
                  <button
                    type="button"
                    onClick={onPostClick}
                    className="min-h-[44px] px-5 rounded-full border-0 bg-[#5B3DF5] dark:bg-[#6C4DF4] text-white font-bold text-[13.5px] cursor-pointer"
                  >
                    + Post a cover
                  </button>
                </div>
              </motion.div>
            ) : (
              <AnimatePresence mode="popLayout" initial={false}>
                {filteredShifts.map((shift) => {
                  const showWithdraw =
                    shift.posterAgentId === activeAgentId ||
                    shift.posterAgentId === '38864';
                  return (
                    <ShiftCard
                      key={shift.id}
                      shift={shift}
                      timezone={timezone}
                      isNewest={shift.id === newestShiftId}
                      showWithdrawAction={showWithdraw}
                      onAccept={onAcceptShift}
                      onWithdrawClick={onWithdrawShift}
                    />
                  );
                })}
              </AnimatePresence>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Sticky Bottom Action Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-[#1C1A3A]/95 backdrop-blur-sm border-t border-[#E4E3F0] dark:border-[#38336E] px-3 py-2">
        <button
          type="button"
          onClick={onPostClick}
          className="w-full min-h-[44px] rounded-full border-0 bg-[#5B3DF5] dark:bg-[#6C4DF4] text-white font-extrabold text-[14px] cursor-pointer sc-cta-shadow"
        >
          + Post a cover
        </button>
      </div>
    </div>
  );
};
