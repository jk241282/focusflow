import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Pause, RotateCcw, SkipForward, Target, CheckCircle2, Clock, Quote, TrendingUp, Plus } from 'lucide-react';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import { useTaskStore } from '../stores/taskStore';
import { usePomodoroStore } from '../stores/pomodoroStore';
import { useAuthStore } from '../stores/authStore';
import { formatTime, formatMinutes } from '../utils/formatTime';
import { formatDate, isOverdue } from '../utils/dateHelper';
import { triggerConfetti } from '../utils/achievements';
import { statsAPI } from '../services/api';
import { DailyQuote } from '../types';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const { tasks, fetchTasks, createTask, updateTaskStatus } = useTaskStore();
  const {
    status, currentType, timeRemaining, totalTime,
    completedPomodoros, todayPomodoros, todayFocusMinutes, todayTasks,
    startTimer, pauseTimer, resumeTimer, resetTimer, skipTimer,
    settings, sessionTaskId, setSessionTask,
  } = usePomodoroStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [quote, setQuote] = useState<DailyQuote | null>(null);
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [quickTitle, setQuickTitle] = useState('');

  useEffect(() => {
    fetchTasks();
    statsAPI.getQuote().then(({ data }) => setQuote(data)).catch(() => {});
  }, []);

  const progress = totalTime > 0 ? ((totalTime - timeRemaining) / totalTime) * 100 : 0;
  const isFocus = currentType === 'focus';
  const isRunning = status === 'running';
  const isPaused = status === 'paused';

  const todoTasks = tasks.filter(t => t.status === 'todo');
  const inProgressTasks = tasks.filter(t => t.status === 'in-progress');
  const todayTasksList = tasks.filter(t => {
    if (!t.dueDate || t.status === 'done') return false;
    const due = new Date(t.dueDate);
    const today = new Date();
    return due.toDateString() === today.toDateString();
  });

  const handleQuickAdd = async () => {
    if (!quickTitle.trim()) return;
    try {
      await createTask({ title: quickTitle.trim() });
      setQuickTitle('');
      setShowQuickAdd(false);
      toast.success('任务已添加');
    } catch {
      toast.error('添加失败');
    }
  };

  const handleCompleteTask = (id: string) => {
    updateTaskStatus(id, 'done');
    triggerConfetti();
    toast.success('任务完成！');
  };

  const timerColor = isFocus ? '#EF4444' : '#10B981';

  return (
    <div className="space-y-6">
      {/* Welcome row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">
            {new Date().getHours() < 12 ? '早上好' : new Date().getHours() < 18 ? '下午好' : '晚上好'}，{user?.name || '朋友'}
          </h1>
          {quote && (
            <p className="text-gray-500 dark:text-gray-400 mt-1 italic">
              "{quote.quote}" — {quote.author}
            </p>
          )}
        </div>
        <button
          onClick={() => setShowQuickAdd(true)}
          className="btn-primary flex items-center gap-2 self-start"
        >
          <Plus size={18} />
          <span>快速添加任务</span>
        </button>
      </div>

      {/* Quick add form */}
      {showQuickAdd && (
        <div className="card p-4 flex items-center gap-3">
          <input
            type="text"
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleQuickAdd()}
            className="input-field flex-1"
            placeholder="输入任务标题，按回车添加..."
            autoFocus
          />
          <button onClick={handleQuickAdd} className="btn-primary px-4 py-2">添加</button>
          <button onClick={() => setShowQuickAdd(false)} className="btn-secondary px-4 py-2">取消</button>
        </div>
      )}

      {/* Stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5 hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/pomodoro')}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-gray-500 dark:text-gray-400">今日番茄</span>
            <div className="w-8 h-8 rounded-xl bg-tomato-500/10 flex items-center justify-center">
              <Clock size={16} className="text-tomato-500" />
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{todayPomodoros}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">个番茄钟</div>
        </div>

        <div className="card p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-gray-500 dark:text-gray-400">专注时长</span>
            <div className="w-8 h-8 rounded-xl bg-deep-500/10 flex items-center justify-center">
              <Target size={16} className="text-deep-500" />
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{formatMinutes(todayFocusMinutes)}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">今日累计</div>
        </div>

        <div className="card p-5 hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/tasks/list')}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-gray-500 dark:text-gray-400">完成任务</span>
            <div className="w-8 h-8 rounded-xl bg-mint-500/10 flex items-center justify-center">
              <CheckCircle2 size={16} className="text-mint-500" />
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{todayTasks}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">今日已完成</div>
        </div>

        <div className="card p-5 hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/statistics')}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-gray-500 dark:text-gray-400">连续天数</span>
            <div className="w-8 h-8 rounded-xl bg-primary-500/10 flex items-center justify-center">
              <TrendingUp size={16} className="text-primary-500" />
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{completedPomodoros > 0 ? '1' : '0'}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">天</div>
        </div>
      </div>

      {/* Main content: Pomodoro timer + Task list */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Pomodoro Timer */}
        <div className="lg:col-span-1 card p-6 flex flex-col items-center">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 self-start">
            {isFocus ? '专注时间' : currentType === 'shortBreak' ? '短休息' : '长休息'}
          </h3>

          <div className="w-48 h-48 mb-6">
            <CircularProgressbar
              value={progress}
              text={formatTime(timeRemaining)}
              styles={buildStyles({
                textSize: '24px',
                pathColor: timerColor,
                textColor: timerColor,
                trailColor: 'rgba(156, 163, 175, 0.1)',
                pathTransition: 'none',
              })}
            />
          </div>

          <div className="flex items-center gap-3 mb-4">
            {!isRunning && !isPaused && (
              <button
                onClick={startTimer}
                className="w-14 h-14 rounded-full bg-tomato-500 text-white flex items-center justify-center hover:bg-tomato-600 active:scale-95 transition-all shadow-lg shadow-tomato-500/25"
              >
                <Play size={24} fill="white" />
              </button>
            )}
            {isRunning && (
              <button
                onClick={pauseTimer}
                className="w-14 h-14 rounded-full bg-amber-500 text-white flex items-center justify-center hover:bg-amber-600 active:scale-95 transition-all shadow-lg"
              >
                <Pause size={24} />
              </button>
            )}
            {isPaused && (
              <button
                onClick={resumeTimer}
                className="w-14 h-14 rounded-full bg-mint-500 text-white flex items-center justify-center hover:bg-mint-600 active:scale-95 transition-all shadow-lg"
              >
                <Play size={24} fill="white" />
              </button>
            )}
            <button
              onClick={resetTimer}
              className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 flex items-center justify-center hover:bg-gray-300 dark:hover:bg-gray-600 active:scale-95 transition-all"
            >
              <RotateCcw size={18} />
            </button>
            <button
              onClick={skipTimer}
              className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 flex items-center justify-center hover:bg-gray-300 dark:hover:bg-gray-600 active:scale-95 transition-all"
            >
              <SkipForward size={18} />
            </button>
          </div>

          {isFocus && (
            <div className="w-full">
              <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">关联任务</label>
              <select
                value={sessionTaskId || ''}
                onChange={(e) => setSessionTask(e.target.value || null)}
                className="input-field text-sm"
              >
                <option value="">无关联任务</option>
                {[...inProgressTasks, ...todoTasks].slice(0, 10).map(t => (
                  <option key={t._id} value={t._id}>{t.title}</option>
                ))}
              </select>
            </div>
          )}

          <div className="mt-4 text-center text-sm text-gray-500 dark:text-gray-400">
            番茄 #{completedPomodoros + 1} · {isFocus ? '专注中' : '休息中'}
          </div>
        </div>

        {/* Today tasks */}
        <div className="lg:col-span-2 card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">今日任务</h3>
            <button
              onClick={() => navigate('/tasks/list')}
              className="text-sm text-primary-500 hover:text-primary-600"
            >
              查看全部
            </button>
          </div>

          {todayTasksList.length === 0 && todoTasks.length === 0 && inProgressTasks.length === 0 ? (
            <div className="text-center py-12">
              <CheckCircle2 size={48} className="mx-auto text-gray-300 dark:text-gray-600 mb-3" />
              <p className="text-gray-500 dark:text-gray-400">暂无任务，点击上方按钮添加</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-[420px] overflow-y-auto">
              {[...inProgressTasks, ...todayTasksList, ...todoTasks].slice(0, 8).map(task => (
                <div
                  key={task._id}
                  className="flex items-center gap-3 p-3 rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group"
                >
                  <button
                    onClick={() => handleCompleteTask(task._id)}
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                      task.status === 'done'
                        ? 'bg-mint-500 border-mint-500 text-white'
                        : 'border-gray-300 dark:border-gray-600 hover:border-mint-500'
                    }`}
                  >
                    {task.status === 'done' && <CheckCircle2 size={14} />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium truncate ${
                      task.status === 'done'
                        ? 'text-gray-400 line-through'
                        : 'text-gray-900 dark:text-white'
                    }`}>
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      {task.priority === 'high' && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-tomato-500/10 text-tomato-500">高优先级</span>
                      )}
                      {task.tags.slice(0, 2).map(tag => (
                        <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded-md bg-gray-100 dark:bg-gray-800 text-gray-500">
                          {tag}
                        </span>
                      ))}
                      {task.dueDate && (
                        <span className={`text-[10px] ${isOverdue(task.dueDate) ? 'text-tomato-500' : 'text-gray-400'}`}>
                          {formatDate(task.dueDate)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-xs text-gray-400">
                    {task.actualPomodoros}/{task.estimatedPomodoros} 🍅
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
