import React, { useState } from "react";
import { motion } from "motion/react";
import { ChevronLeft, Settings, Users, ChevronRight, Calendar, Sparkles, Clock, Percent } from "lucide-react";
import { Habit } from "../types";

interface HabitDetailModalProps {
  habit: Habit;
  onClose: () => void;
  onUpdateHistory: (habitId: string, updatedHistory: string[]) => void;
}

export function HabitDetailModal({
  habit,
  onClose,
  onUpdateHistory
}: HabitDetailModalProps) {
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [viewScope, setViewScope] = useState<"month" | "total">("month");

  const monthNames = [
    "1月", "2月", "3月", "4月", "5月", "6月",
    "7月", "8月", "9月", "10月", "11月", "12月"
  ];

  // Get active month history
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfWeek = (year: number, month: number) => {
    // 0 is Sunday, 1 is Monday ...
    // Convert to Monday start: 0 is Monday ... 6 is Sunday
    const day = new Date(year, month, 1).getDay();
    return day === 0 ? 6 : day - 1;
  };

  const handleDayClick = (dayStr: string) => {
    let updated: string[];
    if (habit.history.includes(dayStr)) {
      updated = habit.history.filter(d => d !== dayStr);
    } else {
      updated = [...habit.history, dayStr];
    }
    onUpdateHistory(habit.id, updated);
  };

  const nextMonth = () => {
    if (selectedMonth === 11) {
      setSelectedMonth(0);
      setSelectedYear(p => p + 1);
    } else {
      setSelectedMonth(p => p + 1);
    }
  };

  const prevMonth = () => {
    if (selectedMonth === 0) {
      setSelectedMonth(11);
      setSelectedYear(p => p - 1);
    } else {
      setSelectedMonth(p => p - 1);
    }
  };

  // Build grid weeks
  const totalDays = getDaysInMonth(selectedYear, selectedMonth);
  const startOffset = getFirstDayOfWeek(selectedYear, selectedMonth);

  const daysGrid = [];
  // Fill offset with empty cells
  for (let i = 0; i < startOffset; i++) {
    daysGrid.push(null);
  }

  const today = new Date();
  const todayStr = today.toISOString().split("T")[0];

  for (let d = 1; d <= totalDays; d++) {
    const formattedDate = `${selectedYear}-${String(selectedMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const isCompleted = habit.history.includes(formattedDate);
    const isToday = today.getFullYear() === selectedYear && today.getMonth() === selectedMonth && today.getDate() === d;
    daysGrid.push({
      dayNum: d,
      dateStr: formattedDate,
      isCompleted,
      isToday
    });
  }

  // Calculate detailed stats exactly matching Screen 2 style
  // e.g. stats on active month or total
  const monthHistory = habit.history.filter(dateStr => {
    const d = new Date(dateStr);
    return d.getFullYear() === selectedYear && d.getMonth() === selectedMonth;
  });

  const totalPossibleDays = viewScope === "month" ? totalDays : 30; // standard sample limit
  const countCompleted = viewScope === "month" ? monthHistory.length : habit.history.length;
  // Let's create realistic-looking metrics mirroring the screenshots
  const requiredDaysToPrank = viewScope === "month" ? Math.min(totalDays, 8) : 21;
  const countMissed = Math.max(0, requiredDaysToPrank - countCompleted);
  const completionRate = requiredDaysToPrank > 0 ? ((countCompleted / requiredDaysToPrank) * 100).toFixed(2) : "100.00";
  const mockCostHours = countCompleted * (habit.timerDuration || 10);
  const hoursText = `${Math.floor(mockCostHours / 60)}小时${mockCostHours % 60}分钟`;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 bg-slate-50 overflow-y-auto max-w-md mx-auto w-full flex flex-col pb-6 text-slate-800"
    >
      {/* Custom Title Bar header matching Screen 2 */}
      <div className="bg-white flex items-center justify-between px-4 py-3 border-b border-slate-100 z-10 sticky top-0">
        <button
          onClick={onClose}
          className="p-1 px-2.5 rounded-xl hover:bg-slate-100 text-slate-500 active:scale-95 transition-all flex items-center gap-1 font-bold text-xs"
        >
          <ChevronLeft size={16} /> <span>返回</span>
        </button>
        <span className="font-bold text-[15px] text-slate-700">我的习惯</span>
        <button className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-50 transition-colors">
          <Settings size={16} />
        </button>
      </div>

      <div className="p-4 space-y-4 flex-1">
        {/* Habit Profile Top Card */}
        <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-2xs flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div 
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-2xs"
              style={{ backgroundColor: habit.bgColor }}
            >
              <span>{habit.icon}</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg" style={{ color: habit.color }}>
                  {habit.name}
                </span>
                <span className="bg-emerald-50 text-emerald-600 text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-emerald-100">
                  进行中
                </span>
              </div>
              <button className="text-[10px] text-slate-400 text-left mt-1 flex items-center gap-1 hover:text-slate-500">
                <Calendar size={10} /> 智能打卡守护 · 已激活
              </button>
            </div>
          </div>

          <div className="flex flex-col items-end">
            <span className="text-3xl font-black text-emerald-600 font-mono tracking-tight leading-none">
              {habit.totalDays}
            </span>
            <span className="text-[9px] text-slate-400 font-bold tracking-widest mt-1">打卡累计</span>
          </div>
        </div>

        {/* Group checkins mimicking "组队打卡" pill */}
        <div className="bg-white rounded-2xl px-4 py-3 border border-slate-100 shadow-2xs flex justify-between items-center hover:bg-slate-50/70 transition-all cursor-pointer">
          <div className="flex items-center gap-2">
            <Users size={15} className="text-blue-500" />
            <span className="text-xs font-bold text-slate-600">组队打卡记录</span>
            <span className="text-[10px] bg-red-50 text-red-500 px-1.5 py-0.2 rounded-full font-bold scale-90">HOT</span>
          </div>
          <button className="text-[11px] font-bold text-blue-500 flex items-center gap-1 self-center">
            去组队 <ChevronRight size={13} />
          </button>
        </div>

        {/* Statistics section header & pills selector */}
        <div className="space-y-2">
          <div className="flex justify-between items-center px-1">
            <h4 className="font-extrabold text-sm text-slate-700 flex items-center gap-1.5">
              📊 打卡数据统计
            </h4>
            
            {/* View scope selector matching screenshot */}
            <div className="bg-slate-100 p-0.5 rounded-xl flex gap-1 border border-slate-200">
              <button
                onClick={() => setViewScope("month")}
                className={`text-[10px] font-bold px-3 py-1 rounded-lg transition-all ${
                  viewScope === "month"
                    ? "bg-white text-slate-800 shadow-xs"
                    : "text-slate-400 hover:text-slate-600"
                }`}
              >
                {selectedMonth + 1}月
              </button>
              <button
                onClick={() => setViewScope("total")}
                className={`text-[10px] font-bold px-3 py-1 rounded-lg transition-all ${
                  viewScope === "total"
                    ? "bg-white text-slate-800 shadow-xs"
                    : "text-slate-400 hover:text-slate-600"
                }`}
              >
                累计
              </button>
            </div>
          </div>

          {/* Stats grid matching Screen 2 exact pills layout */}
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-white p-3 rounded-2xl border border-slate-100 hover:shadow-2xs transition-all flex flex-col justify-between">
              <div className="text-[10px] text-slate-400 font-bold">应打卡(天)</div>
              <div className="flex items-baseline justify-between mt-1">
                <span className="text-xl font-bold font-mono text-slate-800">{requiredDaysToPrank}</span>
                <ChevronRight size={11} className="text-slate-300" />
              </div>
            </div>

            <div className="bg-[#E8F5E9] p-3 rounded-2xl border border-[#C8E6C9] hover:shadow-2xs transition-all flex flex-col justify-between">
              <div className="text-[10px] text-[#2E7D32] font-bold">完成打卡(天)</div>
              <div className="flex items-baseline justify-between mt-1">
                <span className="text-xl font-bold font-mono text-[#2E7D32]">{countCompleted}</span>
                <ChevronRight size={11} className="text-[#81C784]" />
              </div>
            </div>

            <div className="bg-[#FFEBEE] p-3 rounded-2xl border border-[#FFCDD2] hover:shadow-2xs transition-all flex flex-col justify-between">
              <div className="text-[10px] text-[#C62828] font-bold">错过打卡(天)</div>
              <div className="flex items-baseline justify-between mt-1">
                <span className="text-xl font-bold font-mono text-[#C62828]">{countMissed}</span>
                <ChevronRight size={11} className="text-[#E57373]" />
              </div>
            </div>

            <div className="bg-[#FFF9C4] p-3 rounded-2xl border border-[#FFF59D] hover:shadow-2xs transition-all">
              <div className="text-[10px] text-amber-700 font-bold">最长连续打卡</div>
              <div className="text-base font-bold font-mono text-amber-900 mt-2">
                {habit.streak} 天
              </div>
            </div>

            <div className="bg-[#E8F5E9]/50 p-3 rounded-2xl border border-[#C8E6C9] hover:shadow-2xs transition-all">
              <div className="text-[10px] text-[#2E7D32] font-bold">打卡完成率</div>
              <div className="text-base font-bold font-mono text-[#2E7D32] mt-2 flex items-baseline gap-1">
                <span>{completionRate}</span> <span className="text-[9px] font-extrabold">%</span>
              </div>
            </div>

            <div className="bg-[#E3F2FD] p-3 rounded-2xl border border-[#BBDEFB] hover:shadow-2xs transition-all">
              <div className="text-[10px] text-[#1565C0] font-bold">总花费时长</div>
              <div className="text-[11px] font-bold text-[#1565C0] mt-3 line-clamp-1">
                {hoursText}
              </div>
            </div>
          </div>
        </div>

        {/* Heatmap Calendar Section matching Screen 2 */}
        <div className="bg-white rounded-3xl p-4 border border-slate-100 shadow-2xs space-y-3">
          <div className="flex justify-between items-center">
            <h4 className="font-extrabold text-xs text-slate-700 flex items-center gap-1.5">
              📅 打卡日历
            </h4>
            
            {/* Year/Month switcher matching Screen 2 details */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-slate-500 font-sans">
                {selectedYear}年{selectedMonth + 1}月
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={prevMonth}
                  className="p-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  <ChevronLeft size={12} />
                </button>
                <button
                  onClick={nextMonth}
                  className="p-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  <ChevronRight size={12} />
                </button>
              </div>
            </div>
          </div>

          {/* Week symbols Row */}
          <div className="grid grid-cols-7 gap-1 text-center font-bold text-[11px] text-slate-400 border-b border-slate-100 pb-1.5">
            <span>一</span>
            <span>二</span>
            <span>三</span>
            <span>四</span>
            <span>五</span>
            <span>六</span>
            <span>日</span>
          </div>

          {/* Grid Layout of Calendar */}
          <div className="grid grid-cols-7 gap-1">
            {daysGrid.map((day, idx) => {
              if (day === null) {
                return <div key={`empty-${idx}`} className="aspect-square" />;
              }

              return (
                <button
                  key={`day-${day.dayNum}`}
                  onClick={() => handleDayClick(day.dateStr)}
                  className={`aspect-square rounded-xl text-[11px] font-bold flex items-center justify-center transition-all ${
                    day.isCompleted
                      ? "bg-[#4CAF50] text-white font-extrabold shadow-sm scale-95"
                      : "bg-slate-50 text-slate-300 hover:bg-slate-100"
                  } ${day.isToday && !day.isCompleted ? "border-2 border-dashed border-emerald-400 text-emerald-600 font-extrabold" : ""}`}
                >
                  {day.isToday && !day.isCompleted ? "今" : day.dayNum}
                </button>
              );
            })}
          </div>

          <div className="flex justify-between items-center pt-2">
            <span className="text-[10px] text-slate-400 bg-slate-50 px-2.5 py-1 rounded-full border border-slate-100">
              💡 提示：点击方格可以手动补记/修改打卡记录哦
            </span>
            <span className="text-[10px] text-slate-400 text-right">
              累计打卡 {habit.history.length} 次
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
