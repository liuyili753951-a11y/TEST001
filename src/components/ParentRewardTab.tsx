import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ShieldCheck, Sparkles, Key, Lock, Plus, Trash2, Award, Zap, Check, Smile, Star } from "lucide-react";
import { RewardItem, ParentSettings, Habit } from "../types";

interface ParentRewardTabProps {
  rewards: RewardItem[];
  userStars: number;
  parentSettings: ParentSettings;
  habits: Habit[];
  onRedeemReward: (id: string) => void;
  onAddReward: (reward: Omit<RewardItem, "id" | "count">) => void;
  onDeleteReward: (id: string) => void;
  onUpdateParentSettings: (settings: ParentSettings) => void;
  onAddBonusStars: (stars: number, reason: string) => void;
  onAddHabit: (habit: Omit<Habit, "id" | "history" | "streak" | "totalDays" | "lastCheckIn">) => void;
  onDeleteHabit: (id: string) => void;
}

export function ParentRewardTab({
  rewards,
  userStars,
  parentSettings,
  habits,
  onRedeemReward,
  onAddReward,
  onDeleteReward,
  onUpdateParentSettings,
  onAddBonusStars,
  onAddHabit,
  onDeleteHabit
}: ParentRewardTabProps) {
  const [isAdminMode, setIsAdminMode] = useState(parentSettings.isParentVerified);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState(false);

  // Rewards Form States
  const [rewardTitle, setRewardTitle] = useState("");
  const [rewardPoints, setRewardPoints] = useState(20);
  const [rewardIcon, setRewardIcon] = useState("🎮");
  const [rewardDesc, setRewardDesc] = useState("");

  // Habit Custom Form States
  const [showHabitForm, setShowHabitForm] = useState(false);
  const [newHabitName, setNewHabitName] = useState("");
  const [newHabitIcon, setNewHabitIcon] = useState("📚");
  const [newHabitColor, setNewHabitColor] = useState("#9C27B0");
  const [newHabitBg, setNewHabitBg] = useState("#F3E5F5");
  const [newHabitPoints, setNewHabitPoints] = useState(10);
  const [newHabitDuration, setNewHabitDuration] = useState(15);
  const [newHabitCategory, setNewHabitCategory] = useState<"学习" | "生活" | "健康" | "日常">("学习");

  // Bonus stars state
  const [bonusStars, setBonusStars] = useState(5);
  const [bonusReason, setBonusReason] = useState("");

  const handleVerifyPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === "1234") {
      setIsAdminMode(true);
      setPinError(false);
      onUpdateParentSettings({ ...parentSettings, isParentVerified: true });
    } else {
      setPinError(true);
      setPinInput("");
    }
  };

  const handleExitParent = () => {
    setIsAdminMode(false);
    onUpdateParentSettings({ ...parentSettings, isParentVerified: false });
  };

  const handleAddRewardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rewardTitle.trim() || !rewardDesc.trim()) return;

    onAddReward({
      title: rewardTitle,
      points: Number(rewardPoints),
      icon: rewardIcon,
      description: rewardDesc
    });

    setRewardTitle("");
    setRewardDesc("");
    setRewardPoints(20);
  };

  const handleAddHabitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitName.trim()) return;

    onAddHabit({
      name: newHabitName,
      icon: newHabitIcon,
      color: newHabitColor,
      bgColor: newHabitBg,
      points: Number(newHabitPoints),
      targetDays: 21,
      timerDuration: Number(newHabitDuration),
      category: newHabitCategory
    });

    setNewHabitName("");
    setShowHabitForm(false);
  };

  const colors = [
    { text: "#9C27B0", bg: "#F3E5F5" }, // Purple
    { text: "#4CAF50", bg: "#E8F5E9" }, // Green
    { text: "#E53935", bg: "#FFEBEE" }, // Red
    { text: "#1E88E5", bg: "#E3F2FD" }, // Blue
    { text: "#E65100", bg: "#FFF3E0" }, // Orange
    { text: "#00ACC1", bg: "#E0F7FA" }  // Cyan
  ];

  return (
    <div className="px-4 py-3 space-y-4 max-w-md mx-auto bg-slate-50 min-h-screen pb-24 text-slate-800">
      
      {/* Star points view screen */}
      <div className="bg-gradient-to-r from-amber-400 to-orange-500 rounded-3xl p-5 text-white shadow-md relative overflow-hidden flex justify-between items-center">
        <div className="absolute right-[-10px] bottom-[-20px] opacity-15">
          <Award size={150} fill="currentColor" />
        </div>
        
        <div className="space-y-1 relative z-10">
          <div className="text-xs font-bold text-amber-50 uppercase tracking-widest">
            我的学习兑换星星金库
          </div>
          <div className="flex items-center gap-1">
            <span className="text-4xl font-extrabold tracking-tight font-mono">{userStars}</span>
            <span className="text-xl">⭐</span>
          </div>
          <div className="text-[10px] text-amber-100 font-medium">
            通过每天坚持打卡、按时完成学习日程来赚取更多星星吧！
          </div>
        </div>

        {/* Action Toggle Parent Mode */}
        {isAdminMode ? (
          <button
            onClick={handleExitParent}
            className="bg-red-600/90 hover:bg-red-700 hover:text-white px-3 py-1.5 rounded-full text-[10px] font-extrabold border border-red-400 flex items-center gap-1 z-10 transition-colors shrink-0"
          >
            <ShieldCheck size={11} />
            退出家长守护
          </button>
        ) : (
          <button
            onClick={() => {
              setPinInput("");
              setPinError(false);
            }}
            className="bg-white/20 hover:bg-white/30 text-white px-3 py-1.5 rounded-full text-[10px] font-extrabold border border-white/45 flex items-center gap-1 z-10 transition-all shrink-0"
          >
            <Key size={11} />
            家长守护端
          </button>
        )}
      </div>

      {/* Admin Unlock Area or Reward List */}
      {!isAdminMode ? (
        /* ================== CHILD / REWARD STORE INTERFACE ================== */
        <div className="space-y-4">
          <div className="flex justify-between items-center px-1">
            <h3 className="font-extrabold text-sm text-slate-700 flex items-center gap-1.5">
              🛍️ 星光商品兑换商店
            </h3>
            <span className="text-xs text-slate-400">凭星星兑换心愿道具</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {rewards.map((reward) => {
              const canAfford = userStars >= reward.points;

              return (
                <div
                  key={reward.id}
                  className="bg-white rounded-2xl p-3 border border-slate-100 shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="text-3xl p-1 bg-amber-50/45 w-11 h-11 rounded-xl flex items-center justify-center">
                      {reward.icon}
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-slate-800 line-clamp-1">{reward.title}</h4>
                      <p className="text-[10px] text-slate-400 line-clamp-2 mt-0.5 leading-snug">
                        {reward.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex justify-between items-center pt-2 border-t border-slate-50 gap-1.5">
                    <span className="text-[11px] font-bold text-amber-600 flex items-center shrink-0">
                      ⭐ {reward.points}
                    </span>

                    <button
                      onClick={() => onRedeemReward(reward.id)}
                      disabled={!canAfford}
                      className={`text-[10px] font-extrabold px-3 py-1.5 rounded-xl transition-all ${
                        canAfford
                          ? "bg-amber-400 text-slate-800 hover:bg-amber-500 active:scale-95 shadow-xs cursor-pointer"
                          : "bg-slate-100 text-slate-350 cursor-not-allowed"
                      }`}
                    >
                      兑换
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick instructions */}
          <div className="bg-amber-50 rounded-2xl p-3 border border-amber-100 text-left text-[11px] text-amber-800 flex gap-2.5 items-start">
            <span className="text-lg">📢</span>
            <div>
              <p className="font-bold">小朋友，想兑换更多大礼吗？</p>
              <p className="mt-0.5 text-amber-700 leading-normal">
                星星都是你用汗水和坚持换来的哦！每次兑换后，记得拉上爸爸妈妈，给他们看兑换成功的券，让他们帮你安排兑现吧！
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* ================== PARENT SUPERVISER INTERFACE ================== */
        <div className="space-y-4">
          <div className="p-3 bg-teal-50 border border-teal-200 rounded-2xl text-teal-800 flex items-center gap-2">
            <span className="text-xl">🛡️</span>
            <div>
              <p className="text-xs font-bold">已进入家长守护后台模式</p>
              <p className="text-[9px] text-teal-600 mt-0.5 leading-none">
                在这里，作为大督导家长，您可以增减打卡习惯、向小朋友派发/回收星星、添加兑换奖品。
              </p>
            </div>
          </div>

          {/* Parents: Quick Stars Manager */}
          <div className="bg-white rounded-3xl p-4 border border-slate-100 shadow-2xs space-y-3">
            <h4 className="text-xs font-extrabold text-slate-700 flex items-center gap-1">
              ✨ 派发表现红花星星奖励
            </h4>

            <div className="flex gap-2">
              <input
                type="number"
                min="1"
                max="100"
                value={bonusStars}
                onChange={(e) => setBonusStars(Number(e.target.value))}
                className="w-16 text-xs bg-slate-50 border border-slate-200 rounded-xl p-2 font-bold focus:outline-hidden focus:border-teal-400 text-center font-mono"
              />
              <input
                type="text"
                placeholder="例如：今天整理玩具很乖、考了100分..."
                value={bonusReason}
                onChange={(e) => setBonusReason(e.target.value)}
                className="flex-1 text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 p-2 focus:outline-hidden focus:border-teal-400"
              />
              <button
                onClick={() => {
                  if (!bonusReason.trim()) return alert("请先填写奖惩原因哦");
                  onAddBonusStars(bonusStars, bonusReason);
                  setBonusReason("");
                }}
                className="bg-teal-600 text-white text-[11px] font-bold px-3 py-2 rounded-xl hover:bg-teal-700 transition-colors"
              >
                奖励星星
              </button>
            </div>
          </div>

          {/* Habit Manager Section */}
          <div className="bg-white rounded-3xl p-4 border border-slate-100 shadow-2xs space-y-4">
            <div className="flex justify-between items-center">
              <h4 className="text-xs font-extrabold text-slate-700 flex items-center gap-1">
                🖋️ 小朋友守护习惯清单 ({habits.length})
              </h4>
              <button
                onClick={() => setShowHabitForm(!showHabitForm)}
                className="text-xs text-blue-600 font-bold flex items-center gap-1"
              >
                {showHabitForm ? "收起" : "添加定制习惯"} <Plus size={12} />
              </button>
            </div>

            {/* Custom Habit Form Panel */}
            <AnimatePresence>
              {showHabitForm && (
                <motion.form
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  onSubmit={handleAddHabitSubmit}
                  className="bg-slate-50 p-3 rounded-2xl space-y-3 border border-slate-100 overflow-hidden"
                >
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] text-slate-400 font-bold mb-1">习惯名称</label>
                      <input
                        type="text"
                        required
                        placeholder="例如：每天看书"
                        value={newHabitName}
                        onChange={(e) => setNewHabitName(e.target.value)}
                        className="w-full text-xs bg-white border border-slate-200 rounded-xl p-2 focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 font-bold mb-1">单次计时(分钟)</label>
                      <input
                        type="number"
                        min="1"
                        max="180"
                        value={newHabitDuration}
                        onChange={(e) => setNewHabitDuration(Number(e.target.value))}
                        className="w-full text-xs bg-white border border-slate-200 rounded-xl p-2 focus:outline-hidden font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[10px] text-slate-400 font-bold mb-1">完成星星奖励</label>
                      <input
                        type="number"
                        min="1"
                        value={newHabitPoints}
                        onChange={(e) => setNewHabitPoints(Number(e.target.value))}
                        className="w-full text-xs bg-white border border-slate-200 rounded-xl p-2 focus:outline-hidden font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 font-bold mb-1">图标/Emoji</label>
                      <select
                        value={newHabitIcon}
                        onChange={(e) => setNewHabitIcon(e.target.value)}
                        className="w-full text-xs bg-white border border-slate-200 rounded-xl p-2 focus:outline-hidden"
                      >
                        <option value="📚">📚 读书</option>
                        <option value="🖌️">🖌️ 书法</option>
                        <option value="🎻">🎻 乐器</option>
                        <option value="💧">💧 喝水</option>
                        <option value="💊">💊 药物</option>
                        <option value="🏃">🏃 运动</option>
                        <option value="🧹">🧹 整理</option>
                        <option value="🧴">🧴 洗漱</option>
                        <option value="🌙">🌙 早睡</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 font-bold mb-1">习惯归类</label>
                      <select
                        value={newHabitCategory}
                        onChange={(e) => setNewHabitCategory(e.target.value as any)}
                        className="w-full text-xs bg-white border border-slate-200 rounded-xl p-2 focus:outline-hidden"
                      >
                        <option value="学习">学习</option>
                        <option value="生活">生活</option>
                        <option value="健康">健康</option>
                        <option value="日常">日常</option>
                      </select>
                    </div>
                  </div>

                  {/* Colors selectors */}
                  <div>
                    <label className="block text-[10px] text-slate-400 font-bold mb-1">UI配色方案</label>
                    <div className="flex gap-2">
                      {colors.map((c, i) => {
                        const isSelect = newHabitColor === c.text;
                        return (
                          <button
                            key={i}
                            type="button"
                            onClick={() => {
                              setNewHabitColor(c.text);
                              setNewHabitBg(c.bg);
                            }}
                            className={`w-6 h-6 rounded-full border-2 transition-all ${
                              isSelect ? "border-slate-800 scale-110" : "border-white"
                            }`}
                            style={{ backgroundColor: c.text }}
                          />
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-[#1E88E5] text-white text-xs font-bold py-2 rounded-xl hover:bg-blue-700 transition-colors mt-1"
                  >
                    确认创建定制化习惯
                  </button>
                </motion.form>
              )}
            </AnimatePresence>

            {/* List Active habits to control deletes */}
            <div className="space-y-1.5 max-h-[220px] overflow-y-auto">
              {habits.map((h) => (
                <div key={h.id} className="flex justify-between items-center p-2 rounded-xl bg-slate-50 border border-slate-100/50">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{h.icon}</span>
                    <span className="text-xs font-bold text-slate-700">{h.name}</span>
                    <span className="bg-slate-200 text-[9px] text-slate-500 px-1.5 rounded-full">{h.category}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-amber-600 font-mono">⭐ {h.points}</span>
                    <button
                      onClick={() => onDeleteHabit(h.id)}
                      className="p-1 text-red-500 hover:bg-red-50 rounded-lg"
                      title="删除整个习惯"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Rewards Editor Shelf */}
          <div className="bg-white rounded-3xl p-4 border border-slate-100 shadow-2xs space-y-3">
            <h4 className="text-xs font-extrabold text-slate-700 flex items-center gap-1">
              🔧 奖品兑换商品架编辑管理
            </h4>

            <form onSubmit={handleAddRewardSubmit} className="space-y-3 bg-slate-50 p-3 rounded-2xl border border-slate-100">
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  placeholder="奖品大名, 如: 肯德基全家餐"
                  value={rewardTitle}
                  onChange={(e) => setRewardTitle(e.target.value)}
                  className="flex-1 text-xs bg-white border border-slate-200 rounded-xl p-2 focus:outline-hidden"
                />
                <select
                  value={rewardIcon}
                  onChange={(e) => setRewardIcon(e.target.value)}
                  className="w-16 text-xs bg-white border border-slate-200 rounded-xl p-2"
                >
                  <option value="🎮">🎮 游戏</option>
                  <option value="🍦">🍦 冰淇淋</option>
                  <option value="🎡">🎡 乐园</option>
                  <option value="🧱">🧱 玩具</option>
                  <option value="🍗">🍗 汉堡</option>
                  <option value="🚴">🚴 小单车</option>
                  <option value="🧸">🧸 玩偶</option>
                </select>
              </div>

              <div className="flex gap-2 items-center">
                <input
                  type="number"
                  min="5"
                  max="1000"
                  required
                  value={rewardPoints}
                  onChange={(e) => setRewardPoints(Number(e.target.value))}
                  className="w-20 text-xs bg-white border border-slate-200 rounded-xl p-2 font-bold font-mono focus:outline-hidden"
                  placeholder="消耗星数"
                />
                <span className="text-xs text-slate-400 font-bold">个星星才可以兑换！</span>
              </div>

              <input
                type="text"
                required
                placeholder="奖品契约说明, 给乖宝宝加油打气"
                value={rewardDesc}
                onChange={(e) => setRewardDesc(e.target.value)}
                className="w-full text-xs bg-white border border-slate-200 rounded-xl p-2"
              />

              <button
                type="submit"
                className="w-full bg-teal-600 hover:bg-teal-700 text-white text-xs font-extrabold py-2 rounded-xl transition-all"
              >
                架上添加该奖品
              </button>
            </form>

            <div className="space-y-2">
              {rewards.map((r) => (
                <div key={r.id} className="flex justify-between items-center p-2 rounded-xl border border-slate-100 hover:bg-slate-55 transition-colors">
                  <div className="flex items-center gap-2">
                    <span className="text-xl bg-slate-50 p-1 rounded-lg">{r.icon}</span>
                    <div>
                      <p className="text-xs font-bold text-slate-700">{r.title}</p>
                      <p className="text-[9px] text-slate-400">{r.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-amber-600 font-mono">{r.points}⭐</span>
                    <button
                      onClick={() => onDeleteReward(r.id)}
                      className="p-1 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Parental unlock Modal with clean pin block */}
      {!isAdminMode && pinInput !== null && (
        <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-2xs mt-4">
          <h4 className="text-xs font-extrabold text-slate-700 mb-2 flex items-center gap-1">
            <Lock size={12} className="text-red-400" /> 督导家长锁验证
          </h4>
          <p className="text-[10px] text-slate-400 mb-3 leading-normal">
            为防止小朋友调皮乱改星星或添加不合理的打卡记录，修改家长后台操作必须要输入家长PIN密码。<strong>预设密码为: 1234</strong>
          </p>

          <form onSubmit={handleVerifyPin} className="flex gap-2">
            <input
              type="password"
              maxLength={4}
              placeholder="请输入您在后台的4位家长锁 PIN 码"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              className="flex-1 text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:outline-hidden font-mono tracking-widest text-center"
            />
            <button
              type="submit"
              className="bg-slate-800 text-white hover:bg-slate-900 text-xs font-bold px-4 py-2 rounded-xl transition-colors shrink-0"
            >
              验证解锁
            </button>
          </form>

          {pinError && (
            <p className="text-[10px] text-red-500 font-bold mt-1.5 flex items-center gap-1">
              ❌ 家长身份密码输入不正确，请向爸爸妈妈索要密码哦！
            </p>
          )}
        </div>
      )}
    </div>
  );
}
