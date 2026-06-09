import { Habit, Task, RewardItem } from "./types";

export const INITIAL_HABITS: Habit[] = [
  {
    id: "h-shufa",
    name: "书法",
    streak: 1,
    lastCheckIn: "刚刚",
    history: ["2026-06-09"], // Assuming today is 2026-06-09 as per metadata
    totalDays: 1,
    icon: "🖌️",
    color: "#6D4C41",
    bgColor: "#EFEBE9",
    points: 10,
    targetDays: 10,
    timerDuration: 20, // 20 mins
    category: "学习"
  },
  {
    id: "h-chiyao",
    name: "吃药",
    streak: 2,
    lastCheckIn: "2026-06-05", // 4 days ago relative to June 9
    history: ["2026-06-04", "2026-06-05"],
    totalDays: 2,
    icon: "💊",
    color: "#E53935",
    bgColor: "#FFEBEE",
    points: 5,
    targetDays: 7,
    timerDuration: 1, // 1 min (taking medicine)
    category: "健康"
  },
  {
    id: "h-zaoshui",
    name: "早睡",
    streak: 1,
    lastCheckIn: "2026-06-03", // 6 days ago
    history: ["2026-06-03"],
    totalDays: 1,
    icon: "🌙",
    color: "#FBC02D",
    bgColor: "#FFF9C4",
    points: 10,
    targetDays: 15,
    timerDuration: 5, // 5 mins prep
    category: "生活"
  },
  {
    id: "h-heshui",
    name: "喝水",
    streak: 3,
    lastCheckIn: "刚刚",
    history: ["2026-06-07", "2026-06-08", "2026-06-09"],
    totalDays: 3,
    icon: "💧",
    color: "#1E88E5",
    bgColor: "#E3F2FD",
    points: 5,
    targetDays: 21,
    timerDuration: 2, // 2 mins drink & check
    category: "生活"
  },
  {
    id: "h-hufu",
    name: "护肤",
    streak: 11,
    lastCheckIn: "2026-06-08", // Yesterday or recent
    // Match the exact May calendar in screenshot: 2, 3, 6, 7, 9, 10, 13, 15, 16, 17, 21
    history: [
      "2026-05-02",
      "2026-05-03",
      "2026-05-06",
      "2026-05-07",
      "2026-05-09",
      "2026-05-10",
      "2026-05-13",
      "2026-05-15",
      "2026-05-16",
      "2026-05-17",
      "2026-05-21"
    ],
    totalDays: 11,
    icon: "🧴",
    color: "#4CAF50",
    bgColor: "#E8F5E9",
    points: 5,
    targetDays: 30,
    timerDuration: 10, // 10 mins
    category: "生活"
  }
];

export const INITIAL_TASKS: Task[] = [
  {
    id: "t-1",
    title: "完成习惯护肤打卡",
    startTime: "11:12",
    endTime: "11:22",
    completed: true,
    date: "2026-06-09",
    points: 5
  },
  {
    id: "t-2",
    title: "习惯早睡增加早睡时间设置",
    startTime: "12:00",
    endTime: "12:25",
    completed: false,
    date: "2026-06-09",
    points: 5
  },
  {
    id: "t-3",
    title: "习惯和目标增加开始时间设置",
    startTime: "12:00",
    endTime: "12:25",
    completed: false,
    date: "2026-06-09",
    points: 8
  },
  {
    id: "t-4",
    title: "待办支持设置全天",
    startTime: "12:00",
    endTime: "12:25",
    completed: false,
    date: "2026-06-09",
    points: 5
  },
  {
    id: "t-5",
    title: "早睡日历视图展示睡觉时间",
    startTime: "12:00",
    endTime: "12:25",
    completed: false,
    date: "2026-06-09",
    points: 5
  },
  {
    id: "t-6",
    title: "习惯喝水展示每天喝了多少毫升",
    startTime: "12:00",
    endTime: "12:25",
    completed: false,
    date: "2026-06-09",
    points: 5
  },
  {
    id: "t-7",
    title: "小学奥数思维训练 (第5章 找规律)",
    startTime: "15:00",
    endTime: "15:45",
    completed: false,
    date: "2026-06-09",
    points: 15
  },
  {
    id: "t-8",
    title: "每天朗读英语绘本15分钟",
    startTime: "20:00",
    endTime: "20:15",
    completed: false,
    date: "2026-06-09",
    points: 10
  }
];

export const INITIAL_REWARDS: RewardItem[] = [
  {
    id: "r-1",
    title: "看电视/玩游戏 30分钟",
    points: 20,
    icon: "🎮",
    description: "凭此券可以兑换30分钟的平板游戏或看电视时间",
    count: 0
  },
  {
    id: "r-2",
    title: "美味香草冰淇淋一个",
    points: 15,
    icon: "🍦",
    description: "去冰淇淋店兑换一个美味爽口的冰淇淋球",
    count: 0
  },
  {
    id: "r-3",
    title: "周末去游乐园玩耍半天",
    points: 80,
    icon: "🎡",
    description: "周末由爸爸妈妈陪同，去家附近的游乐场尽情畅玩！",
    count: 0
  },
  {
    id: "r-4",
    title: "心仪已久的乐高积木一盒",
    points: 150,
    icon: "🧱",
    description: "价值100元以内的精美乐高小玩具，爸爸妈妈直接帮买哦！",
    count: 0
  }
];
