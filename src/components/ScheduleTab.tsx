import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Check, Plus, Bell, MessageCircle, Calendar, Clock, Award, Trash2 } from "lucide-react";
import { Task } from "../types";

interface ScheduleTabProps {
  tasks: Task[];
  onToggleTask: (id: string) => void;
  onAddTask: (task: Omit<Task, "id" | "completed">) => void;
  onDeleteTask: (id: string) => void;
  userStars: number;
}

export function ScheduleTab({
  tasks,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  userStars
}: ScheduleTabProps) {
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [showAddModal, setShowAddModal] = useState(false);

  // Form states
  const [taskTitle, setTaskTitle] = useState("");
  const [taskStart, setTaskStart] = useState("12:00");
  const [taskEnd, setTaskEnd] = useState("12:30");
  const [taskPoints, setTaskPoints] = useState(5);

  // Generate current week dates
  const getWeekDates = () => {
    const today = new Date();
    const currentDay = today.getDay(); // 0 is Sunday, 1 is Monday ...
    // Calculate Monday of current week
    const monday = new Date(today);
    const diff = today.getDate() - currentDay + (currentDay === 0 ? -6 : 1);
    monday.setDate(diff);

    const week = [];
    const daysName = ["一", "二", "三", "四", "五", "六", "日"];
    for (let i = 0; i < 7; i++) {
      const nextDay = new Date(monday);
      nextDay.setDate(monday.getDate() + i);
      const isToday = nextDay.toDateString() === today.toDateString();
      const dateStr = nextDay.toISOString().split("T")[0];
      week.push({
        name: daysName[i],
        dayOfMonth: nextDay.getDate(),
        dateStr,
        isToday,
        fullDate: nextDay
      });
    }
    return week;
  };

  const weekDays = getWeekDates();

  // Tasks for the selected date
  const filteredTasks = tasks.filter(t => t.date === selectedDate);

  // Quick stats
  const completedCount = filteredTasks.filter(t => t.completed).length;

  const handleSumitTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;

    onAddTask({
      title: taskTitle,
      startTime: taskStart,
      endTime: taskEnd,
      date: selectedDate,
      points: Number(taskPoints)
    });

    // Reset
    setTaskTitle("");
    setTaskStart("12:00");
    setTaskEnd("12:30");
    setTaskPoints(5);
    setShowAddModal(false);
  };

  const getDayLabel = (dateStr: string) => {
    const d = new Date(dateStr);
    const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
    return `${weekdays[d.getDay()]}日程安排`;
  };

  const getMonthLabel = (dateStr: string) => {
    const d = new Date(dateStr);
    return `${d.getFullYear()}年${d.getMonth() + 1}月`;
  };

  return (
    <div className="px-4 py-3 space-y-4 max-w-md mx-auto bg-slate-50 min-h-screen pb-24 relative">
      {/* Top Header Row - matches Screen 3 */}
      <div className="flex justify-between items-center bg-white p-3 rounded-2xl shadow-2xs border border-slate-100">
        <div>
          <div className="text-xs text-slate-400 font-medium">{getDayLabel(selectedDate)}</div>
          <div className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-1.5">
            {getMonthLabel(selectedDate)}
          </div>
        </div>
        {/* Rounded Pill buttons like in the screenshot (alarm blue outline/fill, bubble blue) */}
        <div className="flex items-center gap-2">
          <button className="p-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-colors">
            <Bell size={16} />
          </button>
          <button className="p-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-colors">
            <MessageCircle size={16} />
          </button>
        </div>
      </div>

      {/* Horizontal Weekday Bar - exactly matches Screen 3 */}
      <div className="bg-white p-3 rounded-2xl shadow-2xs border border-slate-100 flex justify-between items-center">
        {weekDays.map((day, idx) => {
          const isSelected = day.dateStr === selectedDate;
          const dayTasks = tasks.filter(t => t.date === day.dateStr);
          const hasIncompleteTasks = dayTasks.some(t => !t.completed);

          return (
            <button
              key={idx}
              onClick={() => setSelectedDate(day.dateStr)}
              className="flex flex-col items-center gap-1.5 focus:outline-hidden group relative min-w-[40px]"
            >
              <span className="text-[11px] text-slate-400 font-bold group-hover:text-slate-600 transition-colors">
                {day.name}
              </span>
              
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 relative ${
                  isSelected
                    ? "bg-[#1E88E5] text-white scale-110 shadow-sm"
                    : day.isToday
                    ? "bg-slate-100 text-slate-800 border border-dashed border-slate-300"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                {day.isToday && !isSelected ? "今" : day.dayOfMonth}
                
                {/* Red/Orange bullet if date has incomplete tasks */}
                {hasIncompleteTasks && (
                  <span className="absolute -top-[2px] -right-[2px] w-2 h-2 bg-orange-500 rounded-full border border-white" />
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Progress status for the day */}
      <div className="flex justify-between items-center text-xs text-slate-400 px-1 font-medium">
        <span>今日已完成 {completedCount} / {filteredTasks.length} 项</span>
        <span>全部任务可得星星: {filteredTasks.reduce((sum, t) => sum + t.points, 0)} ⭐</span>
      </div>

      {/* Timeline entries list */}
      <div className="space-y-3 relative before:absolute before:left-[18px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-150">
        <AnimatePresence mode="popLayout">
          {filteredTasks.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-white rounded-2xl p-6 text-center text-slate-400 text-xs border border-dashed border-slate-200"
            >
              <Calendar size={24} className="mx-auto mb-2 text-slate-300" />
              这一天还没有安排任何学习与生活日程呢。
              <div className="mt-2 text-[10px] text-blue-500 font-medium">点击右下角“+”按钮为乖宝宝添加一个吧！</div>
            </motion.div>
          ) : (
            filteredTasks
              .sort((a, b) => a.startTime.localeCompare(b.startTime))
              .map((task) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="flex gap-3 relative group"
                >
                  {/* Left Timeline clock label */}
                  <div className="w-10 text-right shrink-0 mt-1">
                    <span className="text-[11px] font-bold text-slate-500 font-mono">
                      {task.startTime}
                    </span>
                  </div>

                  {/* Bubble connector dot */}
                  <div 
                    className={`w-2.5 h-2.5 rounded-full border-2 border-white absolute left-[14px] top-2 z-10 transition-colors duration-300 ${
                      task.completed ? "bg-[#1E88E5]" : "bg-slate-300 group-hover:bg-slate-400"
                    }`}
                  />

                  {/* Task Card Box */}
                  <div className="flex-1 bg-white rounded-2xl p-3 border border-slate-100 shadow-2xs hover:shadow-xs transition-shadow flex items-center justify-between gap-3 ml-1.5">
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] text-slate-400 font-medium flex items-center gap-1.5">
                        <Clock size={10} />
                        {task.startTime} – {task.endTime}
                        <span className="bg-amber-50 text-amber-700 px-1 py-[1px] rounded text-[9px] font-bold">
                          +{task.points} ⭐
                        </span>
                      </div>
                      <div 
                        className={`text-xs mt-0.5 font-semibold text-slate-700 transition-all ${
                          task.completed ? "line-through text-slate-400 font-normal" : ""
                        }`}
                      >
                        {task.title}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => onDeleteTask(task.id)}
                        className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-300 hover:text-red-500 rounded-lg hover:bg-red-50 transition-all mr-1"
                        title="删除日程"
                      >
                        <Trash2 size={13} />
                      </button>

                      {/* Custom visual checkbox like in screenshot 3 */}
                      <button
                        onClick={() => onToggleTask(task.id)}
                        className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                          task.completed
                            ? "bg-[#1E88E5] text-white scale-110 shadow-xs"
                            : "bg-slate-50 border border-slate-200 text-slate-300 hover:border-slate-300"
                        }`}
                      >
                        <Check size={14} strokeWidth={task.completed ? 3 : 2} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))
          )}
        </AnimatePresence>
      </div>

      {/* Floating add task button matching screen 3 */}
      <button
        onClick={() => setShowAddModal(true)}
        className="fixed bottom-20 right-6 w-11 h-11 bg-[#1E88E5] text-white rounded-full flex items-center justify-center shadow-lg hover:bg-[#1565C0] active:scale-95 hover:scale-105 transition-all z-40 cursor-pointer"
        id="add-schedule-btn"
      >
        <Plus size={20} strokeWidth={2.5} />
      </button>

      {/* Slide-Up Add Task Modal panel */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 bg-black/40 z-50 flex items-end justify-center">
            {/* Backdrop close mask */}
            <div className="absolute inset-0" onClick={() => setShowAddModal(false)} />
            
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="bg-white rounded-t-[32px] w-full max-w-md p-6 relative z-10 shadow-2xl overflow-y-auto max-h-[85vh]"
            >
              <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-5" />
              
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-1.5">
                  📒 添加新日程时间安排
                </h3>
                <span className="text-xs bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full font-bold">
                  {selectedDate}
                </span>
              </div>

              <form onSubmit={handleSumitTask} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1.5">
                    日程/学习任务名称
                  </label>
                  <input
                    type="text"
                    required
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    placeholder="e.g. 朗读英语绘本、练习硬笔书法..."
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-700 focus:outline-hidden focus:border-[#1E88E5] focus:bg-white transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1.5">
                      开始时间
                    </label>
                    <input
                      type="time"
                      required
                      value={taskStart}
                      onChange={(e) => setTaskStart(e.target.value)}
                      className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-700 focus:outline-hidden focus:border-[#1E88E5] transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1.5">
                      结束时间
                    </label>
                    <input
                      type="time"
                      required
                      value={taskEnd}
                      onChange={(e) => setTaskEnd(e.target.value)}
                      className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-700 focus:outline-hidden focus:border-[#1E88E5] transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1.5 flex justify-between">
                    <span>打卡完成获赠星星数</span>
                    <span className="text-amber-600 font-bold font-mono">⭐ {taskPoints} 个</span>
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="30"
                    step="1"
                    value={taskPoints}
                    onChange={(e) => setTaskPoints(Number(e.target.value))}
                    className="w-full accent-[#FFA000]"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 px-1 mt-1">
                    <span>1个星星 (容易)</span>
                    <span>15个 (中等)</span>
                    <span>30个星星 (高难度)</span>
                  </div>
                </div>

                <div className="pt-2 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold py-3 px-4 rounded-xl transition-colors"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-[#1E88E5] hover:bg-[#1565C0] text-white text-xs font-bold py-3 px-4 rounded-xl shadow-md transition-colors"
                  >
                    确认添加
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
