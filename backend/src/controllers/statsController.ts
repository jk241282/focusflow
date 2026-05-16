import { Response, NextFunction } from 'express';
import PomodoroSession from '../models/PomodoroSession';
import Task from '../models/Task';
import { AuthRequest } from '../middleware/auth';

export const getDailyStats = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { date } = req.query;
    const queryDate = date ? new Date(date as string) : new Date();
    const start = new Date(queryDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(queryDate);
    end.setHours(23, 59, 59, 999);

    const sessions = await PomodoroSession.find({
      userId: req.user!._id,
      startedAt: { $gte: start, $lte: end },
    });

    const tasks = await Task.find({
      userId: req.user!._id,
      completedAt: { $gte: start, $lte: end },
    });

    const focusMinutes = sessions
      .filter(s => s.type === 'focus' && s.isCompleted)
      .reduce((sum, s) => sum + s.duration, 0);

    res.json({
      date: start.toISOString().split('T')[0],
      totalFocusMinutes: focusMinutes,
      totalPomodoros: sessions.filter(s => s.type === 'focus' && s.isCompleted).length,
      tasksCompleted: tasks.length,
      totalSessions: sessions.length,
    });
  } catch (err) {
    next(err);
  }
};

export const getWeeklyStats = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const days: any[] = [];
    for (let i = 6; i >= 0; i--) {
      const dayStart = new Date();
      dayStart.setDate(dayStart.getDate() - i);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(dayStart);
      dayEnd.setHours(23, 59, 59, 999);

      const sessions = await PomodoroSession.find({
        userId: req.user!._id,
        type: 'focus',
        isCompleted: true,
        startedAt: { $gte: dayStart, $lte: dayEnd },
      });

      const tasks = await Task.countDocuments({
        userId: req.user!._id,
        completedAt: { $gte: dayStart, $lte: dayEnd },
      });

      days.push({
        date: dayStart.toISOString().split('T')[0],
        pomodoros: sessions.length,
        focusMinutes: sessions.reduce((sum, s) => sum + s.duration, 0),
        tasksCompleted: tasks,
      });
    }

    res.json({ weekly: days });
  } catch (err) {
    next(err);
  }
};

export const getTagStats = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const tagStats = await Task.aggregate([
      { $match: { userId: req.user!._id, status: 'done' } },
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 }, totalPomodoros: { $sum: '$actualPomodoros' } } },
      { $sort: { count: -1 } },
    ]);

    res.json({ tagStats });
  } catch (err) {
    next(err);
  }
};

export const getHeatmap = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const start = new Date();
    start.setDate(start.getDate() - 90);
    start.setHours(0, 0, 0, 0);

    const sessions = await PomodoroSession.aggregate([
      {
        $match: {
          userId: req.user!._id,
          type: 'focus',
          isCompleted: true,
          startedAt: { $gte: start },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$startedAt' } },
          count: { $sum: 1 },
          minutes: { $sum: '$duration' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Calculate current streak
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < 90; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(checkDate.getDate() - i);
      const dateStr = checkDate.toISOString().split('T')[0];
      const hasActivity = sessions.some(s => s._id === dateStr);

      if (hasActivity && i === streak) {
        streak++;
      } else if (!hasActivity && i === 0) {
        continue; // today may not have activity yet
      } else if (!hasActivity) {
        break;
      }
    }

    res.json({ heatmap: sessions, currentStreak: streak });
  } catch (err) {
    next(err);
  }
};

export const getInsights = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    // Average pomodoros per completed task
    const tasks = await Task.find({ userId: req.user!._id, status: 'done' });
    const avgPomodoros = tasks.length > 0
      ? tasks.reduce((sum, t) => sum + t.actualPomodoros, 0) / tasks.length
      : 0;

    // Most productive hour
    const sessions = await PomodoroSession.aggregate([
      { $match: { userId: req.user!._id, type: 'focus', isCompleted: true } },
      {
        $group: {
          _id: { $hour: '$startedAt' },
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 3 },
    ]);

    // Overdue tasks
    const overdueCount = await Task.countDocuments({
      userId: req.user!._id,
      status: { $ne: 'done' },
      dueDate: { $lt: new Date(), $ne: null },
    });

    // Completion rate
    const totalTasks = await Task.countDocuments({ userId: req.user!._id });
    const completedTasks = tasks.length;
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    res.json({
      insights: {
        avgPomodorosPerTask: Math.round(avgPomodoros * 10) / 10,
        bestHours: sessions,
        overdueCount,
        completionRate,
        totalTasks,
        completedTasks,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getDailyQuote = async (_req: AuthRequest, res: Response) => {
  const quotes = [
    { quote: '种一棵树最好的时间是十年前，其次是现在。', author: '非洲谚语' },
    { quote: '专注是效率的灵魂。', author: '爱默生' },
    { quote: '完成大于完美。', author: '雪莉·桑德伯格' },
    { quote: '不要等待，时机永远不会恰到好处。', author: '拿破仑·希尔' },
    { quote: '微小的行动胜过伟大的计划。', author: '佚名' },
  ];
  const today = new Date().getDate();
  res.json(quotes[today % quotes.length]);
};
