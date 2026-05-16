import { useState } from 'react';
import { Play, Pause, RotateCcw, SkipForward, Coffee, Brain, Music } from 'lucide-react';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import { usePomodoroStore } from '../stores/pomodoroStore';
import { useTaskStore } from '../stores/taskStore';
import { formatTime, formatMinutes } from '../utils/formatTime';
import { triggerConfetti } from '../utils/achievements';
import { motion } from 'framer-motion';

export default function Pomodoro() {
  const {
    status, currentType, timeRemaining, totalTime,
    completedPomodoros, todayPomodoros, todayFocusMinutes,
    startTimer, pauseTimer, resumeTimer, resetTimer, skipTimer,
    settings, sessionTaskId, setSessionTask,
    setSettings,
  } = usePomodoroStore();
  const { tasks } = useTaskStore();

  const [showSettings, setShowSettings] = useState(false);
  const [localSettings, setLocalSettings] = useState(settings);

  const progress = totalTime > 0 ? ((totalTime - timeRemaining) / totalTime) * 100 : 0;
  const isFocus = currentType === 'focus';
  const isRunning = status === 'running';
  const isPaused = status === 'paused';
  const isIdle = status === 'idle';

  const timerColor = isFocus ? '#EF4444' : '#10B981';
  const timerBg = isFocus ? 'rgba(239, 68, 68, 0.08)' : 'rgba(16, 185, 129, 0.08)';

  const inProgressTasks = tasks.filter(t => t.status === 'in-progress');
  const todoTasks = tasks.filter(t => t.status === 'todo');

  const handleSaveSettings = () => {
    setSettings(localSettings);
    setShowSettings(false);
  };

  const pulseAnimation = isRunning && isFocus ? 'animate-pulse' : '';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="text-center mb-2">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">番茄钟</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          今日已完成 {todayPomodoros} 个番茄 · 专注 {formatMinutes(todayFocusMinutes)}
        </p>
      </div>

      {/* Timer circle */}
      <div className="card p-8 lg:p-12 flex flex-col items-center">
        {/* Type selector */}
        <div className="flex items-center gap-2 mb-8 bg-gray-100 dark:bg-gray-800 rounded-2xl p-1">
          {['focus', 'shortBreak', 'longBreak'].map((type) => (
            <button
              key={type}
              onClick={() => {
                if (isRunning || isPaused) return;
                const s = usePomodoroStore.getState();
                s.resetTimer();
                usePomodoroStore.setState({ currentType: type as any });
                const mins = type === 'focus' ? settings.focusMinutes
                  : type === 'shortBreak' ? settings.shortBreakMinutes
                  : settings.longBreakMinutes;
                usePomodoroStore.setState({
                  timeRemaining: mins * 60,
                  totalTime: mins * 60,
                });
              }}
              className={`px-6 py-2 rounded-xl text-sm font-medium transition-all ${
                currentType === type
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              {type === 'focus' ? '专注' : type === 'shortBreak' ? '短休' : '长休'}
            </button>
          ))}
        </div>

        {/* Main timer */}
        <motion.div
          className={`relative w-64 h-64 lg:w-80 lg:h-80 mb-8 ${pulseAnimation}`}
          animate={isRunning ? { scale: [1, 1.02, 1] } : {}}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <div
            className="absolute inset-0 rounded-full blur-2xl opacity-30"
            style={{ backgroundColor: timerColor }}
          />
          <CircularProgressbar
            value={progress}
            text={formatTime(timeRemaining)}
            styles={buildStyles({
              textSize: '22px',
              pathColor: timerColor,
              textColor: timerColor,
              trailColor: 'rgba(156, 163, 175, 0.1)',
              pathTransition: 'none',
              strokeLinecap: 'round',
            })}
          />
        </motion.div>

        {/* Controls */}
        <div className="flex items-center gap-4 mb-6">
          {isIdle && (
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={startTimer}
              className="w-16 h-16 rounded-full bg-gradient-to-br from-tomato-500 to-tomato-600 text-white flex items-center justify-center hover:shadow-xl hover:shadow-tomato-500/30 transition-all"
            >
              <Play size={28} fill="white" />
            </motion.button>
          )}
          {isRunning && (
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={pauseTimer}
              className="w-16 h-16 rounded-full bg-amber-500 text-white flex items-center justify-center hover:shadow-xl hover:shadow-amber-500/30 transition-all"
            >
              <Pause size={28} />
            </motion.button>
          )}
          {isPaused && (
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={resumeTimer}
              className="w-16 h-16 rounded-full bg-mint-500 text-white flex items-center justify-center hover:shadow-xl hover:shadow-mint-500/30 transition-all"
            >
              <Play size={28} fill="white" />
            </motion.button>
          )}

          <button
            onClick={resetTimer}
            className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 flex items-center justify-center hover:bg-gray-300 dark:hover:bg-gray-600 transition-all"
            title="重置"
          >
            <RotateCcw size={20} />
          </button>
          <button
            onClick={skipTimer}
            className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 flex items-center justify-center hover:bg-gray-300 dark:hover:bg-gray-600 transition-all"
            title="跳过"
          >
            <SkipForward size={20} />
          </button>
        </div>

        {/* Status text */}
        <div className="text-center">
          <p className="text-lg font-semibold" style={{ color: timerColor }}>
            {isIdle ? '准备开始' : isRunning ? '进行中...' : isPaused ? '已暂停' : '已完成'}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {isFocus ? `番茄 #${completedPomodoros + 1}` : '休息时间'}
            {!isFocus && ` · ${currentType === 'longBreak' ? '长休息' : '短休息'}`}
          </p>
        </div>
      </div>

      {/* Session task selector + mini task list */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Link task */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Brain size={20} className="text-primary-500" />
            关联任务
          </h3>
          <select
            value={sessionTaskId || ''}
            onChange={(e) => setSessionTask(e.target.value || null)}
            className="input-field"
          >
            <option value="">选择当前正在做的任务...</option>
            {[...inProgressTasks, ...todoTasks].slice(0, 15).map(t => (
              <option key={t._id} value={t._id}>
                {t.priority === 'high' ? '🔴 ' : t.priority === 'medium' ? '🟡 ' : '🟢 '}
                {t.title}
              </option>
            ))}
          </select>
          {sessionTaskId && (
            <p className="text-sm text-mint-500 mt-2">
              已关联任务，完成后将自动记录番茄数
            </p>
          )}
        </div>

        {/* Quick settings */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Music size={20} className="text-primary-500" />
            快速设置
          </h3>
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="text-sm text-primary-500 hover:text-primary-600 mb-4"
          >
            {showSettings ? '收起设置' : '展开设置'}
          </button>

          {showSettings && (
            <div className="space-y-4">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">专注时长 (分钟)</label>
                <input
                  type="range"
                  min="5"
                  max="60"
                  value={localSettings.focusMinutes}
                  onChange={(e) => setLocalSettings({ ...localSettings, focusMinutes: parseInt(e.target.value) })}
                  className="w-full accent-primary-500"
                />
                <span className="text-sm font-mono">{localSettings.focusMinutes} 分钟</span>
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">短休息时长 (分钟)</label>
                <input
                  type="range"
                  min="1"
                  max="20"
                  value={localSettings.shortBreakMinutes}
                  onChange={(e) => setLocalSettings({ ...localSettings, shortBreakMinutes: parseInt(e.target.value) })}
                  className="w-full accent-mint-500"
                />
                <span className="text-sm font-mono">{localSettings.shortBreakMinutes} 分钟</span>
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">长休息时长 (分钟)</label>
                <input
                  type="range"
                  min="5"
                  max="45"
                  value={localSettings.longBreakMinutes}
                  onChange={(e) => setLocalSettings({ ...localSettings, longBreakMinutes: parseInt(e.target.value) })}
                  className="w-full accent-mint-500"
                />
                <span className="text-sm font-mono">{localSettings.longBreakMinutes} 分钟</span>
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">长休息间隔 (番茄数)</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={localSettings.longBreakInterval}
                  onChange={(e) => setLocalSettings({ ...localSettings, longBreakInterval: parseInt(e.target.value) })}
                  className="input-field w-24"
                />
              </div>
              <button onClick={handleSaveSettings} className="btn-primary w-full mt-2">
                保存设置
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Pomodoro stats */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">番茄钟统计</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="text-center p-4 rounded-2xl" style={{ backgroundColor: timerBg }}>
            <div className="text-2xl font-bold" style={{ color: timerColor }}>{todayPomodoros}</div>
            <div className="text-xs text-gray-500 mt-1">今日番茄</div>
          </div>
          <div className="text-center p-4 rounded-2xl bg-gray-50 dark:bg-gray-800">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">{formatMinutes(todayFocusMinutes)}</div>
            <div className="text-xs text-gray-500 mt-1">今日专注</div>
          </div>
          <div className="text-center p-4 rounded-2xl bg-gray-50 dark:bg-gray-800">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {settings.focusMinutes}'/{settings.shortBreakMinutes}'
            </div>
            <div className="text-xs text-gray-500 mt-1">专注/休息</div>
          </div>
          <div className="text-center p-4 rounded-2xl bg-gray-50 dark:bg-gray-800">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">{completedPomodoros}</div>
            <div className="text-xs text-gray-500 mt-1">本轮番茄</div>
          </div>
        </div>
      </div>
    </div>
  );
}
