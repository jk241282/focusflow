export interface User {
  _id: string;
  name: string;
  email: string;
  avatar: string;
  settings: UserSettings;
  createdAt: string;
}

export interface UserSettings {
  theme: 'light' | 'dark' | 'system';
  pomodoro: PomodoroSettings;
  dailyReminderTime: string;
}

export interface PomodoroSettings {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  longBreakInterval: number;
  autoStartBreak: boolean;
  autoStartFocus: boolean;
  sound: 'default' | 'soft' | 'wave' | 'none';
  notificationEnabled: boolean;
}

export interface Task {
  _id: string;
  userId: string;
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'done';
  priority: 'high' | 'medium' | 'low';
  tags: string[];
  dueDate: string | null;
  reminderTime: string | null;
  estimatedPomodoros: number;
  actualPomodoros: number;
  isRecurring: boolean;
  recurringRule: 'daily' | 'weekly' | 'monthly' | null;
  parentTaskId: string | null;
  order: number;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Subtask {
  _id: string;
  taskId: string;
  title: string;
  isCompleted: boolean;
  order: number;
}

export interface PomodoroSession {
  _id: string;
  userId: string;
  taskId: string | { _id: string; title: string } | null;
  type: 'focus' | 'shortBreak' | 'longBreak';
  duration: number;
  startedAt: string;
  endedAt: string;
  isCompleted: boolean;
}

export interface Achievement {
  _id: string;
  name: string;
  description: string;
  icon: string;
  requirement: {
    type: 'totalPomodoros' | 'streakDays' | 'tasksCompleted' | 'focusHours';
    target: number;
  };
}

export interface UserAchievement {
  _id: string;
  userId: string;
  achievementId: Achievement;
  unlockedAt: string;
}

export interface DailyStats {
  date: string;
  totalFocusMinutes: number;
  totalPomodoros: number;
  tasksCompleted: number;
  totalSessions: number;
}

export interface WeeklyDay {
  date: string;
  pomodoros: number;
  focusMinutes: number;
  tasksCompleted?: number;
}

export interface HeatmapDay {
  _id: string;
  count: number;
  minutes: number;
}

export interface Insights {
  avgPomodorosPerTask: number;
  bestHours: { _id: number; count: number }[];
  overdueCount: number;
  completionRate: number;
  totalTasks: number;
  completedTasks: number;
}

export interface TagStat {
  _id: string;
  count: number;
  totalPomodoros: number;
}

export interface DailyQuote {
  quote: string;
  author: string;
}
