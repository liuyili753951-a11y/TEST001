export interface Habit {
  id: string;
  name: string;
  streak: number;
  lastCheckIn: string; // e.g., "刚刚", "昨天", "2026-06-08"
  history: string[]; // YYYY-MM-DD dates completed
  totalDays: number;
  icon: string;
  color: string;
  bgColor: string;
  points: number;
  targetDays: number;
  timerDuration: number; // in minutes (for the timer feature)
  category: "学习" | "生活" | "健康" | "日常";
}

export interface Task {
  id: string;
  title: string;
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  completed: boolean;
  date: string; // YYYY-MM-DD
  points: number;
}

export interface RewardItem {
  id: string;
  title: string;
  points: number;
  icon: string;
  description: string;
  count: number;
}

export interface ParentSettings {
  pin: string;
  isParentVerified: boolean;
  parentApprovalRequired: boolean; // whether child check-ins require parent approval
}
