import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { Check, Play, Award, RotateCcw, Flame, CheckCircle2 } from "lucide-react";
import { Habit } from "../types";

interface TodayTabProps {
  habits: Habit[];
  tasksCount: number;
  totalGoals: number;
  onCheckIn: (id: string) => void;
  onOpenDetail: (habit: Habit) => void;
  onStartTimer: (habit: Habit) => void;
  userStars: number;
}

export function TodayTab({
  habits,
  tasksCount,
  totalGoals,
  onCheckIn,
  onOpenDetail,
  onStartTimer,
  userStars
}: TodayTabProps) {
  // Generate greeting based on current local time
  const getGreeting = () => {
    const hours = new Date().getHours();
    if (hours < 12) return { text: "早上好，今天是元气满满的学习天！", icon: "🌅" };
    if (hours < 18) return { text: "下午好，加油完成今天的学习任务哦！", icon: "✏️" };
    return { text: "晚上好，月亮会是你努力的见证者", icon: "⭐" };
  };

  const greeting = getGreeting();
  const checkedInTodayCount = habits.filter(h => {
    const todayStr = new Date().toISOString().split("T")[0];
    return h.history.includes(todayStr);
  }).length;

  // Format today's date
  const getFormattedDate = () => {
    const d = new Date();
    const months = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
    const month = months[d.getMonth()];
    const date = d.getDate();
    const days = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
    const day = days[d.getDay()];
    return `${month}月${date}日 ${day}`;
  };

  // Helper to generate mini 2x7 grid matching the screenshot mini-indicator of checkins
  const renderMiniGrid = (habit: Habit) => {
    const today = new Date();
    const days = [];
    // Generate states for past 14 days
    for (let i = 13; i >= 0; i--) {
      const pastDate = new Date(today);
      pastDate.setDate(today.getDate() - i);
      const dateStr = pastDate.toISOString().split("T")[0];
      const hasChecked = habit.history.includes(dateStr);
      days.push({ dateStr, hasChecked });
    }

    return (
      <div className="grid grid-cols-7 gap-1" title="最近14天打卡记录">
        {days.map((item, idx) => (
          <div
            key={idx}
            className={`w-2 h-2 rounded-[2px] transition-colors duration-300 ${
              item.hasChecked ? "bg-[#4CAF50]" : "bg-gray-100"
            }`}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="px-4 py-3 space-y-4 max-w-md mx-auto bg-slate-50 min-h-screen pb-24">
      {/* Yellow Bubble Greeting Section - Exactly imitating the screenshot */}
      <div className="bg-[#FFF176] bg-opacity-70 rounded-[28px] p-4 shadow-sm border border-[#FFF59D] relative overflow-hidden">
        {/* Decorative circle */}
        <div className="absolute -right-6 -top-6 w-16 h-16 bg-white/25 rounded-full" />
        
        <div className="flex items-start gap-3">
          {/* Avatar frame */}
          <div className="relative">
            <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow-sm flex items-center justify-center bg-[#FFE082]">
              <span className="text-2xl">👦</span>
            </div>
            {/* Display absolute star points child accrued */}
            <div className="absolute -bottom-1 -right-1 bg-[#FFA000] text-white text-[10px] px-1 rounded-full font-bold border border-white flex items-center gap-[2px]">
              ⭐{userStars}
            </div>
          </div>

          {/* Speech Bubble Details */}
          <div className="flex-1 bg-white rounded-2xl p-3 relative shadow-xs">
            {/* Small triangle arrow on the left of bubble */}
            <div className="absolute -left-2 top-4 w-0 h-0 border-t-[6px] border-t-transparent border-r-[8px] border-r-white border-b-[6px] border-b-transparent" />
            
            <div className="flex items-baseline justify-between mb-1">
              <span className="font-bold text-lg text-slate-800">Today</span>
              <span className="text-xs text-slate-500 font-medium ml-2">{getFormattedDate()}</span>
            </div>
            
            <p className="text-xs text-slate-600 font-medium flex items-center gap-1">
              <span>{greeting.icon}</span> {greeting.text}
            </p>
          </div>
        </div>

        {/* Triple Stats columns */}
        <div className="grid grid-cols-3 gap-2 mt-4 bg-white/80 backdrop-blur-xs rounded-2xl p-3 text-center">
          <div>
            <div className="text-2xl font-bold text-[#4CAF50]">{checkedInTodayCount}</div>
            <div className="text-[10px] text-slate-500">今日打卡</div>
          </div>
          <div className="border-x border-slate-100">
            <div className="text-2xl font-bold text-[#1E88E5]">{tasksCount}</div>
            <div className="text-[10px] text-slate-500">今日任务</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-[#E53935]">{totalGoals}</div>
            <div className="text-[10px] text-slate-500">目标</div>
          </div>
        </div>
      </div>

      {/* Habit List Section */}
      <div className="space-y-3">
        <div className="flex justify-between items-center px-1">
          <span className="font-bold text-slate-700 text-sm flex items-center gap-1.5">
            📋 习惯打卡守护
          </span>
          <span className="text-xs text-slate-400">点击卡片看历史数据统计</span>
        </div>

        <AnimatePresence mode="popLayout">
          {habits.map((habit) => {
            const todayStr = new Date().toISOString().split("T")[0];
            const isCompletedToday = habit.history.includes(todayStr);

            return (
              <motion.div
                key={habit.id}
                layoutId={`habit-card-${habit.id}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white rounded-2xl p-4 shadow-xs border border-slate-100 flex items-center justify-between gap-3 hover:shadow-sm hover:border-slate-200 transition-all cursor-pointer"
                id={`habit-card-${habit.id}`}
                onClick={() => onOpenDetail(habit)}
              >
                {/* Visual illustration - matching the screenshots style */}
                <div 
                  className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0 shadow-2xs relative"
                  style={{ backgroundColor: habit.bgColor }}
                >
                  <span>{habit.icon}</span>
                  {habit.streak >= 3 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-orange-500 text-white p-[2px] rounded-full text-[8px] font-bold flex items-center gap-[1px]">
                      <Flame size={8} fill="currentColor" /> {habit.streak}
                    </span>
                  )}
                </div>

                {/* Info Text details */}
                <div className="flex-1 min-w-0">
                  <div className="text-[11px] text-slate-400 font-medium">
                    已经打卡 <span className="font-bold text-orange-600 text-[13px]">{habit.totalDays}</span> 天
                  </div>
                  <div className="text-[10px] text-slate-400 mb-1">
                    上次打卡 {habit.lastCheckIn}
                  </div>
                  <div 
                    className="font-bold text-base truncate"
                    style={{ color: habit.color }}
                  >
                    {habit.name}
                  </div>
                </div>

                {/* Right side controls: mini heatmap + timer + checkin circle */}
                <div className="flex flex-col items-end gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                  {/* Mini heat dots */}
                  {renderMiniGrid(habit)}

                  <div className="flex items-center gap-1.5">
                    {/* Timer Pill */}
                    <button
                      id={`timer-btn-${habit.id}`}
                      onClick={() => onStartTimer(habit)}
                      className="px-2.5 py-1 rounded-full text-[10px] font-medium border border-slate-200 text-slate-500 hover:bg-slate-50 active:bg-slate-100 flex items-center gap-1 transition-colors"
                    >
                      <Play size={10} fill="currentColor" className="text-slate-400" />
                      计时
                    </button>

                    {/* Completion Checkmark */}
                    <button
                      id={`check-btn-${habit.id}`}
                      onClick={() => onCheckIn(habit.id)}
                      className={`w-6 h-6 rounded-full flex items-center justify-center transition-all duration-300 ${
                        isCompletedToday
                          ? "bg-[#4CAF50] text-white scale-110 shadow-xs"
                          : "bg-slate-100 text-slate-300 hover:bg-slate-200 hover:text-slate-400"
                      }`}
                    >
                      <Check size={14} strokeWidth={isCompletedToday ? 3 : 2} />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
