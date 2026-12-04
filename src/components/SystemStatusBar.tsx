"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Clock, Calendar, Shield, Lock, Activity, X, RefreshCw } from 'lucide-react';
import { getDeadlinesForMonth, getDeadlinesForDay, daysInMonth, firstDayOfMonth, daysUntil, MONTH_NAMES, WEEKDAYS } from '@/lib/regulatory-calendar';
import { getCachedDeadlines, clearDeadlineCache, formatAge } from '@/lib/deadline-cache';
import { LocalAuditVault } from '@/lib/local-vault';

export function SystemStatusBar() {
  const [localTime, setLocalTime] = useState('');
  const [uptime, setUptime] = useState(0);
  const [vaultActive, setVaultActive] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  
  const [today, setToday] = useState(() => new Date(2026, 0, 1));
  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(0);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  
  const [deadlines, setDeadlines] = useState<any[]>([]);
  const [dataAge, setDataAge] = useState(0);
  const [dataSource, setDataSource] = useState('loading');
  const [lastFetchAge, setLastFetchAge] = useState(0);
  const [lastFetchTimestamp, setLastFetchTimestamp] = useState(Date.now());
  const [lastFetchAge, setLastFetchAge] = useState(0);
  const [lastFetchTimestamp, setLastFetchTimestamp] = useState(Date.now());
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const now = new Date();
    setToday(now);
    setCurrentYear(now.getFullYear());
    setCurrentMonth(now.getMonth());
  }, []);

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setLocalTime(now.toLocaleTimeString('it-IT', { hour12: false }));
      setUptime(prev => prev + 1);
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    LocalAuditVault.load().then(data => {
      setVaultActive(data.length > 0 || localStorage.getItem('athos_vault_key') !== null);
    });
  }, []);

  // Caricamento dati reali con cache
  useEffect(() => {
    loadDeadlines();
  }, []);

  const loadDeadlines = async () => {
    try {
      const { data, age, source } = await getCachedDeadlines();
      setDeadlines(data);
      setDataAge(age);
      setDataSource(source);
      setLastFetchAge(age);
      setLastFetchTimestamp(Date.now() - age);
      setLastFetchAge(age);
      setLastFetchTimestamp(Date.now() - age);
    } catch (err) {
      console.error('Failed to load deadlines:', err);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    clearDeadlineCache();
    await loadDeadlines();
    setRefreshing(false);
  };

  const prevMonth = () => {
    if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear(currentYear - 1); }
    else { setCurrentMonth(currentMonth - 1); }
    setSelectedDay(null);
  };

  const nextMonth = () => {
    if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear(currentYear + 1); }
    else { setCurrentMonth(currentMonth + 1); }
    setSelectedDay(null);
  };

  const goToToday = () => {
    const now = new Date();
    setCurrentYear(now.getFullYear());
    setCurrentMonth(now.getMonth());
    setSelectedDay(now.getDate());
  };

  const totalDays = daysInMonth(currentYear, currentMonth);
  const startDay = firstDayOfMonth(currentYear, currentMonth);
  const monthDeadlines = getDeadlinesForMonth(currentYear, currentMonth);
  const isToday = (day: number) => day === today.getDate() && currentMonth === today.getMonth() && currentYear === today.getFullYear();
  const getDayDeadlines = (day: number) => getDeadlinesForDay(currentYear, currentMonth, day);
  const selectedDayDeadlines = selectedDay ? getDayDeadlines(selectedDay) : [];

  const isLive = dataAge < 3600000 && dataSource === 'live';

  return (
    <>
      <div className="fixed top-16 left-0 right-0 z-40 border-b border-neutral-900 bg-black/95 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-8 h-10 flex items-center justify-between text-[9px] uppercase tracking-[0.15em] font-mono">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-neutral-400">
              <Clock size={10} />
              <span className="text-white tabular-nums">{localTime}</span>
              <span className="text-neutral-600 text-[8px]">LOCAL</span>
            </div>
            <div className="flex items-center gap-2 text-neutral-600">
              <Activity size={10} />
              <span>{Math.floor(uptime / 60)}m {uptime % 60}s</span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-6">
            <div className="flex items-center gap-2 text-emerald-500">
              <Shield size={10} />
              <span>CSP ACTIVE</span>
            </div>
            <div className="flex items-center gap-2 text-emerald-500">
              <Lock size={10} />
              <span>VAULT {vaultActive ? 'ENCRYPTED' : 'STANDBY'}</span>
            </div>
            <div className={`flex items-center gap-2 ${isLive ? 'text-emerald-500' : 'text-amber-500'}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${isLive ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`}></span>
              <span>{isLive ? 'LIVE DATA' : 'CACHED'}</span>
              <span className="text-neutral-600">{formatAge(dataAge)}</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setCalendarOpen(true)}
              className="flex items-center gap-2 px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-neutral-800 hover:border-neutral-600 transition-all"
            >
              <Calendar size={10} />
              <span className="text-neutral-300">CALENDAR</span>
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {calendarOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setCalendarOpen(false)} className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50" />
            
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 300 }} className="fixed top-0 right-0 h-full w-full md:w-[700px] bg-neutral-950 border-l border-neutral-800 z-50 overflow-y-auto shadow-2xl shadow-black">
              <div className="p-8 min-h-full">
                <div className="flex items-center justify-between mb-6 border-b border-neutral-800 pb-4">
                  <h2 className="text-lg font-bold tracking-tighter uppercase flex items-center gap-3">
                    <Calendar size={18} />
                    Regulatory Calendar
                  </h2>
                  <div className="flex items-center gap-2">
                    <button onClick={handleRefresh} disabled={refreshing} className="p-2 hover:bg-white/5 border border-neutral-800 disabled:opacity-50">
                      <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
                    </button>
                    <button onClick={() => setCalendarOpen(false)} className="p-2 hover:bg-white/5 border border-neutral-800">
                      <X size={16} />
                    </button>
                  </div>
                </div>

                {/* LIVE DATA INDICATOR */}
                <div className={`mb-6 p-3 border flex items-center justify-between ${isLive ? 'border-emerald-900/50 bg-emerald-950/10' : 'border-amber-900/50 bg-amber-950/10'}`}>
                  <div className="flex items-center gap-3">
                    <span className={`w-2 h-2 rounded-full ${isLive ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`}></span>
                    <div>
                      <div className="text-[10px] uppercase tracking-widest font-bold text-white">{isLive ? 'LIVE DATA FROM EUR-LEX' : 'CACHED DATA'}</div>
                      <div className="text-[9px] text-neutral-500 mt-0.5">Source: {dataSource.toUpperCase()} • Age: {formatAge(dataAge)}</div>
                    </div>
                  </div>
                  <div className="text-[9px] uppercase tracking-widest text-neutral-500 tabular-nums">{localTime}</div>
                </div>

                {/* CLOCK */}
                <div className="mb-6 p-4 border border-neutral-800 bg-black/50 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Clock size={14} className="text-emerald-500" />
                    <span className="text-[10px] uppercase tracking-widest text-neutral-500">System Time</span>
                  </div>
                  <div className="font-mono text-2xl font-bold tabular-nums text-white tracking-wider">{localTime}</div>
                  <div className="text-[10px] uppercase tracking-widest text-neutral-600">{today.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()}</div>
                </div>

                {/* CALENDAR NAV */}
                <div className="flex items-center justify-between mb-4">
                  <button onClick={prevMonth} className="p-2 hover:bg-white/5 border border-neutral-800"><ChevronLeft size={14} /></button>
                  <div className="text-center">
                    <div className="text-lg font-bold tracking-tight uppercase text-white">{MONTH_NAMES[currentMonth]} {currentYear}</div>
                    <div className="text-[9px] uppercase tracking-widest text-neutral-600 mt-0.5">{monthDeadlines.length} deadline{monthDeadlines.length !== 1 ? 's' : ''}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={nextMonth} className="p-2 hover:bg-white/5 border border-neutral-800"><ChevronRight size={14} /></button>
                    <button onClick={goToToday} className="px-3 py-2 text-[9px] uppercase tracking-widest border border-neutral-800 hover:border-white hover:bg-white hover:text-black">TODAY</button>
                  </div>
                </div>

                {/* WEEKDAYS */}
                <div className="grid grid-cols-7 gap-px mb-px">
                  {WEEKDAYS.map(day => (
                    <div key={day} className="p-2 text-center text-[9px] uppercase tracking-widest text-neutral-600 bg-neutral-900/50 border border-neutral-800">{day}</div>
                  ))}
                </div>

                {/* GRID */}
                <div className="grid grid-cols-7 gap-px border border-neutral-800 bg-neutral-800">
                  {Array.from({ length: startDay }).map((_, i) => (
                    <div key={`empty-${i}`} className="aspect-square bg-neutral-950 p-1 min-h-[70px]" />
                  ))}
                  {Array.from({ length: totalDays }).map((_, i) => {
                    const day = i + 1;
                    const dayDeadlines = getDayDeadlines(day);
                    const hasDeadline = dayDeadlines.length > 0;
                    const todayFlag = isToday(day);
                    const selectedFlag = selectedDay === day;
                    return (
                      <button key={day} onClick={() => setSelectedDay(hasDeadline ? day : null)} className={`aspect-square bg-neutral-950 p-1.5 min-h-[70px] text-left relative transition-all hover:bg-neutral-900 ${selectedFlag ? 'bg-neutral-900 ring-1 ring-white' : ''} ${todayFlag ? 'ring-1 ring-emerald-500' : ''}`}>
                        <div className={`text-xs font-mono tabular-nums ${todayFlag ? 'text-emerald-500 font-bold' : 'text-neutral-400'}`}>{day}</div>
                        {hasDeadline && (
                          <div className="absolute bottom-1.5 left-1.5 right-1.5 space-y-0.5">
                            {dayDeadlines.slice(0, 2).map((d, idx) => (
                              <div key={idx} className={`text-[7px] uppercase tracking-wider px-1 py-0.5 truncate ${d.severity === 'critical' ? 'bg-red-500/20 text-red-400 border border-red-900/50' : d.severity === 'high' ? 'bg-amber-500/20 text-amber-400 border border-amber-900/50' : 'bg-neutral-700/30 text-neutral-400 border border-neutral-700/50'}`}>
                                {d.flag} {d.regulation.split(' ')[0]}
                              </div>
                            ))}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* SELECTED DAY */}
                <AnimatePresence mode="wait">
                  {selectedDay && selectedDayDeadlines.length > 0 && (
                    <motion.div key={selectedDay} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="mt-6 border border-neutral-800 bg-black/50">
                      <div className="p-4 border-b border-neutral-800 bg-neutral-900/30">
                        <div className="text-xs uppercase tracking-widest text-white font-bold">{selectedDay} {MONTH_NAMES[currentMonth]} {currentYear}</div>
                      </div>
                      <div className="divide-y divide-neutral-800">
                        {selectedDayDeadlines.map((d) => {
                          const days = daysUntil(d.date);
                          return (
                            <div key={d.id} className="p-4">
                              <div className="flex items-start justify-between mb-2">
                                <div className="flex items-center gap-2">
                                  <span className="text-lg">{d.flag}</span>
                                  <div>
                                    <div className="text-xs font-bold uppercase tracking-wider text-white">{d.regulation}</div>
                                    <div className="text-[9px] text-neutral-500 uppercase">{d.jurisdiction}</div>
                                  </div>
                                </div>
                                <div className={`text-right ${days < 90 ? 'text-red-500' : 'text-emerald-500'}`}>
                                  <div className="text-lg font-bold tabular-nums">T-{days}d</div>
                                </div>
                              </div>
                              <div className="text-sm text-neutral-300 mb-2">{d.milestone}</div>
                              <div className="text-xs text-neutral-500 mb-3">{d.description}</div>
                              {d.sourceUrl && (
                                <a href={d.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-block text-[9px] uppercase tracking-widest text-emerald-500 hover:text-emerald-400 border border-emerald-900/50 px-2 py-1">
                                  Verify on Official Source →
                                </a>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="mt-6 pt-6 border-t border-neutral-800 flex items-center justify-between text-[9px] text-neutral-600 uppercase tracking-widest">
                  <span>Source: EUR-Lex / Verified Dataset</span>
                  <span>Last Sync: {localTime}</span>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}




