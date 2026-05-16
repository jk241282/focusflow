import { useEffect, useState } from 'react';
import { Trophy, Lock, CheckCircle2, Sparkles } from 'lucide-react';
import { achievementsAPI } from '../services/api';
import { Achievement, UserAchievement } from '../types';
import { motion } from 'framer-motion';

export default function Achievements() {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [unlocked, setUnlocked] = useState<UserAchievement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [allRes, unlockedRes] = await Promise.all([
          achievementsAPI.getAll(),
          achievementsAPI.getUnlocked(),
        ]);
        setAchievements(allRes.data.achievements);
        setUnlocked(unlockedRes.data.unlocked);
      } catch (err) {
        console.error('Failed to fetch achievements:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500" />
      </div>
    );
  }

  const unlockedIds = new Set(unlocked.map(u => u.achievementId?._id || ''));
  const unlockedCount = unlockedIds.size;

  const requirementLabels: Record<string, string> = {
    totalPomodoros: '累计番茄数',
    streakDays: '连续天数',
    tasksCompleted: '完成任务数',
    focusHours: '专注小时数',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">成就徽章</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            已解锁 {unlockedCount}/{achievements.length} 个成就
          </p>
        </div>
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-primary-500 flex items-center justify-center shadow-lg">
          <Trophy size={32} className="text-white" />
        </div>
      </div>

      {/* Progress bar */}
      <div className="card p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600 dark:text-gray-400">解锁进度</span>
          <span className="text-sm font-semibold text-primary-500">{Math.round((unlockedCount / achievements.length) * 100)}%</span>
        </div>
        <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-primary-500 to-tomato-500 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${(unlockedCount / achievements.length) * 100}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
          />
        </div>
      </div>

      {/* Achievement grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {achievements.map((achievement, index) => {
          const isUnlocked = unlockedIds.has(achievement._id);
          const unlockData = unlocked.find(u => u.achievementId?._id === achievement._id);

          return (
            <motion.div
              key={achievement._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`card p-6 text-center relative overflow-hidden ${
                isUnlocked
                  ? 'ring-2 ring-amber-400/50 shadow-lg shadow-amber-500/10'
                  : 'opacity-60'
              }`}
            >
              {isUnlocked && (
                <div className="absolute top-0 right-0 w-16 h-16 bg-amber-400/10 rounded-bl-full flex items-start justify-end p-2">
                  <Sparkles size={14} className="text-amber-500" />
                </div>
              )}

              <div className={`text-4xl mb-3 ${isUnlocked ? '' : 'grayscale'}`}>
                {achievement.icon}
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-1">
                {achievement.name}
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                {achievement.description}
              </p>
              <div className="flex items-center justify-center gap-1 text-[10px]">
                {isUnlocked ? (
                  <span className="flex items-center gap-1 text-mint-500">
                    <CheckCircle2 size={10} />
                    已解锁
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-gray-400">
                    <Lock size={10} />
                    {requirementLabels[achievement.requirement.type]} × {achievement.requirement.target}
                  </span>
                )}
              </div>
              {unlockData && (
                <p className="text-[10px] text-gray-400 mt-1">
                  {new Date(unlockData.unlockedAt).toLocaleDateString('zh-CN')}
                </p>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
