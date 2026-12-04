import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AcceptCoverPage } from './components/AcceptCoverPage';
import { LiveBoardPage } from './components/LiveBoardPage';
import { LiveToast, LiveToastItem } from './components/LiveToast';
import { PostCoverPage } from './components/PostCoverPage';
import { TlDocsPage } from './components/TlDocsPage';
import { TopBar } from './components/TopBar';
import {
  AgentRecord,
  AgentType,
  BoardFilters,
  EmailLog,
  PageRoute,
  QueueType,
  Shift,
  ThemeMode,
  TimezoneMode,
} from './types/shift';
import {
  acceptShiftCover,
  createSeedAgents,
  createSeedShifts,
  filterShifts,
  getNewestShiftId,
  INITIAL_FILTERS,
  postShiftCover,
  simulateLiveBoardEvent,
  withdrawShiftCover,
} from './utils/shiftLogic';

const STORAGE_KEYS = {
  shifts: 'shiftcover_shifts_v1',
  agents: 'shiftcover_agents_v1',
  emails: 'shiftcover_emails_v1',
  activeAgentId: 'shiftcover_active_agent_id_v1',
  timezone: 'shiftcover_timezone_v1',
  theme: 'shiftcover_theme_v1',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function getInitialTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEYS.theme);
    if (saved === 'light' || saved === 'dark') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // ignore
  }
  return 'light';
}

function getInitialTimezone(): TimezoneMode {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEYS.timezone);
    if (saved === 'morocco' || saved === 'canada') return saved;
  } catch {
    // ignore
  }
  return 'morocco';
}

export default function App() {
  const [shifts, setShifts] = useState<Shift[]>(() =>
    loadJson<Shift[]>(STORAGE_KEYS.shifts, createSeedShifts())
  );
  const [agents, setAgents] = useState<Record<string, AgentRecord>>(() =>
    loadJson<Record<string, AgentRecord>>(STORAGE_KEYS.agents, createSeedAgents())
  );
  const [emailLogs, setEmailLogs] = useState<EmailLog[]>(() =>
    loadJson<EmailLog[]>(STORAGE_KEYS.emails, [])
  );
  const [activeAgentId, setActiveAgentId] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEYS.activeAgentId);
    } catch {
      return null;
    }
  });

  const [timezone, setTimezone] = useState<TimezoneMode>(getInitialTimezone);
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [route, setRoute] = useState<PageRoute>('board');
  const [selectedShiftId, setSelectedShiftId] = useState<string | null>(null);
  const [focusWithdraw, setFocusWithdraw] = useState(false);
  const [filters, setFilters] = useState<BoardFilters>(INITIAL_FILTERS);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);
  const [liveToast, setLiveToast] = useState<LiveToastItem | null>(null);

  const shiftsRef = useRef(shifts);
  const agentsRef = useRef(agents);
  const emailLogsRef = useRef(emailLogs);
  const timezoneRef = useRef(timezone);
  const routeRef = useRef(route);
  const selectedShiftIdRef = useRef(selectedShiftId);
  const simTickRef = useRef(0);

  useEffect(() => {
    shiftsRef.current = shifts;
  }, [shifts]);

  useEffect(() => {
    agentsRef.current = agents;
  }, [agents]);

  useEffect(() => {
    emailLogsRef.current = emailLogs;
  }, [emailLogs]);

  useEffect(() => {
    timezoneRef.current = timezone;
  }, [timezone]);

  useEffect(() => {
    routeRef.current = route;
  }, [route]);

  useEffect(() => {
    selectedShiftIdRef.current = selectedShiftId;
  }, [selectedShiftId]);

  // Sync dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.timezone, timezone);
    } catch {
      // ignore
    }
  }, [timezone]);

  const broadcastSync = (
    nextShifts: Shift[],
    nextAgents: Record<string, AgentRecord>,
    nextEmails: EmailLog[]
  ) => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.shifts, JSON.stringify(nextShifts));
      window.localStorage.setItem(STORAGE_KEYS.agents, JSON.stringify(nextAgents));
      window.localStorage.setItem(STORAGE_KEYS.emails, JSON.stringify(nextEmails));
      if (typeof BroadcastChannel !== 'undefined') {
        const ch = new BroadcastChannel('shiftcover_live');
        ch.postMessage({ type: 'sync' });
        ch.close();
      }
    } catch {
      // ignore
    }
  };

  // Real-time cross-tab synchronization
  useEffect(() => {
    const refreshFromStorage = () => {
      setShifts(loadJson<Shift[]>(STORAGE_KEYS.shifts, createSeedShifts()));
      setAgents(loadJson<Record<string, AgentRecord>>(STORAGE_KEYS.agents, createSeedAgents()));
      setEmailLogs(loadJson<EmailLog[]>(STORAGE_KEYS.emails, []));
    };

    const onStorage = (e: StorageEvent) => {
      if (
        e.key === STORAGE_KEYS.shifts ||
        e.key === STORAGE_KEYS.agents ||
        e.key === STORAGE_KEYS.emails
      ) {
        refreshFromStorage();
      }
    };

    window.addEventListener('storage', onStorage);
    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel('shiftcover_live');
      channel.onmessage = () => refreshFromStorage();
    }

    return () => {
      window.removeEventListener('storage', onStorage);
      if (channel) channel.close();
    };
  }, []);

  // Simulated live board activity: new covers appear and older ones get covered/removed
  useEffect(() => {
    const triggerSimulatedEvent = () => {
      const protectedId = routeRef.current === 'accept' ? selectedShiftIdRef.current : null;
      const nowMs = Date.now();
      const event = simulateLiveBoardEvent(
        shiftsRef.current,
        agentsRef.current,
        emailLogsRef.current,
        timezoneRef.current,
        protectedId,
        simTickRef.current++,
        nowMs
      );

      if (!event.shiftId) return;

      shiftsRef.current = event.shifts;
      agentsRef.current = event.agents;
      emailLogsRef.current = event.emailLogs;

      setShifts(event.shifts);
      setAgents(event.agents);
      setEmailLogs(event.emailLogs);
      broadcastSync(event.shifts, event.agents, event.emailLogs);
      setLiveToast({
        id: `${event.kind}-${nowMs}-${simTickRef.current}`,
        kind: event.kind,
        title: event.title,
        detail: event.detail,
      });
    };

    let intervalId: number | null = null;
    const initialTimer = window.setTimeout(() => {
      triggerSimulatedEvent();
      intervalId = window.setInterval(triggerSimulatedEvent, 12000);
    }, 5500);

    return () => {
      window.clearTimeout(initialTimer);
      if (intervalId !== null) window.clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    if (!liveToast) return;
    const timer = window.setTimeout(() => {
      setLiveToast((current) => (current?.id === liveToast.id ? null : current));
    }, 5500);
    return () => window.clearTimeout(timer);
  }, [liveToast]);

  const newestShiftId = useMemo(() => getNewestShiftId(shifts), [shifts]);

  const filteredShifts = useMemo(
    () => filterShifts(shifts, filters, timezone),
    [shifts, filters, timezone]
  );

  const selectedShift = useMemo(
    () => shifts.find((s) => s.id === selectedShiftId) ?? null,
    [shifts, selectedShiftId]
  );

  const activeAgent = activeAgentId ? agents[activeAgentId] ?? null : null;

  const navigateTo = (nextRoute: PageRoute) => {
    setFocusWithdraw(false);
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAccept = (shiftId: string, withWithdrawFocus = false) => {
    setSelectedShiftId(shiftId);
    setFocusWithdraw(withWithdrawFocus);
    setRoute('accept');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePostSubmit = (payload: {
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
  }) => {
    const res = postShiftCover(shifts, agents, payload);
    if (!res.ok) {
      return { ok: false, error: res.error };
    }
    setShifts(res.shifts);
    setAgents(res.agents);
    const trimmedId = payload.agentId.trim();
    setActiveAgentId(trimmedId);
    try {
      window.localStorage.setItem(STORAGE_KEYS.activeAgentId, trimmedId);
    } catch {
      // ignore
    }
    broadcastSync(res.shifts, res.agents, emailLogs);
    setBannerMessage(
      `Shift posted to the live board (${payload.queue} · ${payload.agentType}). Your team leader will be emailed when someone accepts it.`
    );
    setRoute('board');
    return { ok: true };
  };

  const handleAcceptSubmit = (payload: {
    shiftId: string;
    name: string;
    agentId: string;
    tlId: string;
    pin: string;
    trainedConfirmed: boolean;
  }) => {
    const res = acceptShiftCover(shifts, agents, payload);
    if (!res.ok || !res.emailLog) {
      return { ok: false, error: res.error };
    }
    const nextEmails = [res.emailLog, ...emailLogs];
    setShifts(res.shifts);
    setAgents(res.agents);
    setEmailLogs(nextEmails);
    const trimmedId = payload.agentId.trim();
    setActiveAgentId(trimmedId);
    try {
      window.localStorage.setItem(STORAGE_KEYS.activeAgentId, trimmedId);
    } catch {
      // ignore
    }
    broadcastSync(res.shifts, res.agents, nextEmails);
    setBannerMessage(
      `Shift covered! Removed from the board and both Team Leaders (TL ${res.emailLog.posterTlId} & TL ${res.emailLog.coveringTlId}) were emailed automatically.`
    );
    setRoute('board');
    return { ok: true };
  };

  const handleWithdrawSubmit = (shiftId: string, pin: string) => {
    const res = withdrawShiftCover(shifts, agents, shiftId, pin);
    if (!res.ok) {
      return { ok: false, error: res.error };
    }
    setShifts(res.shifts);
    broadcastSync(res.shifts, agents, emailLogs);
    setBannerMessage('Shift withdrawn from the board. Nobody was emailed.');
    setRoute('board');
    return { ok: true };
  };

  const isFixedWindowRoute = route === 'post' || route === 'accept' || route === 'docs';
  const pageKey = route === 'accept' ? `${route}-${selectedShiftId ?? 'none'}` : route;

  return (
    <MotionConfig reducedMotion="user">
      <div className="sc-backdrop h-dvh p-1.5 sm:p-[clamp(10px,1.2vw,20px)] box-border flex flex-col overflow-hidden">
        <div className="w-full max-w-[2200px] mx-auto bg-[#F0F1F7] dark:bg-[#161430] rounded-[20px] sm:rounded-[26px] xl:rounded-[30px] overflow-hidden sc-window-shadow border border-transparent dark:border-[#38336E] flex flex-col flex-1 min-h-0">
          <TopBar
            route={route}
            timezone={timezone}
            onTimezoneChange={setTimezone}
            theme={theme}
            onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            search={filters.search}
            onSearchChange={(value) =>
              setFilters((prev) => ({ ...prev, search: value }))
            }
            onNavigate={navigateTo}
          />

          <div className="relative flex-1 min-h-0 flex flex-col overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={pageKey}
                initial={{ opacity: 0, y: 10 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] },
                }}
                exit={{
                  opacity: 0,
                  y: -6,
                  transition: { duration: 0.09, ease: 'easeIn' },
                }}
                className="flex-1 min-h-0 flex flex-col overflow-hidden"
              >
                {isFixedWindowRoute && (
                  <div className="md:hidden px-3 pt-2 -mb-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => navigateTo('board')}
                      className="font-bold text-[13px] text-[#4A2FE0] dark:text-[#D5CEFF] min-h-[36px] inline-flex items-center bg-transparent border-0 p-0 cursor-pointer hover:underline"
                    >
                      ← Back to board
                    </button>
                  </div>
                )}

                {route === 'board' && (
                  <LiveBoardPage
                    shifts={shifts}
                    filteredShifts={filteredShifts}
                    newestShiftId={newestShiftId}
                    timezone={timezone}
                    filters={filters}
                    activeAgentId={activeAgentId}
                    bannerMessage={bannerMessage}
                    onDismissBanner={() => setBannerMessage(null)}
                    onUpdateFilters={setFilters}
                    onAcceptShift={(id) => handleOpenAccept(id, false)}
                    onWithdrawShift={(id) => handleOpenAccept(id, true)}
                    onPostClick={() => navigateTo('post')}
                    onDocsClick={() => navigateTo('docs')}
                  />
                )}

                {route === 'post' && (
                  <PostCoverPage
                    timezone={timezone}
                    agents={agents}
                    initialAgent={activeAgent}
                    onSubmit={handlePostSubmit}
                  />
                )}

                {route === 'accept' && (
                  <AcceptCoverPage
                    shift={selectedShift}
                    timezone={timezone}
                    agents={agents}
                    initialAgent={activeAgent}
                    focusWithdraw={focusWithdraw}
                    onAccept={handleAcceptSubmit}
                    onWithdraw={handleWithdrawSubmit}
                    onBackToBoard={() => navigateTo('board')}
                  />
                )}

                {route === 'docs' && (
                  <TlDocsPage
                    shifts={shifts}
                    emailLogs={emailLogs}
                    timezone={timezone}
                    onPostClick={() => navigateTo('post')}
                    onBackToBoard={() => navigateTo('board')}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        <LiveToast
          toast={liveToast}
          onDismiss={() => setLiveToast(null)}
          onClickAction={() => {
            setLiveToast(null);
            navigateTo('board');
          }}
        />
      </div>
    </MotionConfig>
  );
}
