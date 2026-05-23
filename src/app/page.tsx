"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { format, parseISO } from "date-fns";
import {
  Sun,
  Moon,
  Clock,
  Check,
  X,
  Minus,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Trophy,
  Sparkles,
  Flame,
  Swords,
  Shield,
  Zap,
  Star,
  Target,
  BookOpen,
  MessageCircle,
  TrendingUp,
  Award,
  Skull,
  Crown,
} from "lucide-react";
import {
  PHASES,
  DAILY_TARGETS,
  ENGLISH_COMMUNICATION,
  type CheckValue,
  type ScoreValue,
  type DayData,
  type HunterProfile,
  calculateStats,
  calculateXpEarned,
  getRankForLevel,
  xpForLevel,
  createDefaultProfile,
  RANK_THRESHOLDS,
} from "@/lib/tracker-data";
import {
  getOrCreateDayData,
  saveDayData,
  getAllDays,
  deleteDayData,
  getProfile,
  saveProfile,
} from "@/lib/db";

type Tab = "quests" | "log" | "rank" | "more";

export default function DailyTrackerApp() {
  const [currentDate, setCurrentDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [dayData, setDayData] = useState<DayData | null>(null);
  const [tab, setTab] = useState<Tab>("quests");
  const [allDays, setAllDays] = useState<DayData[]>([]);
  const [profile, setProfile] = useState<HunterProfile>(createDefaultProfile());
  const [loading, setLoading] = useState(true);
  const [showXpGain, setShowXpGain] = useState(false);
  const [xpGained, setXpGained] = useState(0);
  const prevChecksRef = useRef<Record<number, CheckValue>>({});

  const loadData = useCallback(async (date: string) => {
    try {
      const data = await getOrCreateDayData(date);
      setDayData(data);
      prevChecksRef.current = { ...data.checks };
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  const loadHistory = useCallback(async () => {
    try {
      const days = await getAllDays();
      setAllDays(days.sort((a, b) => b.date.localeCompare(a.date)));
    } catch {
      // silent
    }
  }, []);

  const loadProfile = useCallback(async () => {
    try {
      const p = await getProfile();
      setProfile(p);
    } catch {
      // silent
    }
  }, []);

  useEffect(() => {
    loadData(currentDate);
    loadProfile();
  }, [currentDate, loadData, loadProfile]);

  useEffect(() => {
    if (tab === "log" || tab === "rank") {
      loadHistory();
    }
  }, [tab, loadHistory]);

  const updateData = useCallback(
    (updates: Partial<DayData>) => {
      if (!dayData) return;
      const newData = { ...dayData, ...updates };
      setDayData(newData);
    },
    [dayData]
  );

  // Auto-save with debounce
  useEffect(() => {
    if (!dayData) return;
    const timer = setTimeout(() => {
      saveDayData(dayData);
    }, 800);
    return () => clearTimeout(timer);
  }, [dayData]);

  // XP gain animation on task completion
  useEffect(() => {
    if (!dayData) return;
    const prevChecks = prevChecksRef.current;
    const currentChecks = dayData.checks;

    let newYes = 0;
    for (const key of Object.keys(currentChecks)) {
      const id = Number(key);
      if (currentChecks[id] === "yes" && prevChecks[id] !== "yes") {
        newYes++;
      }
    }
    if (newYes > 0) {
      const xpEarned = newYes * 5;
      setXpGained(xpEarned);
      setShowXpGain(true);
      const newProfile = { ...profile, xp: profile.xp + xpEarned };
      // Check level up
      const xpNeeded = xpForLevel(newProfile.level);
      if (newProfile.xp >= xpNeeded) {
        newProfile.xp -= xpNeeded;
        newProfile.level += 1;
        newProfile.rank = getRankForLevel(newProfile.level).rank;
      }
      saveProfile(newProfile);
      setProfile(newProfile);
      setTimeout(() => setShowXpGain(false), 1500);
    }
    prevChecksRef.current = { ...currentChecks };
  }, [dayData?.checks]);

  const setCheck = (id: number, value: CheckValue) => {
    updateData({ checks: { ...dayData!.checks, [id]: value } });
  };

  const setScore = (id: number, value: ScoreValue) => {
    updateData({ scores: { ...dayData!.scores, [id]: value } });
  };

  const setText = (id: number, value: string) => {
    updateData({ texts: { ...dayData!.texts, [id]: value } });
  };

  const setDayRating = (value: ScoreValue) => {
    updateData({ dayRating: value });
  };

  const navigateDate = (direction: number) => {
    const d = parseISO(currentDate);
    d.setDate(d.getDate() + direction);
    setCurrentDate(format(d, "yyyy-MM-dd"));
    setLoading(true);
  };

  const goToToday = () => {
    setCurrentDate(format(new Date(), "yyyy-MM-dd"));
    setLoading(true);
  };

  const isToday = currentDate === format(new Date(), "yyyy-MM-dd");
  const rankInfo = getRankForLevel(profile.level);
  const xpNeeded = xpForLevel(profile.level);
  const xpProgress = Math.min((profile.xp / xpNeeded) * 100, 100);

  if (loading || !dayData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0a1a]">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-2 border-purple-500/30 border-t-purple-500 animate-spin" />
            <Swords className="w-6 h-6 text-purple-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          </div>
          <p className="text-purple-300/60 text-sm font-medium tracking-wider">Loading Quests...</p>
        </div>
      </div>
    );
  }

  const stats = calculateStats(dayData);

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white relative overflow-hidden">
      {/* Background effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-purple-900/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-blue-900/10 rounded-full blur-[100px]" />
      </div>

      {/* XP Gain Toast */}
      {showXpGain && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[100] animate-xp-gain">
          <div className="bg-purple-500/20 backdrop-blur-xl border border-purple-500/30 rounded-2xl px-6 py-3 flex items-center gap-2">
            <Zap className="w-5 h-5 text-yellow-400" />
            <span className="text-yellow-400 font-bold text-lg">+{xpGained} XP</span>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#0a0a1a]/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-lg mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg"
                style={{
                  background: `linear-gradient(135deg, ${rankInfo.color}33, ${rankInfo.color}11)`,
                  border: `1.5px solid ${rankInfo.color}66`,
                  color: rankInfo.color,
                  boxShadow: rankInfo.glow,
                }}
              >
                {rankInfo.rank}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm">Lv.{profile.level}</span>
                  <span className="text-[10px] text-purple-300/60 font-medium tracking-wider uppercase">
                    {rankInfo.rank}-Rank Hunter
                  </span>
                </div>
                <div className="w-24 h-1.5 bg-white/5 rounded-full mt-1 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${xpProgress}%`,
                      background: `linear-gradient(90deg, ${rankInfo.color}, ${rankInfo.color}cc)`,
                    }}
                  />
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-white/30 font-mono">{profile.xp}/{xpNeeded} XP</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-lg mx-auto px-4 pb-24 pt-4 relative">
        {tab === "quests" && (
          <QuestsView
            currentDate={currentDate}
            dayData={dayData}
            stats={stats}
            isToday={isToday}
            profile={profile}
            rankInfo={rankInfo}
            xpProgress={xpProgress}
            onNavigate={navigateDate}
            onGoToday={goToToday}
            onSetCheck={setCheck}
            onSetScore={setScore}
            onSetText={setText}
            onSetDayRating={setDayRating}
          />
        )}
        {tab === "log" && (
          <LogView
            allDays={allDays}
            profile={profile}
            onSelectDate={(date) => {
              setCurrentDate(date);
              setTab("quests");
              setLoading(true);
            }}
            onDeleteDay={async (date) => {
              await deleteDayData(date);
              loadHistory();
            }}
          />
        )}
        {tab === "rank" && (
          <RankView
            allDays={allDays}
            profile={profile}
            rankInfo={rankInfo}
          />
        )}
        {tab === "more" && <MoreView profile={profile} />}
      </main>

      {/* Bottom Tab Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-[#0d0d20]/90 backdrop-blur-xl border-t border-white/5">
        <div className="max-w-lg mx-auto flex items-center justify-around px-2 py-1 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          <TabButton
            icon={<Swords className="w-5 h-5" />}
            label="Quests"
            active={tab === "quests"}
            onClick={() => setTab("quests")}
          />
          <TabButton
            icon={<Clock className="w-5 h-5" />}
            label="Log"
            active={tab === "log"}
            onClick={() => setTab("log")}
            badge={allDays.length > 0 ? undefined : undefined}
          />
          <TabButton
            icon={<Crown className="w-5 h-5" />}
            label="Rank"
            active={tab === "rank"}
            onClick={() => setTab("rank")}
          />
          <TabButton
            icon={<Sparkles className="w-5 h-5" />}
            label="More"
            active={tab === "more"}
            onClick={() => setTab("more")}
          />
        </div>
      </nav>
    </div>
  );
}

/* ============================================================
   TAB BUTTON
   ============================================================ */
function TabButton({
  icon,
  label,
  active,
  onClick,
  badge,
}: {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
  badge?: number;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-0.5 py-2 px-4 rounded-xl transition-all relative ${
        active
          ? "text-purple-400"
          : "text-white/30 hover:text-white/50"
      }`}
    >
      {active && (
        <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-purple-500 rounded-full" />
      )}
      <div className="relative">
        {icon}
        {badge !== undefined && badge > 0 && (
          <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-red-500 rounded-full text-[8px] font-bold flex items-center justify-center">
            {badge > 9 ? "9+" : badge}
          </div>
        )}
      </div>
      <span className="text-[10px] font-medium">{label}</span>
    </button>
  );
}

/* ============================================================
   QUESTS VIEW (TODAY)
   ============================================================ */
function QuestsView({
  currentDate,
  dayData,
  stats,
  isToday,
  profile,
  rankInfo,
  xpProgress,
  onNavigate,
  onGoToday,
  onSetCheck,
  onSetScore,
  onSetText,
  onSetDayRating,
}: {
  currentDate: string;
  dayData: DayData;
  stats: ReturnType<typeof calculateStats>;
  isToday: boolean;
  profile: HunterProfile;
  rankInfo: typeof RANK_THRESHOLDS[0];
  xpProgress: number;
  onNavigate: (dir: number) => void;
  onGoToday: () => void;
  onSetCheck: (id: number, value: CheckValue) => void;
  onSetScore: (id: number, value: ScoreValue) => void;
  onSetText: (id: number, value: string) => void;
  onSetDayRating: (value: ScoreValue) => void;
}) {
  const dateObj = parseISO(currentDate);
  const dayName = format(dateObj, "EEEE");
  const dateDisplay = format(dateObj, "dd MMM yyyy");

  // Determine current phase based on time
  const currentHour = new Date().getHours();
  const defaultPhase =
    currentHour < 12 ? "morning" : currentHour < 18 ? "afternoon" : "night";

  return (
    <div className="space-y-5">
      {/* Date Navigator + Progress Hero */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => onNavigate(-1)}
            className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            <ChevronLeft className="w-4 h-4 text-white/60" />
          </button>
          <div className="text-center">
            <p className="text-white/90 font-bold text-lg">{dateDisplay}</p>
            <p className="text-white/40 text-xs font-medium">{dayName}</p>
          </div>
          <button
            onClick={() => onNavigate(1)}
            className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            <ChevronRight className="w-4 h-4 text-white/60" />
          </button>
        </div>
        {!isToday && (
          <button
            onClick={onGoToday}
            className="w-full text-center text-xs text-purple-400 hover:text-purple-300 font-medium py-1"
          >
            ← Back to Today
          </button>
        )}

        {/* Progress Ring */}
        <div className="flex items-center gap-6 mt-4">
          <div className="relative w-24 h-24 shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke="rgba(255,255,255,0.05)"
                strokeWidth="8"
              />
              <circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke={rankInfo.color}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 42}`}
                strokeDashoffset={`${2 * Math.PI * 42 * (1 - stats.completionRate / 100)}`}
                className="transition-all duration-1000 ease-out"
                style={{ filter: `drop-shadow(0 0 6px ${rankInfo.color}66)` }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-black" style={{ color: rankInfo.color }}>
                {stats.completionRate}%
              </span>
              <span className="text-[9px] text-white/30 font-medium tracking-wider">COMPLETE</span>
            </div>
          </div>

          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-white/40 font-medium">Quest Progress</span>
                  <span className="text-xs font-bold text-emerald-400">{stats.yesCount}/{stats.totalTasks}</span>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700 bg-gradient-to-r from-emerald-500 to-emerald-400"
                    style={{ width: `${stats.completionRate}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="bg-emerald-500/10 rounded-xl px-2 py-1.5 text-center">
                <p className="text-emerald-400 font-bold text-sm">{stats.yesCount}</p>
                <p className="text-[9px] text-emerald-400/60 font-medium">Done</p>
              </div>
              <div className="bg-red-500/10 rounded-xl px-2 py-1.5 text-center">
                <p className="text-red-400 font-bold text-sm">{stats.noCount}</p>
                <p className="text-[9px] text-red-400/60 font-medium">Missed</p>
              </div>
              <div className="bg-white/5 rounded-xl px-2 py-1.5 text-center">
                <p className="text-white/50 font-bold text-sm">{stats.notTodayCount}</p>
                <p className="text-[9px] text-white/30 font-medium">Skip</p>
              </div>
            </div>
          </div>
        </div>

        {/* Penalty Warning */}
        {isToday && stats.completionRate < 50 && (
          <div className="mt-4 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2 flex items-center gap-2">
            <Skull className="w-4 h-4 text-red-400 shrink-0" />
            <p className="text-xs text-red-300/80 font-medium">
              Daily Quest below 50%. Complete your tasks to avoid penalty!
            </p>
          </div>
        )}
      </div>

      {/* Phase Cards */}
      {PHASES.map((phase) => (
        <PhaseSection
          key={phase.id}
          phase={phase}
          dayData={dayData}
          defaultOpen={isToday && phase.id === defaultPhase}
          onSetCheck={onSetCheck}
          onSetScore={onSetScore}
          onSetText={onSetText}
        />
      ))}

      {/* English + Communication */}
      <SectionCard
        title="English + Communication"
        subtitle="Language skills"
        icon={<BookOpen className="w-4 h-4" />}
        color="sky"
        defaultOpen={false}
      >
        <div className="divide-y divide-white/5">
          {ENGLISH_COMMUNICATION.map((item) => (
            <TaskRow
              key={item.id}
              id={item.id}
              label={item.label}
              type={item.type}
              checkValue={dayData.checks[item.id] ?? null}
              scoreValue={dayData.scores[item.id] ?? null}
              textValue={dayData.texts[item.id] ?? ""}
              maxScore={item.maxScore ?? 10}
              placeholder={item.placeholder}
              onSetCheck={onSetCheck}
              onSetScore={onSetScore}
              onSetText={onSetText}
            />
          ))}
        </div>
      </SectionCard>

      {/* Daily Targets */}
      <SectionCard
        title="Daily Targets"
        subtitle="Key habits to hit every day"
        icon={<Target className="w-4 h-4" />}
        color="rose"
        defaultOpen={false}
      >
        <div className="divide-y divide-white/5">
          {DAILY_TARGETS.map((item) => (
            <TaskRow
              key={item.id}
              id={item.id}
              label={item.label}
              type={item.type}
              checkValue={dayData.checks[item.id] ?? null}
              scoreValue={dayData.scores[item.id] ?? null}
              textValue={dayData.texts[item.id] ?? ""}
              maxScore={item.maxScore ?? 10}
              placeholder={item.placeholder}
              onSetCheck={onSetCheck}
              onSetScore={onSetScore}
              onSetText={onSetText}
            />
          ))}
        </div>
      </SectionCard>

      {/* Day Rating */}
      <div className="glass-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <Star className="w-4 h-4 text-yellow-400" />
          <h3 className="font-bold text-sm text-white/90">Rate Your Day</h3>
        </div>
        <div className="flex items-center justify-between gap-1">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
            <button
              key={n}
              onClick={() => onSetDayRating(n as ScoreValue)}
              className={`flex-1 h-10 rounded-xl text-xs font-bold transition-all ${
                dayData.dayRating === n
                  ? "bg-yellow-500 text-black scale-105 shadow-lg shadow-yellow-500/25"
                  : n <= (dayData.dayRating ?? 0)
                  ? "bg-yellow-500/20 text-yellow-400"
                  : "bg-white/5 text-white/30 hover:bg-white/10"
              }`}
            >
              {n}
            </button>
          ))}
        </div>
        {dayData.dayRating && (
          <div className="mt-3 text-center">
            <span className="text-xs text-white/30">
              {dayData.dayRating <= 3
                ? "Rough day. Tomorrow is a new quest."
                : dayData.dayRating <= 5
                ? "Average day. Keep pushing."
                : dayData.dayRating <= 7
                ? "Good day! Stay consistent."
                : dayData.dayRating <= 9
                ? "Great day! You're on fire!"
                : "Perfect day! S-Rank performance!"}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   PHASE SECTION (COLLAPSIBLE)
   ============================================================ */
function PhaseSection({
  phase,
  dayData,
  defaultOpen,
  onSetCheck,
  onSetScore,
  onSetText,
}: {
  phase: (typeof PHASES)[0];
  dayData: DayData;
  defaultOpen: boolean;
  onSetCheck: (id: number, value: CheckValue) => void;
  onSetScore: (id: number, value: ScoreValue) => void;
  onSetText: (id: number, value: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  const phaseColorMap: Record<string, { bg: string; border: string; text: string; icon: React.ReactNode }> = {
    morning: {
      bg: "bg-amber-500/10",
      border: "border-amber-500/20",
      text: "text-amber-400",
      icon: <Sun className="w-4 h-4" />,
    },
    afternoon: {
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/20",
      text: "text-emerald-400",
      icon: <TrendingUp className="w-4 h-4" />,
    },
    night: {
      bg: "bg-violet-500/10",
      border: "border-violet-500/20",
      text: "text-violet-400",
      icon: <Moon className="w-4 h-4" />,
    },
  };

  const colors = phaseColorMap[phase.id] || phaseColorMap.morning;

  // Calculate phase stats
  const allCheckIds = phase.blocks.flatMap((b) =>
    b.items.filter((i) => i.type === "check").map((i) => i.id)
  );
  const yesInPhase = allCheckIds.filter((id) => dayData.checks[id] === "yes").length;
  const phaseRate = allCheckIds.length > 0 ? Math.round((yesInPhase / allCheckIds.length) * 100) : 0;

  return (
    <div className={`glass-card overflow-hidden`}>
      {/* Phase Header */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 hover:bg-white/[0.02] transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-xl ${colors.bg} ${colors.border} border flex items-center justify-center ${colors.text}`}>
            {colors.icon}
          </div>
          <div className="text-left">
            <h3 className="font-bold text-sm text-white/90">{phase.title}</h3>
            <p className="text-[10px] text-white/30 font-medium">
              {yesInPhase}/{allCheckIds.length} completed
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-12 h-1.5 bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${phaseRate}%`,
                background: phaseRate >= 80 ? "#22c55e" : phaseRate >= 50 ? "#f59e0b" : "#ef4444",
              }}
            />
          </div>
          <span className="text-xs font-bold text-white/40 w-8 text-right">{phaseRate}%</span>
          {isOpen ? (
            <ChevronUp className="w-4 h-4 text-white/30" />
          ) : (
            <ChevronDown className="w-4 h-4 text-white/30" />
          )}
        </div>
      </button>

      {/* Phase Content */}
      {isOpen && (
        <div className="border-t border-white/5">
          {phase.blocks.map((block, i) => (
            <div key={block.time}>
              {i > 0 && <div className="mx-4 border-t border-white/5" />}
              <div className="px-4 py-2">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-3 h-3 text-white/20" />
                  <span className="text-[10px] font-semibold text-white/25 tracking-wider uppercase">
                    {block.time} — {block.label}
                  </span>
                </div>
                <div className="divide-y divide-white/[0.03]">
                  {block.items.map((item) => (
                    <TaskRow
                      key={item.id}
                      id={item.id}
                      label={item.label}
                      type={item.type}
                      checkValue={dayData.checks[item.id] ?? null}
                      scoreValue={dayData.scores[item.id] ?? null}
                      textValue={dayData.texts[item.id] ?? ""}
                      maxScore={item.maxScore ?? 10}
                      placeholder={item.placeholder}
                      onSetCheck={onSetCheck}
                      onSetScore={onSetScore}
                      onSetText={onSetText}
                    />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================================================
   SECTION CARD (GENERIC COLLAPSIBLE)
   ============================================================ */
function SectionCard({
  title,
  subtitle,
  icon,
  color,
  defaultOpen = false,
  children,
}: {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  color: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  const colorMap: Record<string, { bg: string; border: string; text: string }> = {
    sky: { bg: "bg-sky-500/10", border: "border-sky-500/20", text: "text-sky-400" },
    rose: { bg: "bg-rose-500/10", border: "border-rose-500/20", text: "text-rose-400" },
  };
  const c = colorMap[color] || colorMap.sky;

  return (
    <div className="glass-card overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 hover:bg-white/[0.02] transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-xl ${c.bg} ${c.border} border flex items-center justify-center ${c.text}`}>
            {icon}
          </div>
          <div className="text-left">
            <h3 className="font-bold text-sm text-white/90">{title}</h3>
            <p className="text-[10px] text-white/30 font-medium">{subtitle}</p>
          </div>
        </div>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-white/30" />
        ) : (
          <ChevronDown className="w-4 h-4 text-white/30" />
        )}
      </button>
      {isOpen && <div className="border-t border-white/5 px-4 py-1">{children}</div>}
    </div>
  );
}

/* ============================================================
   TASK ROW - Clean, easy to understand
   ============================================================ */
function TaskRow({
  id,
  label,
  type,
  checkValue,
  scoreValue,
  textValue,
  maxScore,
  placeholder,
  onSetCheck,
  onSetScore,
  onSetText,
}: {
  id: number;
  label: string;
  type: "check" | "score" | "text";
  checkValue: CheckValue;
  scoreValue: ScoreValue;
  textValue: string;
  maxScore: number;
  placeholder?: string;
  onSetCheck: (id: number, value: CheckValue) => void;
  onSetScore: (id: number, value: ScoreValue) => void;
  onSetText: (id: number, value: string) => void;
}) {
  const [showOptions, setShowOptions] = useState(false);

  if (type === "text") {
    return (
      <div className="py-2.5">
        <div className="flex items-center gap-2 mb-1.5">
          <div className="w-5 h-5 rounded-md bg-white/5 flex items-center justify-center">
            <MessageCircle className="w-2.5 h-2.5 text-white/30" />
          </div>
          <span className="text-xs font-medium text-white/60">{label}</span>
        </div>
        <input
          value={textValue}
          onChange={(e) => onSetText(id, e.target.value)}
          placeholder={placeholder}
          className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white/80 placeholder:text-white/20 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/20 transition-all"
        />
      </div>
    );
  }

  if (type === "score") {
    return (
      <div className="py-2.5">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md bg-white/5 flex items-center justify-center">
              <Award className="w-2.5 h-2.5 text-white/30" />
            </div>
            <span className="text-xs font-medium text-white/60">{label}</span>
          </div>
          {scoreValue !== null && (
            <span className="text-xs font-bold text-purple-400">{scoreValue}/{maxScore}</span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {Array.from({ length: maxScore }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              onClick={() => onSetScore(id, scoreValue === n ? null : n)}
              className={`flex-1 h-8 rounded-lg text-[10px] font-bold transition-all ${
                n <= (scoreValue ?? 0)
                  ? "bg-purple-500 text-white shadow-sm shadow-purple-500/25"
                  : "bg-white/5 text-white/25 hover:bg-white/10"
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Check type - the main task row
  return (
    <div className="py-2">
      <div className="flex items-center gap-3">
        {/* Main check button - tap to complete */}
        <button
          onClick={() => {
            if (checkValue === "yes") {
              onSetCheck(id, null);
            } else {
              onSetCheck(id, "yes");
            }
          }}
          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-all ${
            checkValue === "yes"
              ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/25 scale-105"
              : "bg-white/5 border border-white/10 text-transparent hover:border-emerald-500/30"
          }`}
        >
          <Check className="w-3.5 h-3.5" />
        </button>

        {/* Label */}
        <span
          className={`flex-1 text-sm transition-all ${
            checkValue === "yes"
              ? "text-white/30 line-through"
              : checkValue === "no"
              ? "text-red-400/50 line-through"
              : "text-white/80"
          }`}
        >
          {label}
        </span>

        {/* Status indicator */}
        {checkValue === "no" && (
          <span className="text-[9px] font-bold text-red-400 bg-red-500/10 px-2 py-0.5 rounded-md">
            NO
          </span>
        )}
        {checkValue === "not_today" && (
          <span className="text-[9px] font-bold text-white/30 bg-white/5 px-2 py-0.5 rounded-md">
            SKIP
          </span>
        )}

        {/* More options */}
        {checkValue !== "yes" && (
          <button
            onClick={() => setShowOptions(!showOptions)}
            className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center text-white/20 hover:text-white/40 hover:bg-white/10 transition-colors"
          >
            <Minus className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* Expanded options for no/skip */}
      {showOptions && checkValue !== "yes" && (
        <div className="flex items-center gap-2 mt-1.5 ml-10">
          <button
            onClick={() => {
              onSetCheck(id, "no");
              setShowOptions(false);
            }}
            className="flex items-center gap-1 text-[10px] font-bold text-red-400 bg-red-500/10 hover:bg-red-500/20 px-2.5 py-1 rounded-lg transition-colors"
          >
            <X className="w-2.5 h-2.5" /> Not Done
          </button>
          <button
            onClick={() => {
              onSetCheck(id, "not_today");
              setShowOptions(false);
            }}
            className="flex items-center gap-1 text-[10px] font-bold text-white/40 bg-white/5 hover:bg-white/10 px-2.5 py-1 rounded-lg transition-colors"
          >
            <Minus className="w-2.5 h-2.5" /> Not Today
          </button>
        </div>
      )}
    </div>
  );
}

/* ============================================================
   LOG VIEW (HISTORY)
   ============================================================ */
function LogView({
  allDays,
  profile,
  onSelectDate,
  onDeleteDay,
}: {
  allDays: DayData[];
  profile: HunterProfile;
  onSelectDate: (date: string) => void;
  onDeleteDay: (date: string) => void;
}) {
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="glass-card p-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-white/90">Quest Log</h2>
            <p className="text-xs text-white/30">
              {allDays.length} day{allDays.length !== 1 ? "s" : ""} recorded
            </p>
          </div>
        </div>
      </div>

      {allDays.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Clock className="w-12 h-12 text-white/10 mx-auto mb-4" />
          <p className="text-white/40 font-medium">No records yet</p>
          <p className="text-xs text-white/20 mt-1">Complete today's quests to start your log!</p>
        </div>
      ) : (
        allDays.map((day) => {
          const s = calculateStats(day);
          const dateObj = parseISO(day.date);
          const isCurrentDay = day.date === format(new Date(), "yyyy-MM-dd");

          return (
            <div key={day.date} className="glass-card p-4">
              <div className="flex items-center gap-3">
                <div
                  className="w-12 h-12 rounded-xl flex flex-col items-center justify-center shrink-0"
                  style={{
                    background:
                      s.completionRate >= 80
                        ? "linear-gradient(135deg, rgba(34,197,94,0.15), rgba(34,197,94,0.05))"
                        : s.completionRate >= 50
                        ? "linear-gradient(135deg, rgba(245,158,11,0.15), rgba(245,158,11,0.05))"
                        : "linear-gradient(135deg, rgba(239,68,68,0.15), rgba(239,68,68,0.05))",
                    border:
                      s.completionRate >= 80
                        ? "1px solid rgba(34,197,94,0.2)"
                        : s.completionRate >= 50
                        ? "1px solid rgba(245,158,11,0.2)"
                        : "1px solid rgba(239,68,68,0.2)",
                  }}
                >
                  <span className="text-lg font-black text-white/90">{format(dateObj, "dd")}</span>
                  <span className="text-[8px] text-white/40 font-bold uppercase">{format(dateObj, "MMM")}</span>
                </div>

                <div className="flex-1 min-w-0 cursor-pointer" onClick={() => onSelectDate(day.date)}>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white/80">{format(dateObj, "EEEE")}</span>
                    {isCurrentDay && (
                      <span className="text-[9px] font-bold text-purple-400 bg-purple-500/10 px-1.5 py-0.5 rounded">
                        TODAY
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-1.5">
                    <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${s.completionRate}%`,
                          background:
                            s.completionRate >= 80
                              ? "#22c55e"
                              : s.completionRate >= 50
                              ? "#f59e0b"
                              : "#ef4444",
                        }}
                      />
                    </div>
                    <span className="text-[10px] font-bold text-white/40 w-7 text-right">
                      {s.completionRate}%
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-[10px] text-emerald-400/70">{s.yesCount} done</span>
                    <span className="text-[10px] text-red-400/70">{s.noCount} missed</span>
                    {day.dayRating && (
                      <span className="text-[10px] text-yellow-400/70 flex items-center gap-0.5">
                        <Star className="w-2.5 h-2.5" /> {day.dayRating}/10
                      </span>
                    )}
                  </div>
                </div>

                {/* Delete */}
                {deleteConfirm === day.date ? (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        onDeleteDay(day.date);
                        setDeleteConfirm(null);
                      }}
                      className="text-[9px] font-bold text-red-400 bg-red-500/10 px-2 py-1 rounded-lg"
                    >
                      Yes
                    </button>
                    <button
                      onClick={() => setDeleteConfirm(null)}
                      className="text-[9px] font-bold text-white/40 bg-white/5 px-2 py-1 rounded-lg"
                    >
                      No
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setDeleteConfirm(day.date)}
                    className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-white/15 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

/* ============================================================
   RANK VIEW (GAMIFICATION STATS)
   ============================================================ */
function RankView({
  allDays,
  profile,
  rankInfo,
}: {
  allDays: DayData[];
  profile: HunterProfile;
  rankInfo: typeof RANK_THRESHOLDS[0];
}) {
  const totalDays = allDays.length;
  const weekDays = allDays.slice(0, 7);
  const avgCompletion =
    weekDays.length > 0
      ? Math.round(
          weekDays.reduce((acc, d) => acc + calculateStats(d).completionRate, 0) / weekDays.length
        )
      : 0;

  const bestDay = allDays.reduce(
    (best, day) => {
      const s = calculateStats(day);
      return s.completionRate > (best?.rate ?? 0) ? { day, rate: s.completionRate } : best;
    },
    { day: null as DayData | null, rate: 0 }
  );

  const avgMood =
    allDays.length > 0
      ? (
          allDays
            .filter((d) => d.scores[2] != null)
            .reduce((acc, d) => acc + (d.scores[2] ?? 0), 0) /
          allDays.filter((d) => d.scores[2] != null).length
        ).toFixed(1)
      : "—";

  const workoutDays = allDays.filter((d) => d.checks[51] === "yes").length;
  const waterGoal = allDays.filter((d) => d.checks[76] === "yes").length;
  const noSugar = allDays.filter((d) => d.checks[77] === "yes").length;
  const writingDays = allDays.filter((d) => d.checks[48] === "yes").length;

  // Calculate streak
  const calculateStreak = () => {
    if (allDays.length === 0) return 0;
    const sorted = [...allDays].sort((a, b) => b.date.localeCompare(a.date));
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < sorted.length; i++) {
      const expectedDate = format(new Date(today.getTime() - i * 86400000), "yyyy-MM-dd");
      if (sorted[i].date === expectedDate && calculateStats(sorted[i]).completionRate >= 50) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  };

  const currentStreak = calculateStreak();

  return (
    <div className="space-y-4">
      {/* Rank Card */}
      <div className="glass-card p-6 text-center relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            background: `radial-gradient(circle at center, ${rankInfo.color}33, transparent 70%)`,
          }}
        />
        <div className="relative">
          <div
            className="w-20 h-20 rounded-2xl mx-auto flex items-center justify-center font-black text-3xl mb-3"
            style={{
              background: `linear-gradient(135deg, ${rankInfo.color}33, ${rankInfo.color}11)`,
              border: `2px solid ${rankInfo.color}66`,
              color: rankInfo.color,
              boxShadow: rankInfo.glow,
            }}
          >
            {rankInfo.rank}
          </div>
          <h2 className="text-xl font-black text-white/90 mb-1">
            {rankInfo.rank}-Rank Hunter
          </h2>
          <p className="text-xs text-white/30 font-medium">Level {profile.level}</p>

          {/* XP Bar */}
          <div className="mt-4 max-w-xs mx-auto">
            <div className="flex items-center justify-between text-[10px] text-white/30 mb-1">
              <span>XP Progress</span>
              <span>{profile.xp}/{xpForLevel(profile.level)}</span>
            </div>
            <div className="h-3 bg-white/5 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${(profile.xp / xpForLevel(profile.level)) * 100}%`,
                  background: `linear-gradient(90deg, ${rankInfo.color}, ${rankInfo.color}cc)`,
                }}
              />
            </div>
          </div>

          {/* Next Rank */}
          {rankInfo.rank !== "S" && (
            <p className="text-[10px] text-white/20 mt-2">
              Next rank at Level {RANK_THRESHOLDS.find(r => r.rank === String.fromCharCode(rankInfo.rank.charCodeAt(0) + 1))?.minLevel || "??"}
            </p>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="glass-card p-4 text-center">
          <Flame className="w-5 h-5 text-orange-400 mx-auto mb-1" />
          <p className="text-xl font-black text-white/90">{currentStreak}</p>
          <p className="text-[10px] text-white/30 font-medium">Day Streak</p>
        </div>
        <div className="glass-card p-4 text-center">
          <Trophy className="w-5 h-5 text-yellow-400 mx-auto mb-1" />
          <p className="text-xl font-black text-white/90">{bestDay.day ? calculateStats(bestDay.day).completionRate + "%" : "—"}</p>
          <p className="text-[10px] text-white/30 font-medium">Best Day</p>
        </div>
        <div className="glass-card p-4 text-center">
          <TrendingUp className="w-5 h-5 text-emerald-400 mx-auto mb-1" />
          <p className="text-xl font-black text-white/90">{avgCompletion}%</p>
          <p className="text-[10px] text-white/30 font-medium">7-Day Avg</p>
        </div>
        <div className="glass-card p-4 text-center">
          <Star className="w-5 h-5 text-purple-400 mx-auto mb-1" />
          <p className="text-xl font-black text-white/90">{avgMood}</p>
          <p className="text-[10px] text-white/30 font-medium">Avg Mood</p>
        </div>
      </div>

      {/* Rank Roadmap */}
      <div className="glass-card p-5">
        <h3 className="font-bold text-sm text-white/80 mb-4 flex items-center gap-2">
          <Shield className="w-4 h-4 text-purple-400" />
          Rank Roadmap
        </h3>
        <div className="space-y-3">
          {RANK_THRESHOLDS.map((r) => {
            const isCurrentRank = r.rank === rankInfo.rank;
            const isUnlocked = profile.level >= r.minLevel;
            return (
              <div key={r.rank} className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm shrink-0 ${
                    isCurrentRank
                      ? "ring-2 ring-offset-2 ring-offset-[#0a0a1a]"
                      : ""
                  }`}
                  style={{
                    background: isUnlocked
                      ? `linear-gradient(135deg, ${r.color}33, ${r.color}11)`
                      : "rgba(255,255,255,0.03)",
                    border: `1.5px solid ${isUnlocked ? r.color + "66" : "rgba(255,255,255,0.05)"}`,
                    color: isUnlocked ? r.color : "rgba(255,255,255,0.15)",
                    boxShadow: isCurrentRank ? r.glow : "none",
                    ...(isCurrentRank ? { ringColor: r.color } : {}),
                  }}
                >
                  {r.rank}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold ${isUnlocked ? "text-white/70" : "text-white/20"}`}>
                      {r.rank}-Rank
                    </span>
                    <span className="text-[10px] text-white/25">Lv.{r.minLevel}</span>
                  </div>
                  <div className="h-1 bg-white/5 rounded-full mt-1 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: isUnlocked ? "100%" : `${Math.min(((profile.level - r.minLevel + 1) / (r.minLevel || 1)) * 100, 90)}%`,
                        background: isUnlocked ? r.color : "rgba(255,255,255,0.1)",
                      }}
                    />
                  </div>
                </div>
                {isCurrentRank && (
                  <span className="text-[9px] font-bold text-white/40 bg-white/5 px-2 py-0.5 rounded-md">
                    CURRENT
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Habit Streaks */}
      <div className="glass-card p-5">
        <h3 className="font-bold text-sm text-white/80 mb-4 flex items-center gap-2">
          <Zap className="w-4 h-4 text-yellow-400" />
          Habit Power
        </h3>
        <div className="space-y-3">
          <HabitProgressBar label="Workout" count={workoutDays} total={totalDays} color="#8b5cf6" />
          <HabitProgressBar label="Water 3L" count={waterGoal} total={totalDays} color="#3b82f6" />
          <HabitProgressBar label="No Sugar" count={noSugar} total={totalDays} color="#ef4444" />
          <HabitProgressBar label="Writing" count={writingDays} total={totalDays} color="#f59e0b" />
        </div>
      </div>

      {/* 7-Day Chart */}
      {allDays.length > 0 && (
        <div className="glass-card p-5">
          <h3 className="font-bold text-sm text-white/80 mb-4">Last 7 Days</h3>
          <div className="flex items-end gap-2 h-28">
            {allDays.slice(0, 7).reverse().map((day) => {
              const s = calculateStats(day);
              const dateObj = parseISO(day.date);
              return (
                <div key={day.date} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-[9px] font-bold text-white/30">{s.completionRate}%</span>
                  <div className="w-full relative rounded-t-lg overflow-hidden" style={{ height: "80px" }}>
                    <div className="absolute inset-0 bg-white/5 rounded-t-lg" />
                    <div
                      className="absolute bottom-0 left-0 right-0 rounded-t-lg transition-all"
                      style={{
                        height: `${Math.max(s.completionRate, 3)}%`,
                        background:
                          s.completionRate >= 80
                            ? "linear-gradient(to top, #22c55e, #22c55e99)"
                            : s.completionRate >= 50
                            ? "linear-gradient(to top, #f59e0b, #f59e0b99)"
                            : "linear-gradient(to top, #ef4444, #ef444499)",
                      }}
                    />
                  </div>
                  <span className="text-[9px] text-white/20 font-medium">{format(dateObj, "dd")}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function HabitProgressBar({
  label,
  count,
  total,
  color,
}: {
  label: string;
  count: number;
  total: number;
  color: string;
}) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs font-medium text-white/50">{label}</span>
        <span className="text-[10px] text-white/25">
          {count}/{total} ({pct}%)
        </span>
      </div>
      <div className="h-2 bg-white/5 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  );
}

/* ============================================================
   MORE VIEW
   ============================================================ */
function MoreView({ profile }: { profile: HunterProfile }) {
  return (
    <div className="space-y-4">
      <div className="glass-card p-5">
        <h2 className="font-bold text-white/90 mb-1">Settings</h2>
        <p className="text-xs text-white/30">More features coming soon</p>
      </div>

      <div className="glass-card p-5">
        <h3 className="font-bold text-sm text-white/70 mb-4 flex items-center gap-2">
          <Zap className="w-4 h-4 text-purple-400" />
          XP System
        </h3>
        <div className="space-y-3 text-xs text-white/40">
          <div className="flex items-center justify-between">
            <span>Complete a task</span>
            <span className="text-emerald-400 font-bold">+5 XP</span>
          </div>
          <div className="flex items-center justify-between">
            <span>50%+ daily completion</span>
            <span className="text-emerald-400 font-bold">+20 XP</span>
          </div>
          <div className="flex items-center justify-between">
            <span>75%+ daily completion</span>
            <span className="text-emerald-400 font-bold">+50 XP</span>
          </div>
          <div className="flex items-center justify-between">
            <span>90%+ daily completion</span>
            <span className="text-emerald-400 font-bold">+100 XP</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Day rating 8+</span>
            <span className="text-emerald-400 font-bold">+30 XP</span>
          </div>
        </div>
      </div>

      <div className="glass-card p-5">
        <h3 className="font-bold text-sm text-white/70 mb-4 flex items-center gap-2">
          <Shield className="w-4 h-4 text-purple-400" />
          Rank System
        </h3>
        <div className="space-y-2">
          {RANK_THRESHOLDS.map((r) => (
            <div key={r.rank} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div
                  className="w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-black"
                  style={{
                    background: `${r.color}22`,
                    border: `1px solid ${r.color}44`,
                    color: r.color,
                  }}
                >
                  {r.rank}
                </div>
                <span className="text-xs text-white/40">{r.rank}-Rank Hunter</span>
              </div>
              <span className="text-[10px] text-white/25">Level {r.minLevel}+</span>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-card p-5">
        <h3 className="font-bold text-sm text-white/70 mb-3 flex items-center gap-2">
          <Skull className="w-4 h-4 text-red-400" />
          Penalty System
        </h3>
        <p className="text-xs text-white/30 leading-relaxed">
          If your daily quest completion falls below 50%, you receive a penalty.
          Each penalty resets your streak counter. Stay above 50% to maintain
          your streak and keep climbing ranks!
        </p>
      </div>

      <div className="glass-card p-5 text-center">
        <p className="text-[10px] text-white/15 font-mono">
          Daily Tracker v2.0 — Solo Leveling Edition
        </p>
        <p className="text-[10px] text-white/10 font-mono mt-1">
          Data stored locally on your device
        </p>
      </div>
    </div>
  );
}
