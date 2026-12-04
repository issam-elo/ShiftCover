import React from 'react';
import { PageRoute, ThemeMode, TimezoneMode } from '../types/shift';

interface TopBarProps {
  route: PageRoute;
  timezone: TimezoneMode;
  onTimezoneChange: (tz: TimezoneMode) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  search?: string;
  onSearchChange?: (value: string) => void;
  onNavigate: (route: PageRoute) => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  route,
  timezone,
  onTimezoneChange,
  theme,
  onToggleTheme,
  search = '',
  onSearchChange,
  onNavigate,
}) => {
  const isBoard = route === 'board';

  return (
    <header className="bg-white dark:bg-[#1C1A3A] border-b border-transparent dark:border-[#38336E] flex items-center justify-between md:justify-start gap-2 lg:gap-3.5 px-3 sm:px-5 lg:px-7 py-2.5 sm:py-3.5 flex-nowrap shrink-0">
      <button
        type="button"
        onClick={() => onNavigate('board')}
        className="flex items-center gap-2 font-extrabold text-[16px] sm:text-[19px] lg:text-[21px] text-[#14122B] dark:text-[#F1F0FF] cursor-pointer bg-transparent border-0 p-0 whitespace-nowrap shrink-0"
      >
        <span
          className="hidden md:block w-[28px] h-[28px] lg:w-[32px] lg:h-[32px] rounded-[10px] bg-[#5B3DF5] dark:bg-[#6C4DF4] shrink-0"
          aria-hidden="true"
        />
        <span>ShiftCover</span>
      </button>

      {isBoard && onSearchChange ? (
        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search shifts"
          placeholder="Search name, agent ID or TL ID"
          className="hidden md:block flex-1 min-w-[140px] max-w-[340px] lg:max-w-[440px] xl:max-w-[540px] min-h-[42px] lg:min-h-[44px] rounded-full border-0 bg-[#ECEDF4] dark:bg-[#2A2658] px-4 lg:px-[18px] text-[13.5px] lg:text-[14px] font-medium text-[#14122B] dark:text-[#F1F0FF] placeholder:text-[#6B6A85] dark:placeholder:text-[#B5B2DC] ml-1 lg:ml-2 focus:outline-2 focus:outline-[#5B3DF5]"
        />
      ) : (
        <button
          type="button"
          onClick={() => onNavigate('board')}
          className="hidden md:flex ml-auto font-bold text-[14px] text-[#4A2FE0] dark:text-[#D5CEFF] min-h-[44px] px-2 items-center cursor-pointer bg-transparent border-0 whitespace-nowrap hover:underline"
        >
          ← Back to board
        </button>
      )}

      <div className="flex items-center gap-2 lg:gap-3.5 ml-auto md:ml-0 md:contents">
        <div
          role="group"
          aria-label="Timezone"
          className={`flex bg-[#ECEDF4] dark:bg-[#2A2658] rounded-full p-1 shrink-0 ${
            isBoard ? 'md:ml-auto' : ''
          }`}
        >
          <button
            type="button"
            onClick={() => onTimezoneChange('morocco')}
            aria-pressed={timezone === 'morocco'}
            className={`px-2 sm:px-3 lg:px-4 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-[12.5px] lg:text-[13px] font-bold cursor-pointer border-0 transition-colors whitespace-nowrap ${
              timezone === 'morocco'
                ? 'bg-[#5B3DF5] dark:bg-[#6C4DF4] text-white'
                : 'bg-transparent text-[#4B4A66] dark:text-[#B5B2DC] hover:text-[#14122B] dark:hover:text-white'
            }`}
          >
            Morocco
          </button>
          <button
            type="button"
            onClick={() => onTimezoneChange('canada')}
            aria-pressed={timezone === 'canada'}
            className={`px-2 sm:px-3 lg:px-4 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-[12.5px] lg:text-[13px] font-bold cursor-pointer border-0 transition-colors whitespace-nowrap ${
              timezone === 'canada'
                ? 'bg-[#5B3DF5] dark:bg-[#6C4DF4] text-white'
                : 'bg-transparent text-[#4B4A66] dark:text-[#B5B2DC] hover:text-[#14122B] dark:hover:text-white'
            }`}
          >
            Canada (ET)
          </button>
        </div>

      {isBoard && (
        <button
          type="button"
          onClick={() => onNavigate('docs')}
          className="hidden md:flex font-semibold text-[14px] text-[#14122B] dark:text-[#F1F0FF] min-h-[44px] px-2 items-center bg-transparent border-0 cursor-pointer whitespace-nowrap hover:text-[#5B3DF5] dark:hover:text-[#D5CEFF]"
        >
          TL &amp; Docs
        </button>
      )}

      <button
        type="button"
        onClick={onToggleTheme}
        aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        className="w-[38px] h-[38px] sm:w-[44px] sm:h-[44px] rounded-full border-0 bg-[#ECEDF4] dark:bg-[#2A2658] text-[#14122B] dark:text-[#F1F0FF] grid place-items-center shrink-0 cursor-pointer hover:opacity-90"
      >
        {theme === 'dark' ? (
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2" />
            <path d="M12 20v2" />
            <path d="m4.93 4.93 1.41 1.41" />
            <path d="m17.66 17.66 1.41 1.41" />
            <path d="M2 12h2" />
            <path d="M20 12h2" />
            <path d="m6.34 17.66-1.41 1.41" />
            <path d="m19.07 4.93-1.41 1.41" />
          </svg>
        ) : (
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
          </svg>
        )}
      </button>

        {isBoard && (
          <button
            type="button"
            onClick={() => onNavigate('post')}
            className="hidden md:inline-flex items-center justify-center border-0 rounded-full min-h-[42px] lg:min-h-[44px] px-4 lg:px-[22px] font-bold text-[13.5px] lg:text-[14px] bg-[#5B3DF5] dark:bg-[#6C4DF4] text-white cursor-pointer whitespace-nowrap shrink-0 hover:opacity-95"
          >
            + Post a cover
          </button>
        )}
      </div>
    </header>
  );
};
