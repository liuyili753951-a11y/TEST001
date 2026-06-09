import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Play, Pause, RotateCcw, X, CheckSquare, Sparkles, Trophy, Star } from "lucide-react";
import { Habit } from "../types";

interface HabitTimerModalProps {
  habit: Habit;
  onClose: () => void;
  onTimerComplete: (id: string, starsEarned: number) => void;
}

export function HabitTimerModal({
  habit,
  onClose,
  onTimerComplete
}: HabitTimerModalProps) {
  const initialSeconds = habit.timerDuration * 60;
  const [timeLeft, setTimeLeft] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const [showCelebrate, setShowCelebrate] = useState(false);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            setIsRunning(false);
            handleComplete(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning]);

  const handleTogglePlay = () => {
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(initialSeconds);
  };

  const handleComplete = (isAuto = false) => {
    setIsRunning(false);
    setShowCelebrate(true);
    
    // Play a lovely notification sound via AudioContext custom synthesizer
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      // Star sound chime multiplier nodes
      const playChime = (freq: number, delay: number) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime + delay);
        gain.gain.setValueAtTime(0.1, audioCtx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + delay + 0.5);
        osc.start(audioCtx.currentTime + delay);
        osc.stop(audioCtx.currentTime + delay + 0.6);
      };
      playChime(523.25, 0); // C5
      playChime(659.25, 0.1); // E5
      playChime(783.99, 0.2); // G5
      playChime(1046.50, 0.3); // C6
    } catch (e) {
      console.log("Audio not supported");
    }
  };

  const handleCloseAfterCelebrate = () => {
    onTimerComplete(habit.id, habit.points);
    onClose();
  };

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  // Percentage for circular ring path
  const percentage = (timeLeft / initialSeconds) * 100;
  const radius = 90;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/90 backdrop-blur-md flex items-center justify-center p-4">
      <AnimatePresence>
        {!showCelebrate ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="bg-white rounded-[32px] p-6 w-full max-w-sm border border-slate-100 shadow-2xl relative overflow-hidden text-center"
          >
            {/* Soft decorative visual background */}
            <div className="absolute -left-10 -top-10 w-24 h-24 rounded-full bg-blue-50 opacity-50 Blur-xl" />
            
            {/* Top Close */}
            <div className="flex justify-between items-center mb-4">
              <span className="text-xs bg-slate-100 text-slate-500 rounded-full font-bold px-3 py-1 flex items-center gap-1">
                ⏱️ 计时学习钟 · {habit.name}
              </span>
              <button
                onClick={onClose}
                className="p-1.5 hover:bg-slate-50 text-slate-400 hover:text-slate-600 rounded-full transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {/* Habit visual info */}
            <div className="space-y-1 mb-5">
              <span className="text-4xl inline-block mb-1 animate-bounce" style={{ animationDuration: "3s" }}>
                {habit.icon}
              </span>
              <h3 className="text-lg font-black text-slate-800 tracking-tight">
                正在认真做：<span style={{ color: habit.color }}>{habit.name}</span>
              </h3>
              <p className="text-[10px] text-slate-400 font-bold tracking-widest uppercase">
                打卡即可赚取 ⭐ {habit.points} 颗表现星星
              </p>
            </div>

            {/* Circular Countdown Progress Ring */}
            <div className="relative w-48 h-48 mx-auto my-4 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                {/* Track Circle */}
                <circle
                  cx="96"
                  cy="96"
                  r={radius}
                  className="stroke-slate-100"
                  strokeWidth="10"
                  fill="transparent"
                />
                {/* Active Circle Indicator with smooth gradient */}
                <circle
                  cx="96"
                  cy="96"
                  r={radius}
                  stroke={habit.color}
                  strokeWidth="10"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="transparent"
                  className="transition-all duration-300"
                />
              </svg>

              {/* Big central countdown time */}
              <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-black font-mono tracking-tight text-slate-800">
                  {formatTime(timeLeft)}
                </span>
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                  {isRunning ? "坚持中..." : "已暂停"}
                </span>
              </div>
            </div>

            {/* Encourage Bubble advice */}
            <div className="bg-slate-50 rounded-2xl p-2.5 border border-slate-100 text-[11px] text-slate-500 font-medium mb-5">
              {isRunning ? (
                <span className="text-emerald-600 flex items-center justify-center gap-1 animate-pulse">
                  🌱 棒棒哒！小主人正在全力以赴坚持自律哦！
                </span>
              ) : (
                <span className="text-slate-500">
                  🍃 准备好了吗？点击播放按钮开启自律计时。
                </span>
              )}
            </div>

            {/* Action control bar */}
            <div className="flex justify-center items-center gap-4">
              <button
                onClick={handleReset}
                className="p-3 bg-slate-50 border border-slate-200 text-slate-500 rounded-2xl hover:bg-slate-100 active:scale-95 transition-all"
                title="重新计时"
              >
                <RotateCcw size={16} />
              </button>

              <button
                onClick={handleTogglePlay}
                className="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-bold shadow-lg shadow-blue-100 active:scale-95 transition-all"
                style={{ backgroundColor: habit.color }}
              >
                {isRunning ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-1" />}
              </button>

              <button
                onClick={() => handleComplete(false)}
                className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-2xl hover:bg-emerald-100 active:scale-95 transition-all"
                title="提前完成今日打卡"
              >
                <CheckSquare size={16} />
              </button>
            </div>
          </motion.div>
        ) : (
          /* ================== CELEBRATE POP-UP MODAL ================== */
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[36px] p-6 w-full max-w-sm text-center shadow-2xl relative overflow-hidden"
          >
            {/* Sparkles, trophy, stars shower */}
            <div className="absolute inset-0 pointer-events-none opacity-20">
              <div className="absolute top-10 left-10 text-amber-400 rotate-12">⭐</div>
              <div className="absolute bottom-10 right-10 text-amber-450 -rotate-12">✨</div>
              <div className="absolute top-20 right-16 text-yellow-500 text-sm">✨</div>
              <div className="absolute bottom-20 left-16 text-amber-400 text-lg">💡</div>
            </div>

            <div className="space-y-4">
              <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mx-auto shadow-inner relative">
                <Trophy size={42} className="text-[#FFA000] animate-bounce" />
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
                  className="absolute inset-[2px] rounded-full border-2 border-dashed border-[#FFB300]/30"
                />
              </div>

              <div className="space-y-1">
                <h3 className="text-xl font-extrabold text-slate-800">
                  🎉 太棒了，打卡守护成功！
                </h3>
                <p className="text-xs text-slate-500">
                  今天的 <strong style={{ color: habit.color }}>{habit.name}</strong> 习惯任务完成了！
                </p>
              </div>

              {/* Reward Star Badge */}
              <div className="bg-amber-50 border border-amber-100 py-3.5 px-4 rounded-3xl mx-6 flex justify-between items-center text-left">
                <div>
                  <p className="text-[10px] text-amber-700 font-extrabold uppercase tracking-wider">
                    自律模范生成长勋章
                  </p>
                  <p className="text-xs font-bold text-slate-700 mt-0.5">
                    获得行为星星奖励值
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0 bg-white/70 backdrop-blur-xs py-1.5 px-3 rounded-2xl shadow-2xs border border-amber-200">
                  <span className="text-lg font-black font-mono text-amber-600">
                    +{habit.points}
                  </span>
                  <Star size={16} fill="#FFB300" className="text-[#FFA000]" />
                </div>
              </div>

              <button
                onClick={handleCloseAfterCelebrate}
                className="w-full bg-[#1E88E5] hover:bg-[#1565C0] text-white text-xs font-extrabold py-3 rounded-2xl shadow-md active:scale-95 transition-all mt-4"
              >
                收下星星收益 🌟
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
