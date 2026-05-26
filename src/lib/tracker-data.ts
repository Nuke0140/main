export type CheckValue = "yes" | "no" | "not_today" | null;
export type ScoreValue = number | null;

export interface TrackerItem {
  id: number;
  label: string;
  type: "check" | "score" | "text";
  maxScore?: number;
  placeholder?: string;
}

export interface TimeBlock {
  time: string;
  label: string;
  items: TrackerItem[];
}

export interface Phase {
  id: string;
  title: string;
  icon: string;
  color: string;
  blocks: TimeBlock[];
}

export const PHASES: Phase[] = [
  {
    id: "morning",
    title: "Morning",
    icon: "sun",
    color: "amber",
    blocks: [
      {
        time: "8:00 AM",
        label: "Wake Up",
        items: [
          { id: 1, label: "Wake up on time", type: "check" },
          { id: 2, label: "Mood", type: "score", maxScore: 10 },
        ],
      },
      {
        time: "8:10 AM",
        label: "Mindset",
        items: [
          { id: 3, label: "5 min breathing/silence", type: "check" },
          { id: 4, label: "Today's main goal", type: "text", placeholder: "Write your main goal..." },
        ],
      },
      {
        time: "8:20 AM",
        label: "Skincare + Grooming",
        items: [
          { id: 5, label: "Face wash", type: "check" },
          { id: 6, label: "Moisturizer", type: "check" },
          { id: 7, label: "Lip balm", type: "check" },
          { id: 8, label: "Sunscreen SPF 50", type: "check" },
          { id: 9, label: "Hair set", type: "check" },
          { id: 10, label: "Perfume", type: "check" },
          { id: 11, label: "Watch", type: "check" },
        ],
      },
      {
        time: "8:30 AM",
        label: "Morning Drink",
        items: [
          { id: 12, label: "Warm water", type: "check" },
          { id: 13, label: "Amla juice", type: "check" },
        ],
      },
      {
        time: "9:00 AM",
        label: "Breakfast / Office Start",
        items: [
          { id: 14, label: "Milk", type: "check" },
          { id: 15, label: "Banana", type: "check" },
          { id: 16, label: "Hair & skin tablet", type: "check" },
          { id: 17, label: "Creatine 2.5g", type: "check" },
          { id: 18, label: "Office started", type: "check" },
        ],
      },
    ],
  },
  {
    id: "afternoon",
    title: "Afternoon",
    icon: "sun-medium",
    color: "emerald",
    blocks: [
      {
        time: "11:00 AM",
        label: "Coffee + LinkedIn",
        items: [
          { id: 19, label: "Coffee no sugar", type: "check" },
          { id: 20, label: "LinkedIn scroll/save 5 min", type: "check" },
          { id: 21, label: "Useful post saved", type: "check" },
        ],
      },
      {
        time: "12:00 PM",
        label: "Seed Milk",
        items: [
          { id: 22, label: "Milk", type: "check" },
          { id: 23, label: "Seed powder 1 tbsp", type: "check" },
        ],
      },
      {
        time: "1:00 PM",
        label: "Lunch + Job Check",
        items: [
          { id: 24, label: "Daliya", type: "check" },
          { id: 25, label: "Moong", type: "check" },
          { id: 26, label: "Tomato", type: "check" },
          { id: 27, label: "Vitamin C", type: "check" },
          { id: 28, label: "Vitamin E", type: "check" },
          { id: 29, label: "Job opening checked 10 min", type: "check" },
          { id: 30, label: "1 job saved", type: "check" },
        ],
      },
      {
        time: "3:00 PM",
        label: "Coffee + Connection",
        items: [
          { id: 31, label: "Coffee no sugar", type: "check" },
          { id: 32, label: "LinkedIn connection request", type: "check" },
          { id: 33, label: "Recruiter/company follow", type: "check" },
          { id: 34, label: "Optional perfume re-spray", type: "check" },
        ],
      },
      {
        time: "4:00 PM",
        label: "Snack + Skill",
        items: [
          { id: 35, label: "Harbhare/chana", type: "check" },
          { id: 36, label: "Skill article/video 20 min", type: "check" },
          { id: 37, label: "3 key points noted", type: "check" },
        ],
      },
      {
        time: "6:00 PM",
        label: "Office End",
        items: [
          { id: 38, label: "Office completed", type: "check" },
          { id: 39, label: "Main work done", type: "text", placeholder: "What did you accomplish?" },
          { id: 40, label: "Expense today so far", type: "text", placeholder: "₹ amount" },
        ],
      },
    ],
  },
  {
    id: "night",
    title: "Night",
    icon: "moon",
    color: "violet",
    blocks: [
      {
        time: "6:15 PM",
        label: "Environment Reset",
        items: [
          { id: 41, label: "Room clean", type: "check" },
          { id: 42, label: "Desk clean", type: "check" },
          { id: 43, label: "Clothes organized", type: "check" },
        ],
      },
      {
        time: "6:30 PM",
        label: "Dev Pooja",
        items: [
          { id: 44, label: "Pooja done", type: "check" },
          { id: 45, label: "Mind calm", type: "score", maxScore: 10 },
        ],
      },
      {
        time: "7:00 PM",
        label: "Pre-workout",
        items: [
          { id: 46, label: "Protein shake", type: "check" },
          { id: 47, label: "Water progress", type: "score", maxScore: 3 },
        ],
      },
      {
        time: "7:15 PM",
        label: "Writing",
        items: [
          { id: 48, label: "30 min writing done", type: "check" },
          { id: 49, label: "Topic", type: "text", placeholder: "What did you write about?" },
          { id: 50, label: "Best idea", type: "text", placeholder: "Your best idea..." },
        ],
      },
      {
        time: "8:00 PM",
        label: "Workout",
        items: [
          { id: 51, label: "Workout done", type: "check" },
          { id: 52, label: "Body part", type: "text", placeholder: "Which body part?" },
          { id: 53, label: "Abs/cardio done", type: "check" },
          { id: 54, label: "Energy after workout", type: "score", maxScore: 10 },
        ],
      },
      {
        time: "10:30 PM",
        label: "Dinner",
        items: [
          { id: 55, label: "High protein dinner", type: "check" },
          { id: 56, label: "2 eggs", type: "check" },
          { id: 57, label: "Creatine 2.5g", type: "check" },
          { id: 58, label: "Fish oil", type: "check" },
          { id: 59, label: "Fish dinner", type: "check" },
        ],
      },
      {
        time: "10:45 PM",
        label: "Deep Work",
        items: [
          { id: 60, label: "Skill learning/project", type: "check" },
          { id: 61, label: "What learned/built", type: "text", placeholder: "What did you learn or build?" },
        ],
      },
      {
        time: "11:30 PM",
        label: "Job / Personal Brand",
        items: [
          { id: 62, label: "Job apply/message", type: "check" },
          { id: 63, label: "LinkedIn/Instagram activity", type: "check" },
          { id: 64, label: "Content idea noted", type: "check" },
          { id: 65, label: "Portfolio/NueEra work", type: "check" },
        ],
      },
      {
        time: "11:50 PM",
        label: "Night Skincare + Mindset",
        items: [
          { id: 66, label: "Face wash", type: "check" },
          { id: 67, label: "Anti-aging serum", type: "check" },
          { id: 68, label: "Under-eye cream", type: "check" },
          { id: 69, label: "Moisturizer", type: "check" },
          { id: 70, label: "Lip balm", type: "check" },
          { id: 71, label: "Mood night", type: "score", maxScore: 10 },
          { id: 72, label: "Today's win", type: "text", placeholder: "What was your win today?" },
          { id: 73, label: "Tomorrow improvement", type: "text", placeholder: "What to improve tomorrow?" },
        ],
      },
      {
        time: "12:00 AM",
        label: "Sleep",
        items: [
          { id: 74, label: "Phone away", type: "check" },
          { id: 75, label: "Sleep on time", type: "check" },
        ],
      },
    ],
  },
];

export const DAILY_TARGETS: TrackerItem[] = [
  { id: 76, label: "Water 3L completed", type: "check" },
  { id: 77, label: "Sugar avoided full day", type: "check" },
  { id: 78, label: "Outside junk avoided", type: "check" },
  { id: 79, label: "Money wasted avoided", type: "check" },
  { id: 80, label: "Professional message", type: "check" },
  { id: 81, label: "Personal check-in", type: "check" },
];

export const ENGLISH_COMMUNICATION: TrackerItem[] = [
  { id: 82, label: "English vocabulary 10 words", type: "check" },
  { id: 83, label: "Communication practice 15 min", type: "check" },
  { id: 84, label: "English reading/writing 20 min", type: "check" },
];

export interface DayData {
  date: string;
  checks: Record<number, CheckValue>;
  scores: Record<number, ScoreValue>;
  texts: Record<number, string>;
  dayRating: ScoreValue;
  savedAt: string;
}

export interface HunterProfile {
  xp: number;
  level: number;
  rank: string;
  totalDaysTracked: number;
  currentStreak: number;
  bestStreak: number;
  gatesCompleted: number;
  penalties: number;
}

export const RANK_THRESHOLDS = [
  { rank: "E", minLevel: 1, color: "#6b7280", glow: "none" },
  { rank: "D", minLevel: 5, color: "#22c55e", glow: "0 0 10px rgba(34,197,94,0.5)" },
  { rank: "C", minLevel: 12, color: "#3b82f6", glow: "0 0 10px rgba(59,130,246,0.5)" },
  { rank: "B", minLevel: 20, color: "#8b5cf6", glow: "0 0 10px rgba(139,92,246,0.5)" },
  { rank: "A", minLevel: 30, color: "#f59e0b", glow: "0 0 15px rgba(245,158,11,0.5)" },
  { rank: "S", minLevel: 50, color: "#ef4444", glow: "0 0 20px rgba(239,68,68,0.6)" },
];

export function getRankForLevel(level: number): typeof RANK_THRESHOLDS[0] {
  for (let i = RANK_THRESHOLDS.length - 1; i >= 0; i--) {
    if (level >= RANK_THRESHOLDS[i].minLevel) return RANK_THRESHOLDS[i];
  }
  return RANK_THRESHOLDS[0];
}

export function xpForLevel(level: number): number {
  return 50 + (level - 1) * 30;
}

export function createEmptyDayData(date: string): DayData {
  return {
    date,
    checks: {},
    scores: {},
    texts: {},
    dayRating: null,
    savedAt: new Date().toISOString(),
  };
}

export function createDefaultProfile(): HunterProfile {
  return {
    xp: 0,
    level: 1,
    rank: "E",
    totalDaysTracked: 0,
    currentStreak: 0,
    bestStreak: 0,
    gatesCompleted: 0,
    penalties: 0,
  };
}

export function calculateStats(data: DayData) {
  const checkItems = Object.values(data.checks);
  const yesCount = checkItems.filter((v) => v === "yes").length;
  const noCount = checkItems.filter((v) => v === "no").length;
  const notTodayCount = checkItems.filter((v) => v === "not_today").length;
  const totalCheckItems = 84; // items 1-75 + 76-81 (daily targets) + 82-84 (english)

  return {
    yesCount,
    noCount,
    notTodayCount,
    totalTasks: 84,
    completionRate: totalCheckItems > 0 ? Math.round((yesCount / totalCheckItems) * 100) : 0,
  };
}

export function calculateXpEarned(data: DayData): number {
  const stats = calculateStats(data);
  let xp = stats.yesCount * 5; // 5 XP per completed task
  if (stats.completionRate >= 90) xp += 100; // Bonus for 90%+ completion
  else if (stats.completionRate >= 75) xp += 50;
  else if (stats.completionRate >= 50) xp += 20;
  if (data.dayRating && data.dayRating >= 8) xp += 30; // High day rating bonus
  return xp;
}
