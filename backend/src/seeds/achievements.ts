export const achievementSeeds = [
  {
    name: '新手入门',
    description: '完成第一个番茄钟',
    icon: '🌱',
    requirement: { type: 'totalPomodoros', target: 1 },
  },
  {
    name: '专注达人',
    description: '累计完成 50 个番茄钟',
    icon: '⭐',
    requirement: { type: 'totalPomodoros', target: 50 },
  },
  {
    name: '百番大师',
    description: '累计完成 100 个番茄钟',
    icon: '🏆',
    requirement: { type: 'totalPomodoros', target: 100 },
  },
  {
    name: '任务杀手',
    description: '完成 50 个任务',
    icon: '✅',
    requirement: { type: 'tasksCompleted', target: 50 },
  },
  {
    name: '连续七天',
    description: '连续 7 天使用番茄钟',
    icon: '🔥',
    requirement: { type: 'streakDays', target: 7 },
  },
  {
    name: '专注时光',
    description: '累计专注 100 小时',
    icon: '⏰',
    requirement: { type: 'focusHours', target: 100 },
  },
  {
    name: '超级马拉松',
    description: '累计完成 500 个番茄钟',
    icon: '👑',
    requirement: { type: 'totalPomodoros', target: 500 },
  },
  {
    name: '效率大师',
    description: '完成 200 个任务',
    icon: '🚀',
    requirement: { type: 'tasksCompleted', target: 200 },
  },
];
