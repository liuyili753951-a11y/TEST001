import React, { useState, useEffect } from "react";
import { TodayTab } from "./components/TodayTab";
import { ScheduleTab } from "./components/ScheduleTab";
import { ParentRewardTab } from "./components/ParentRewardTab";
import { HabitDetailModal } from "./components/HabitDetailModal";
import { HabitTimerModal } from "./components/HabitTimerModal";
import { INITIAL_HABITS, INITIAL_TASKS, INITIAL_REWARDS } from "./data";
import { Habit, Task, RewardItem, ParentSettings } from "./types";
import { Home, Calendar, Award, User, Sparkles, Smile, Trophy, Star, ShieldCheck, Heart, Volume2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  // Application general persistent states
  const [habits, setHabits] = useState<Habit[]>(() => {
    const saved = localStorage.getItem("kids_habits");
    return saved ? JSON.parse(saved) : INITIAL_HABITS;
  });

  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem("kids_tasks");
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });

  const [rewards, setRewards] = useState<RewardItem[]>(() => {
    const saved = localStorage.getItem("kids_rewards");
    return saved ? JSON.parse(saved) : INITIAL_REWARDS;
  });

  const [userStars, setUserStars] = useState<number>(() => {
    const saved = localStorage.getItem("kids_stars");
    // Start with 45 stars initial points so the kid is already incentivised!
    return saved ? Number(saved) : 45;
  });

  const [parentSettings, setParentSettings] = useState<ParentSettings>(() => {
    const saved = localStorage.getItem("kids_parent_settings");
    return saved ? JSON.parse(saved) : {
      pin: "1234",
      isParentVerified: false,
      parentApprovalRequired: false
    };
  });

  const [activeTab, setActiveTab] = useState<"today" | "schedule" | "do" | "goals" | "me">("today");

  // Modal / Overlays States
  const [selectedHabitDetail, setSelectedHabitDetail] = useState<Habit | null>(null);
  const [activeTimerHabit, setActiveTimerHabit] = useState<Habit | null>(null);
  const [showDoOverlay, setShowDoOverlay] = useState(false);
  const [starsNotification, setStarsNotification] = useState<{ amount: number; text: string } | null>(null);

  // Challenge of the day lists
  const [currentChallengeIdx, setCurrentChallengeIdx] = useState(0);
  const [isChallengeClaimed, setIsChallengeClaimed] = useState(false);

  const dailyChallenges = [
    { text: "今天独立把自己的学习桌和杂物整理得整整齐齐！", points: 15, icon: "🧹" },
    { text: "帮爸爸或妈妈洗一次碗、擦一次桌子表现孝心！", points: 10, icon: "🍽️" },
    { text: "给亲爱的长辈锤锤背 3 分钟，说一说暖心话！", points: 10, icon: "👴" },
    { text: "今天阅读非课外趣味科学画报/常识书 30 分钟！", points: 15, icon: "🌋" },
    { text: "在家里认真做眼保健操一次，保护好明亮大眼睛！", points: 8, icon: "👀" }
  ];

  // Save states immediately whenever changed
  useEffect(() => {
    localStorage.setItem("kids_habits", JSON.stringify(habits));
  }, [habits]);

  useEffect(() => {
    localStorage.setItem("kids_tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("kids_rewards", JSON.stringify(rewards));
  }, [rewards]);

  useEffect(() => {
    localStorage.setItem("kids_stars", String(userStars));
  }, [userStars]);

  useEffect(() => {
    localStorage.setItem("kids_parent_settings", JSON.stringify(parentSettings));
  }, [parentSettings]);

  // Audio helper context synthesizer
  const triggerBeep = (freq = 440, duration = 0.1) => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.start(audioCtx.currentTime);
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
      console.log("Audio warning ignored");
    }
  };

  // Trigger floating stars award banner
  const triggerStarsReward = (amount: number, reason: string) => {
    setUserStars(prev => Math.max(0, prev + amount));
    setStarsNotification({ amount, text: reason });
    triggerBeep(587.33, 0.35); // Key D5 point award beep
    setTimeout(() => {
      setStarsNotification(null);
    }, 4500);
  };

  // HABIT HANDLERS
  const handleCheckInHabit = (id: string) => {
    const todayStr = new Date().toISOString().split("T")[0];
    const updated = habits.map(h => {
      if (h.id === id) {
        const isAlreadyChecked = h.history.includes(todayStr);
        let nextHistory = [...h.history];
        let nextStreak = h.streak;
        let nextTotal = h.totalDays;

        if (isAlreadyChecked) {
          // Toggle off
          nextHistory = nextHistory.filter(d => d !== todayStr);
          nextTotal = Math.max(0, nextTotal - 1);
          nextStreak = Math.max(0, nextStreak - 1);
          // Deduct stars gently
          setUserStars(prev => Math.max(0, prev - h.points));
          triggerBeep(330, 0.2); // Low frequency for untoggle
        } else {
          // Check-in
          nextHistory.push(todayStr);
          nextTotal += 1;
          
          // Check if previously checked in yesterday to extend streak
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const yesterdayStr = yesterday.toISOString().split("T")[0];
          if (h.history.includes(yesterdayStr)) {
            nextStreak += 1;
          } else if (!h.history.includes(todayStr)) {
            nextStreak = 1;
          }
          
          // Reward stars
          triggerStarsReward(h.points, `完成《${h.name}》打卡记录`);
        }

        return {
          ...h,
          history: nextHistory,
          totalDays: nextTotal,
          streak: nextStreak,
          lastCheckIn: isAlreadyChecked ? "刚才取消" : "刚刚"
        };
      }
      return h;
    });

    setHabits(updated);
    // Sync to child linked active tasks if any
    const h = habits.find(hab => hab.id === id);
    if (h) {
      const isChecking = !h.history.includes(todayStr);
      setTasks(prevTasks => prevTasks.map(t => {
        if (t.title.includes(h.name) && t.date === todayStr) {
          return { ...t, completed: isChecking };
        }
        return t;
      }));
    }
  };

  const handleUpdateHabitHistory = (habitId: string, updatedHistory: string[]) => {
    setHabits(prev => prev.map(h => {
      if (h.id === habitId) {
        const diffCount = updatedHistory.length - h.history.length;
        if (diffCount > 0) {
          triggerStarsReward(h.points * diffCount, "补登记打卡奖励");
        } else if (diffCount < 0) {
          setUserStars(prevStars => Math.max(0, prevStars + (h.points * diffCount)));
        }
        return {
          ...h,
          history: updatedHistory,
          totalDays: updatedHistory.length,
          lastCheckIn: updatedHistory.length > 0 ? "刚刚修改" : "暂无"
        };
      }
      return h;
    }));
    // Sync object details live
    setTimeout(() => {
      const liveH = habits.find(x => x.id === habitId);
      if (liveH) {
        setSelectedHabitDetail({
          ...liveH,
          history: updatedHistory,
          totalDays: updatedHistory.length
        });
      }
    }, 50);
  };

  const handleAddCustomHabit = (newHabit: Omit<Habit, "id" | "history" | "streak" | "totalDays" | "lastCheckIn">) => {
    const id = `habit-custom-${Date.now()}`;
    const fresh: Habit = {
      ...newHabit,
      id,
      history: [],
      streak: 0,
      totalDays: 0,
      lastCheckIn: "暂无记录"
    };
    setHabits([fresh, ...habits]);
  };

  const handleDeleteHabit = (id: string) => {
    setHabits(habits.filter(h => h.id !== id));
  };


  // TASK SCHEDULE HANDLERS
  const handleToggleTask = (id: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === id) {
        const nextState = !t.completed;
        if (nextState) {
          triggerStarsReward(t.points, `按时完成日程【${t.title}】`);
        } else {
          setUserStars(p => Math.max(0, p - t.points));
          triggerBeep(330, 0.2);
        }
        return { ...t, completed: nextState };
      }
      return t;
    }));
  };

  const handleAddTask = (newTask: Omit<Task, "id" | "completed">) => {
    const id = `task-${Date.now()}`;
    const fresh: Task = {
      ...newTask,
      id,
      completed: false
    };
    setTasks([fresh, ...tasks]);
    triggerBeep(480, 0.15);
  };

  const handleDeleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };


  // REWARDS HANDLERS
  const handleRedeemReward = (id: string) => {
    const r = rewards.find(item => item.id === id);
    if (!r) return;
    if (userStars < r.points) {
      alert("宝贝，你的星星余额还不够兑换这个奖品哦，再加一把劲学习吧！💪");
      return;
    }

    // Spend stars
    setUserStars(prev => prev - r.points);
    setRewards(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, count: item.count + 1 };
      }
      return item;
    }));

    triggerBeep(880, 0.45); // High point success chime
    alert(`🎉 恭喜你兑换成功！\n获得：【${r.icon} ${r.title}】凭证一张！\n快拉爸爸妈妈来帮你兑现契约吧！🌻`);
  };

  const handleAddRewardOption = (newReward: Omit<RewardItem, "id" | "count">) => {
    const id = `reward-${Date.now()}`;
    const fresh: RewardItem = {
      ...newReward,
      id,
      count: 0
    };
    setRewards([fresh, ...rewards]);
  };

  const handleDeleteRewardOption = (id: string) => {
    setRewards(rewards.filter(r => r.id !== id));
  };


  // MASTER BONUS STARS HANDLERS
  const handleAddBonusStars = (starsAmount: number, reason: string) => {
    triggerStarsReward(starsAmount, `家长特殊星级奖励: ${reason}`);
  };


  // TIMER HANDLER COMPLETE
  const handleTimerCompleteProgress = (habitId: string, starsValue: number) => {
    const todayStr = new Date().toISOString().split("T")[0];
    
    setHabits(prev => prev.map(h => {
      if (h.id === habitId) {
        const hasChecked = h.history.includes(todayStr);
        let nextHistory = [...h.history];
        let nextTotal = h.totalDays;
        let nextStreak = h.streak;

        if (!hasChecked) {
          nextHistory.push(todayStr);
          nextTotal += 1;
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const yesterdayStr = yesterday.toISOString().split("T")[0];
          if (h.history.includes(yesterdayStr)) {
            nextStreak += 1;
          } else {
            nextStreak = 1;
          }
        }

        return {
          ...h,
          history: nextHistory,
          totalDays: nextTotal,
          streak: nextStreak,
          lastCheckIn: "计时打卡完毕"
        };
      }
      return h;
    }));

    // Auto mark daily companion schedule if matching
    const matchingHabit = habits.find(x => x.id === habitId);
    if (matchingHabit) {
      setTasks(prev => prev.map(t => {
        if (t.title.includes(matchingHabit.name) && t.date === todayStr) {
          return { ...t, completed: true };
        }
        return t;
      }));
    }

    // Award bonus for completion
    triggerStarsReward(starsValue, `自律计时器运转完成奖励`);
  };

  // Claim Daily Challenge
  const handleClaimChallenge = () => {
    if (isChallengeClaimed) return;
    setIsChallengeClaimed(true);
    const item = dailyChallenges[currentChallengeIdx];
    triggerStarsReward(item.points, `今日挑战特别奖励【${item.text}】`);
  };

  return (
    <div id="full-app-root" className="min-h-screen bg-slate-100 flex flex-col antialiased font-sans">
      
      {/* Top Banner indicating child mode vs supervisor active status */}
      <header className="bg-slate-800 text-white py-1 px-4 text-center text-[10px] font-bold tracking-widest flex items-center justify-center gap-2 relative z-40">
        <span className="flex h-2 w-2 relative">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
        </span>
        <span>🎈 小顽星成长守护空间 | 守护自律成长的每一步 👦👧</span>
      </header>

      {/* Floating stars congratulations balloon popup */}
      <AnimatePresence>
        {starsNotification && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.8 }}
            className="fixed top-12 left-1/2 transform -translate-x-1/2 z-50 bg-[#FFF59D] border-2 border-amber-300 text-slate-800 px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 w-80"
          >
            <div className="w-10 h-10 bg-[#FFD54F] rounded-full flex items-center justify-center text-xl shrink-0">
              🌟
            </div>
            <div>
              <div className="text-[10px] text-amber-800 font-extrabold uppercase tracking-wide">
                星星入库通知
              </div>
              <p className="text-xs font-bold leading-tight text-slate-700">
                {starsNotification.text}
              </p>
              <p className="text-amber-800 font-black text-sm mt-0.5">
                +{starsNotification.amount} 课业行为星星 ⭐
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Primary Tab content container screen layout */}
      <main className="flex-1 overflow-y-auto w-full max-w-md mx-auto bg-white relative shadow-md">
        {activeTab === "today" && (
          <TodayTab
            habits={habits}
            tasksCount={tasks.filter(t => t.date === new Date().toISOString().split("T")[0]).length}
            totalGoals={habits.length}
            onCheckIn={handleCheckInHabit}
            onOpenDetail={(habit) => setSelectedHabitDetail(habit)}
            onStartTimer={(habit) => setActiveTimerHabit(habit)}
            userStars={userStars}
          />
        )}

        {activeTab === "schedule" && (
          <ScheduleTab
            tasks={tasks}
            onToggleTask={handleToggleTask}
            onAddTask={handleAddTask}
            onDeleteTask={handleDeleteTask}
            userStars={userStars}
          />
        )}

        {(activeTab === "goals" || activeTab === "me") && (
          <ParentRewardTab
            rewards={rewards}
            userStars={userStars}
            parentSettings={parentSettings}
            habits={habits}
            onRedeemReward={handleRedeemReward}
            onAddReward={handleAddRewardOption}
            onDeleteReward={handleDeleteRewardOption}
            onUpdateParentSettings={setParentSettings}
            onAddBonusStars={handleAddBonusStars}
            onAddHabit={handleAddCustomHabit}
            onDeleteHabit={handleDeleteHabit}
          />
        )}
      </main>

      {/* Cute Interactive Do Button Modal Overlay */}
      <AnimatePresence>
        {showDoOverlay && (
          <div className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4">
            <div className="absolute inset-0" onClick={() => setShowDoOverlay(false)} />
            
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 40 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white rounded-[36px] p-6 w-full max-w-xs text-center shadow-2xl relative border-2 border-amber-300"
            >
              <div className="absolute right-4 top-4">
                <button
                  onClick={() => setShowDoOverlay(false)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-50 transition-colors"
                >
                  ✕
                </button>
              </div>

              <div className="w-16 h-16 bg-[#FFF9C4] rounded-full flex items-center justify-center mx-auto mb-3 border border-amber-200">
                <span className="text-3xl">🎯</span>
              </div>

              <h3 className="text-base font-black text-slate-800">
                ✨ 每日成长勋章大挑战 ✨
              </h3>
              <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-widest font-bold">
                每天完成一个挑战，多得星星礼包！
              </p>

              {/* Challenge card content */}
              <div className="bg-slate-50/50 hover:bg-slate-50 border-2 border-dashed border-amber-200 p-4 rounded-3xl my-4 text-center text-slate-600 relative overflow-hidden transition-colors">
                <div className="text-3xl mb-1.5">{dailyChallenges[currentChallengeIdx].icon}</div>
                <p className="text-[11px] font-bold text-slate-700 leading-relaxed">
                  {dailyChallenges[currentChallengeIdx].text}
                </p>
                <div className="text-xs text-amber-600 font-extrabold mt-2 flex justify-center items-center gap-1 font-mono">
                  挑战星星价值：⭐ +{dailyChallenges[currentChallengeIdx].points} 个
                </div>
              </div>

              <div className="space-y-2">
                <button
                  onClick={handleClaimChallenge}
                  disabled={isChallengeClaimed}
                  className={`w-full text-xs font-black py-3 rounded-2xl shadow-md active:scale-95 transition-all text-slate-800 ${
                    isChallengeClaimed
                      ? "bg-slate-100 text-slate-350 shadow-none cursor-not-allowed"
                      : "bg-[#FFF176] hover:bg-[#FDD835] cursor-pointer"
                  }`}
                >
                  {isChallengeClaimed ? "🎉 挑战已完成领赏" : "👍 我完成了，去领赏！"}
                </button>

                <button
                  onClick={() => {
                    setCurrentChallengeIdx((prev) => (prev + 1) % dailyChallenges.length);
                    setIsChallengeClaimed(false);
                    triggerBeep(600, 0.1);
                  }}
                  className="w-full text-[10px] font-bold text-blue-500 hover:text-blue-700 py-1"
                >
                  换一个挑战看看 🔄
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Bottom Global Navigation Bar - Matching Screen 1 & 3 layout perfectly */}
      <footer className="fixed bottom-0 left-0 right-0 h-18 bg-white border-t border-slate-150 z-40">
        <div className="max-w-md mx-auto h-full flex justify-around items-center px-2 relative">
          
          {/* Tab 1: 今天 */}
          <button
            id="tab-today"
            onClick={() => {
              setActiveTab("today");
              triggerBeep(440, 0.08);
            }}
            className="flex flex-col items-center gap-1 hover:text-slate-800"
          >
            <div className={`p-1.5 rounded-xl transition-all ${activeTab === "today" ? "text-amber-500" : "text-slate-400"}`}>
              <Home size={18} fill={activeTab === "today" ? "currentColor" : "none"} />
            </div>
            <span className={`text-[10px] font-bold tracking-wider ${activeTab === "today" ? "text-amber-600" : "text-slate-400"}`}>
              今天
            </span>
          </button>

          {/* Tab 2: 日程 */}
          <button
            id="tab-schedule"
            onClick={() => {
              setActiveTab("schedule");
              triggerBeep(440, 0.08);
            }}
            className="flex flex-col items-center gap-1 hover:text-slate-800 animate-none"
          >
            <div className={`p-1.5 rounded-xl transition-all ${activeTab === "schedule" ? "text-[#1E88E5]" : "text-slate-400"}`}>
              <Calendar size={18} fill={activeTab === "schedule" ? "currentColor" : "none"} />
            </div>
            <span className={`text-[10px] font-bold tracking-wider ${activeTab === "schedule" ? "text-[#1565C0]" : "text-slate-400"}`}>
              日程
            </span>
          </button>

          {/* Central tab Floating big DO button matching Screen 1 & 3 */}
          <div className="relative -top-4 w-15 h-15 flex justify-center items-center">
            <button
              id="tab-do"
              onClick={() => {
                setShowDoOverlay(true);
                triggerBeep(523.25, 0.15); // Note C5
              }}
              className="w-13 h-13 rounded-full bg-[#FFF176] border-4 border-white shadow-md flex flex-col justify-center items-center text-slate-800 font-black italic tracking-tighter hover:scale-105 active:scale-95 transition-all cursor-pointer select-none"
            >
              <span className="text-sm">Do</span>
            </button>
          </div>

          {/* Tab 3: 目标 (Reward Shop) */}
          <button
            id="tab-goals"
            onClick={() => {
              setActiveTab("goals");
              triggerBeep(440, 0.08);
            }}
            className="flex flex-col items-center gap-1 hover:text-slate-800"
          >
            <div className={`p-1.5 rounded-xl transition-all ${activeTab === "goals" ? "text-[#FFA000]" : "text-slate-400"}`}>
              <Award size={18} />
            </div>
            <span className={`text-[10px] font-bold tracking-wider ${activeTab === "goals" ? "text-[#FFA000]" : "text-slate-400"}`}>
              目标
            </span>
          </button>

          {/* Tab 4: 我 (Parents Lock & logs Center) */}
          <button
            id="tab-me"
            onClick={() => {
              setActiveTab("me");
              triggerBeep(440, 0.08);
            }}
            className="flex flex-col items-center gap-1 hover:text-slate-800"
          >
            <div className={`p-1.5 rounded-xl transition-all ${activeTab === "me" ? "text-teal-600" : "text-slate-400"}`}>
              <User size={18} />
            </div>
            <span className={`text-[10px] font-bold tracking-wider ${activeTab === "me" ? "text-teal-700" : "text-slate-400"}`}>
              我
            </span>
          </button>

        </div>
      </footer>

      {/* Habit Details Heatmap Calendar Overlay Modal View 2 */}
      <AnimatePresence>
        {selectedHabitDetail && (
          <HabitDetailModal
            habit={selectedHabitDetail}
            onClose={() => setSelectedHabitDetail(null)}
            onUpdateHistory={handleUpdateHabitHistory}
          />
        )}
      </AnimatePresence>

      {/* Active Stopwatch Study Timer Countdown Overlay Modal */}
      <AnimatePresence>
        {activeTimerHabit && (
          <HabitTimerModal
            habit={activeTimerHabit}
            onClose={() => setActiveTimerHabit(null)}
            onTimerComplete={handleTimerCompleteProgress}
          />
        )}
      </AnimatePresence>

    </div>
  );
}
