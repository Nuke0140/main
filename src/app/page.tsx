"use client";

import React, { useState, useEffect, useCallback } from "react";
import { format, parseISO } from "date-fns";
import {
  Flame,
  Sun,
  Moon,
  Clock,
  Check,
  X,
  Minus,
  ChevronLeft,
  ChevronRight,
  History,
  BarChart3,
  Trophy,
  Save,
  CalendarDays,
  TrendingUp,
  Droplets,
  Dumbbell,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  PHASES,
  DAILY_TARGETS,
  type CheckValue,
  type ScoreValue,
  type DayData,
  calculateStats,
} from "@/lib/tracker-data";
import {
  getOrCreateDayData,
  saveDayData,
  getAllDays,
  deleteDayData,
} from "@/lib/db";
import { useToast } from "@/hooks/use-toast";

type View = "tracker" | "history" | "stats";

export default function DailyTrackerApp() {
  const [currentDate, setCurrentDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [dayData, setDayData] = useState<DayData | null>(null);
  const [view, setView] = useState<View>("tracker");
  const [allDays, setAllDays] = useState<DayData[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const loadData = useCallback(async (date: string) => {
    try {
      const data = await getOrCreateDayData(date);
      setDayData(data);
    } catch {
      toast({ title: "Error loading data", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const loadHistory = useCallback(async () => {
    try {
      const days = await getAllDays();
      setAllDays(days.sort((a, b) => b.date.localeCompare(a.date)));
    } catch {
      // silent
    }
  }, []);

  useEffect(() => {
    loadData(currentDate);
  }, [currentDate, loadData]);

  useEffect(() => {
    if (view === "history" || view === "stats") {
      loadHistory();
    }
  }, [view, loadHistory]);

  const updateData = useCallback(
    (updates: Partial<DayData>) => {
      if (!dayData) return;
      const newData = { ...dayData, ...updates };
      setDayData(newData);
    },
    [dayData]
  );

  const saveData = useCallback(async () => {
    if (!dayData) return;
    try {
      await saveDayData(dayData);
      toast({ title: "Saved!", description: `${dayData.date} data saved offline` });
    } catch {
      toast({ title: "Save failed", variant: "destructive" });
    }
  }, [dayData, toast]);

  // Auto-save on changes with debounce
  useEffect(() => {
    if (!dayData) return;
    const timer = setTimeout(() => {
      saveDayData(dayData);
    }, 1500);
    return () => clearTimeout(timer);
  }, [dayData]);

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
    const newDate = format(d, "yyyy-MM-dd");
    setCurrentDate(newDate);
    setLoading(true);
  };

  const goToToday = () => {
    setCurrentDate(format(new Date(), "yyyy-MM-dd"));
    setLoading(true);
  };

  const isToday = currentDate === format(new Date(), "yyyy-MM-dd");

  if (loading || !dayData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-orange-50 to-white">
        <div className="animate-pulse flex flex-col items-center gap-3">
          <Flame className="w-10 h-10 text-orange-500" />
          <p className="text-muted-foreground text-sm">Loading tracker...</p>
        </div>
      </div>
    );
  }

  const stats = calculateStats(dayData);

  // Stats view data
  const weekDays = allDays.slice(0, 7);
  const avgCompletion =
    weekDays.length > 0
      ? Math.round(
          weekDays.reduce((acc, d) => acc + calculateStats(d).completionRate, 0) /
            weekDays.length
        )
      : 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 via-white to-violet-50">
      {/* Sticky Header */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b shadow-sm">
        <div className="max-w-lg mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flame className="w-6 h-6 text-orange-500" />
              <h1 className="text-lg font-bold tracking-tight">Daily Tracker</h1>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant={view === "tracker" ? "default" : "ghost"}
                size="sm"
                onClick={() => setView("tracker")}
                className="text-xs"
              >
                <Sun className="w-4 h-4 mr-1" />
                Today
              </Button>
              <Button
                variant={view === "history" ? "default" : "ghost"}
                size="sm"
                onClick={() => setView("history")}
                className="text-xs"
              >
                <History className="w-4 h-4 mr-1" />
                History
              </Button>
              <Button
                variant={view === "stats" ? "default" : "ghost"}
                size="sm"
                onClick={() => setView("stats")}
                className="text-xs"
              >
                <BarChart3 className="w-4 h-4 mr-1" />
                Stats
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 pb-24 pt-4">
        {view === "tracker" && (
          <TrackerView
            currentDate={currentDate}
            dayData={dayData}
            stats={stats}
            isToday={isToday}
            onNavigate={navigateDate}
            onGoToday={goToToday}
            onSetCheck={setCheck}
            onSetScore={setScore}
            onSetText={setText}
            onSetDayRating={setDayRating}
            onSave={saveData}
          />
        )}
        {view === "history" && (
          <HistoryView
            allDays={allDays}
            onSelectDate={(date) => {
              setCurrentDate(date);
              setView("tracker");
              setLoading(true);
            }}
            onDeleteDay={async (date) => {
              await deleteDayData(date);
              loadHistory();
              toast({ title: "Deleted", description: `${date} record removed` });
            }}
          />
        )}
        {view === "stats" && (
          <StatsView
            allDays={allDays}
            avgCompletion={avgCompletion}
          />
        )}
      </main>

      {/* Floating Save Button (only on tracker view) */}
      {view === "tracker" && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40">
          <Button
            onClick={saveData}
            size="lg"
            className="rounded-full shadow-lg bg-orange-500 hover:bg-orange-600 text-white px-8"
          >
            <Save className="w-4 h-4 mr-2" />
            Save
          </Button>
        </div>
      )}
    </div>
  );
}

/* ============================================================
   TRACKER VIEW
   ============================================================ */
function TrackerView({
  currentDate,
  dayData,
  stats,
  isToday,
  onNavigate,
  onGoToday,
  onSetCheck,
  onSetScore,
  onSetText,
  onSetDayRating,
  onSave,
}: {
  currentDate: string;
  dayData: DayData;
  stats: ReturnType<typeof calculateStats>;
  isToday: boolean;
  onNavigate: (dir: number) => void;
  onGoToday: () => void;
  onSetCheck: (id: number, value: CheckValue) => void;
  onSetScore: (id: number, value: ScoreValue) => void;
  onSetText: (id: number, value: string) => void;
  onSetDayRating: (value: ScoreValue) => void;
  onSave: () => void;
}) {
  const dateObj = parseISO(currentDate);
  const dayName = format(dateObj, "EEEE");
  const dateDisplay = format(dateObj, "dd MMM yyyy");

  return (
    <div className="space-y-4">
      {/* Date Navigator */}
      <Card className="border-0 shadow-md">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" size="icon" onClick={() => onNavigate(-1)}>
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <div className="text-center">
              <p className="text-xl font-bold">{dateDisplay}</p>
              <p className="text-sm text-muted-foreground">{dayName}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={() => onNavigate(1)}>
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>
          {!isToday && (
            <div className="mt-2 text-center">
              <Button variant="outline" size="sm" onClick={onGoToday} className="text-xs">
                <CalendarDays className="w-3 h-3 mr-1" />
                Go to Today
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-2">
        <Card className="border-0 shadow-sm bg-emerald-50">
          <CardContent className="p-3 text-center">
            <p className="text-2xl font-bold text-emerald-600">{stats.yesCount}</p>
            <p className="text-xs text-emerald-700">Done</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-red-50">
          <CardContent className="p-3 text-center">
            <p className="text-2xl font-bold text-red-500">{stats.noCount}</p>
            <p className="text-xs text-red-600">Missed</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-orange-50">
          <CardContent className="p-3 text-center">
            <p className="text-2xl font-bold text-orange-500">{stats.completionRate}%</p>
            <p className="text-xs text-orange-600">Rate</p>
          </CardContent>
        </Card>
      </div>

      <Progress value={stats.completionRate} className="h-2" />

      {/* Phases */}
      {PHASES.map((phase) => (
        <PhaseCard
          key={phase.id}
          phase={phase}
          dayData={dayData}
          onSetCheck={onSetCheck}
          onSetScore={onSetScore}
          onSetText={onSetText}
        />
      ))}

      {/* Daily Targets */}
      <Card className="border-0 shadow-md overflow-hidden">
        <div className="bg-red-500 px-4 py-2.5">
          <h2 className="text-white font-bold text-sm tracking-wide flex items-center gap-2">
            <Trophy className="w-4 h-4" />
            DAILY TARGETS
          </h2>
        </div>
        <CardContent className="p-3 space-y-1">
          {DAILY_TARGETS.map((item) => (
            <CheckRow
              key={item.id}
              id={item.id}
              label={item.label}
              value={dayData.checks[item.id] ?? null}
              onChange={(v) => onSetCheck(item.id, v)}
            />
          ))}
        </CardContent>
      </Card>

      {/* Final Score */}
      <Card className="border-0 shadow-md bg-gradient-to-br from-slate-900 to-slate-800 text-white">
        <CardContent className="p-5">
          <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-yellow-400" />
            Final Score
          </h2>
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="text-center">
              <p className="text-3xl font-bold text-emerald-400">{stats.yesCount}</p>
              <p className="text-xs text-slate-400 mt-1">Yes</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-red-400">{stats.noCount}</p>
              <p className="text-xs text-slate-400 mt-1">No</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-slate-400">{stats.notTodayCount}</p>
              <p className="text-xs text-slate-400 mt-1">Not Today</p>
            </div>
          </div>
          <Separator className="bg-slate-700 mb-4" />
          <div className="flex items-center justify-between">
            <span className="text-slate-300 text-sm">Day Rating</span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                <button
                  key={n}
                  onClick={() => onSetDayRating(n as ScoreValue)}
                  className={`w-7 h-7 rounded-full text-xs font-bold transition-all ${
                    dayData.dayRating === n
                      ? "bg-yellow-400 text-slate-900 scale-110"
                      : "bg-slate-700 text-slate-400 hover:bg-slate-600"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/* ============================================================
   PHASE CARD
   ============================================================ */
function PhaseCard({
  phase,
  dayData,
  onSetCheck,
  onSetScore,
  onSetText,
}: {
  phase: (typeof PHASES)[0];
  dayData: DayData;
  onSetCheck: (id: number, value: CheckValue) => void;
  onSetScore: (id: number, value: ScoreValue) => void;
  onSetText: (id: number, value: string) => void;
}) {
  const phaseIcon =
    phase.id === "morning" ? Sun : phase.id === "afternoon" ? TrendingUp : Moon;
  const PhaseIcon = phaseIcon;
  const headerBg =
    phase.id === "morning"
      ? "bg-amber-500"
      : phase.id === "afternoon"
      ? "bg-emerald-500"
      : "bg-violet-500";

  // Calculate phase completion
  const allCheckIds = phase.blocks.flatMap((b) =>
    b.items.filter((i) => i.type === "check").map((i) => i.id)
  );
  const yesInPhase = allCheckIds.filter((id) => dayData.checks[id] === "yes").length;
  const phaseRate = allCheckIds.length > 0 ? Math.round((yesInPhase / allCheckIds.length) * 100) : 0;

  return (
    <Card className="border-0 shadow-md overflow-hidden">
      <div className={`${headerBg} px-4 py-2.5 flex items-center justify-between`}>
        <h2 className="text-white font-bold text-sm tracking-wide flex items-center gap-2">
          <PhaseIcon className="w-4 h-4" />
          {phase.title.toUpperCase()}
        </h2>
        <Badge variant="secondary" className="bg-white/20 text-white border-0 text-xs">
          {phaseRate}%
        </Badge>
      </div>
      <CardContent className="p-0">
        {phase.blocks.map((block, i) => (
          <React.Fragment key={block.time}>
            {i > 0 && <Separator />}
            <div className="px-3 py-2">
              <div className="flex items-center gap-2 mb-1.5">
                <Clock className="w-3 h-3 text-muted-foreground" />
                <span className="text-xs font-semibold text-muted-foreground">
                  {block.time} &mdash; {block.label}
                </span>
              </div>
              <div className="space-y-0.5">
                {block.items.map((item) => (
                  <React.Fragment key={item.id}>
                    {item.type === "check" && (
                      <CheckRow
                        id={item.id}
                        label={item.label}
                        value={dayData.checks[item.id] ?? null}
                        onChange={(v) => onSetCheck(item.id, v)}
                      />
                    )}
                    {item.type === "score" && (
                      <ScoreRow
                        id={item.id}
                        label={item.label}
                        value={dayData.scores[item.id] ?? null}
                        maxScore={item.maxScore ?? 10}
                        onChange={(v) => onSetScore(item.id, v)}
                      />
                    )}
                    {item.type === "text" && (
                      <TextRow
                        id={item.id}
                        label={item.label}
                        value={dayData.texts[item.id] ?? ""}
                        placeholder={item.placeholder}
                        onChange={(v) => onSetText(item.id, v)}
                      />
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </React.Fragment>
        ))}
      </CardContent>
    </Card>
  );
}

/* ============================================================
   CHECK ROW
   ============================================================ */
function CheckRow({
  id,
  label,
  value,
  onChange,
}: {
  id: number;
  label: string;
  value: CheckValue;
  onChange: (v: CheckValue) => void;
}) {
  return (
    <div className="flex items-center justify-between py-0.5 min-h-[36px]">
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <span className="text-[10px] font-mono text-muted-foreground/50 w-5 text-right shrink-0">
          {id}.
        </span>
        <span className="text-sm truncate">{label}</span>
      </div>
      <div className="flex items-center gap-0.5 shrink-0">
        <button
          onClick={() => onChange(value === "yes" ? null : "yes")}
          className={`w-8 h-8 rounded-l-lg flex items-center justify-center transition-all text-xs font-bold border ${
            value === "yes"
              ? "bg-emerald-500 text-white border-emerald-600"
              : "bg-white text-muted-foreground border-gray-200 hover:bg-emerald-50"
          }`}
        >
          <Check className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => onChange(value === "no" ? null : "no")}
          className={`w-8 h-8 flex items-center justify-center transition-all text-xs font-bold border-y ${
            value === "no"
              ? "bg-red-500 text-white border-red-600"
              : "bg-white text-muted-foreground border-gray-200 hover:bg-red-50"
          }`}
        >
          <X className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => onChange(value === "not_today" ? null : "not_today")}
          className={`w-8 h-8 rounded-r-lg flex items-center justify-center transition-all text-xs font-bold border ${
            value === "not_today"
              ? "bg-gray-400 text-white border-gray-500"
              : "bg-white text-muted-foreground border-gray-200 hover:bg-gray-50"
          }`}
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

/* ============================================================
   SCORE ROW
   ============================================================ */
function ScoreRow({
  id,
  label,
  value,
  maxScore,
  onChange,
}: {
  id: number;
  label: string;
  value: ScoreValue;
  maxScore: number;
  onChange: (v: ScoreValue) => void;
}) {
  return (
    <div className="flex items-center justify-between py-1 min-h-[36px]">
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-mono text-muted-foreground/50 w-5 text-right shrink-0">
          {id}.
        </span>
        <span className="text-sm">{label}</span>
      </div>
      <div className="flex items-center gap-0.5">
        {Array.from({ length: maxScore }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            onClick={() => onChange(value === n ? null : n)}
            className={`w-7 h-7 rounded-full text-[10px] font-bold transition-all ${
              value !== null && n <= value
                ? "bg-orange-500 text-white scale-105"
                : "bg-gray-100 text-muted-foreground hover:bg-orange-100"
            }`}
          >
            {n}
          </button>
        ))}
        <span className="text-xs text-muted-foreground ml-1">/{maxScore}</span>
      </div>
    </div>
  );
}

/* ============================================================
   TEXT ROW
   ============================================================ */
function TextRow({
  id,
  label,
  value,
  placeholder,
  onChange,
}: {
  id: number;
  label: string;
  value: string;
  placeholder?: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex items-center gap-2 py-1">
      <span className="text-[10px] font-mono text-muted-foreground/50 w-5 text-right shrink-0">
        {id}.
      </span>
      <span className="text-sm shrink-0">{label}:</span>
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-8 text-sm border-dashed"
      />
    </div>
  );
}

/* ============================================================
   HISTORY VIEW
   ============================================================ */
function HistoryView({
  allDays,
  onSelectDate,
  onDeleteDay,
}: {
  allDays: DayData[];
  onSelectDate: (date: string) => void;
  onDeleteDay: (date: string) => void;
}) {
  return (
    <div className="space-y-3">
      <Card className="border-0 shadow-md">
        <CardContent className="p-4">
          <h2 className="font-bold text-lg flex items-center gap-2 mb-1">
            <History className="w-5 h-5 text-orange-500" />
            History
          </h2>
          <p className="text-sm text-muted-foreground">
            {allDays.length} day{allDays.length !== 1 ? "s" : ""} recorded
          </p>
        </CardContent>
      </Card>

      {allDays.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-8 text-center">
            <CalendarDays className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground">No records yet</p>
            <p className="text-sm text-muted-foreground/60">Start tracking today!</p>
          </CardContent>
        </Card>
      ) : (
        allDays.map((day) => {
          const s = calculateStats(day);
          const dateObj = parseISO(day.date);
          return (
            <Card key={day.date} className="border-0 shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div
                    className="flex-1 cursor-pointer"
                    onClick={() => onSelectDate(day.date)}
                  >
                    <div className="flex items-center gap-2">
                      <p className="font-bold">
                        {format(dateObj, "dd MMM")}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {format(dateObj, "EEEE")}
                      </p>
                      {day.date === format(new Date(), "yyyy-MM-dd") && (
                        <Badge className="text-[10px] bg-orange-500">Today</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-1">
                      <div className="flex-1">
                        <Progress value={s.completionRate} className="h-1.5" />
                      </div>
                      <span className="text-xs font-semibold text-orange-500">
                        {s.completionRate}%
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                      <span className="text-emerald-600">{s.yesCount} done</span>
                      <span className="text-red-500">{s.noCount} missed</span>
                      {day.dayRating && (
                        <span className="text-yellow-600 flex items-center gap-0.5">
                          <Trophy className="w-3 h-3" /> {day.dayRating}/10
                        </span>
                      )}
                    </div>
                  </div>
                  <Drawer>
                    <DrawerTrigger asChild>
                      <Button variant="ghost" size="icon" className="shrink-0">
                        <X className="w-4 h-4 text-muted-foreground" />
                      </Button>
                    </DrawerTrigger>
                    <DrawerContent>
                      <DrawerHeader>
                        <DrawerTitle>Delete Record</DrawerTitle>
                      </DrawerHeader>
                      <div className="p-4 pb-8">
                        <p className="text-sm text-muted-foreground mb-4">
                          Delete record for {day.date}? This cannot be undone.
                        </p>
                        <Button
                          variant="destructive"
                          onClick={() => onDeleteDay(day.date)}
                          className="w-full"
                        >
                          Delete
                        </Button>
                      </div>
                    </DrawerContent>
                  </Drawer>
                </div>
              </CardContent>
            </Card>
          );
        })
      )}
    </div>
  );
}

/* ============================================================
   STATS VIEW
   ============================================================ */
function StatsView({
  allDays,
  avgCompletion,
}: {
  allDays: DayData[];
  avgCompletion: number;
}) {
  const totalDays = allDays.length;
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

  const avgNightMood =
    allDays.length > 0
      ? (
          allDays
            .filter((d) => d.scores[71] != null)
            .reduce((acc, d) => acc + (d.scores[71] ?? 0), 0) /
          allDays.filter((d) => d.scores[71] != null).length
        ).toFixed(1)
      : "—";

  const workoutDays = allDays.filter((d) => d.checks[51] === "yes").length;
  const skincareAM = allDays.filter((d) => d.checks[5] === "yes").length;
  const skincarePM = allDays.filter((d) => d.checks[66] === "yes").length;
  const waterGoal = allDays.filter((d) => d.checks[76] === "yes").length;
  const noSugar = allDays.filter((d) => d.checks[77] === "yes").length;

  return (
    <div className="space-y-3">
      <Card className="border-0 shadow-md">
        <CardContent className="p-4">
          <h2 className="font-bold text-lg flex items-center gap-2 mb-1">
            <BarChart3 className="w-5 h-5 text-orange-500" />
            Your Stats
          </h2>
          <p className="text-sm text-muted-foreground">
            Based on {totalDays} day{totalDays !== 1 ? "s" : ""} of tracking
          </p>
        </CardContent>
      </Card>

      {/* Overview cards */}
      <div className="grid grid-cols-2 gap-2">
        <Card className="border-0 shadow-sm bg-orange-50">
          <CardContent className="p-3 text-center">
            <p className="text-3xl font-bold text-orange-500">{avgCompletion}%</p>
            <p className="text-xs text-orange-600 mt-1">Avg Completion</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-amber-50">
          <CardContent className="p-3 text-center">
            <p className="text-3xl font-bold text-amber-600">
              {bestDay.day ? calculateStats(bestDay.day).completionRate + "%" : "—"}
            </p>
            <p className="text-xs text-amber-700 mt-1">Best Day</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-yellow-50">
          <CardContent className="p-3 text-center">
            <p className="text-3xl font-bold text-yellow-600">{avgMood}</p>
            <p className="text-xs text-yellow-700 mt-1">Avg Morning Mood</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-violet-50">
          <CardContent className="p-3 text-center">
            <p className="text-3xl font-bold text-violet-600">{avgNightMood}</p>
            <p className="text-xs text-violet-700 mt-1">Avg Night Mood</p>
          </CardContent>
        </Card>
      </div>

      {/* Habit tracking */}
      <Card className="border-0 shadow-md">
        <div className="bg-slate-800 px-4 py-2.5">
          <h2 className="text-white font-bold text-sm tracking-wide">
            HABIT STREAKS
          </h2>
        </div>
        <CardContent className="p-3 space-y-3">
          <HabitBar label="Workout" icon={Dumbbell} count={workoutDays} total={totalDays} color="bg-violet-500" />
          <HabitBar label="AM Skincare" icon={Sparkles} count={skincareAM} total={totalDays} color="bg-amber-500" />
          <HabitBar label="PM Skincare" icon={Moon} count={skincarePM} total={totalDays} color="bg-indigo-500" />
          <HabitBar label="Water 3L" icon={Droplets} count={waterGoal} total={totalDays} color="bg-blue-500" />
          <HabitBar label="No Sugar" icon={Flame} count={noSugar} total={totalDays} color="bg-red-500" />
        </CardContent>
      </Card>

      {/* Last 7 days chart */}
      {allDays.length > 0 && (
        <Card className="border-0 shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Last 7 Days Completion</CardTitle>
          </CardHeader>
          <CardContent className="pb-4">
            <div className="flex items-end gap-1 h-32">
              {allDays.slice(0, 7).reverse().map((day) => {
                const s = calculateStats(day);
                const dateObj = parseISO(day.date);
                return (
                  <div key={day.date} className="flex-1 flex flex-col items-center gap-1">
                    <span className="text-[9px] font-bold text-orange-500">
                      {s.completionRate}%
                    </span>
                    <div
                      className="w-full bg-orange-400 rounded-t-md transition-all min-h-[4px]"
                      style={{ height: `${Math.max(s.completionRate, 4)}%` }}
                    />
                    <span className="text-[9px] text-muted-foreground">
                      {format(dateObj, "dd")}
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {totalDays === 0 && (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-8 text-center">
            <BarChart3 className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground">Start tracking to see your stats!</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function HabitBar({
  label,
  icon: Icon,
  count,
  total,
  color,
}: {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  count: number;
  total: number;
  color: string;
}) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-1.5">
          <Icon className="w-3.5 h-3.5 text-muted-foreground" />
          <span className="text-xs font-medium">{label}</span>
        </div>
        <span className="text-xs text-muted-foreground">
          {count}/{total} ({pct}%)
        </span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
