import { Response, NextFunction } from 'express';
import PomodoroSession from '../models/PomodoroSession';
import Task from '../models/Task';
import { AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import User from '../models/User';

export const createSession = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { taskId, type, duration, startedAt, endedAt, isCompleted } = req.body;

    const session = await PomodoroSession.create({
      userId: req.user!._id,
      taskId: taskId || null,
      type,
      duration,
      startedAt: new Date(startedAt),
      endedAt: new Date(endedAt),
      isCompleted: isCompleted !== false,
    });

    // Increment task's actual pomodoro count for focus sessions
    if (type === 'focus' && taskId && isCompleted !== false) {
      await Task.findByIdAndUpdate(taskId, {
        $inc: { actualPomodoros: 1 },
        updatedAt: new Date(),
      });
    }

    res.status(201).json({ session });
  } catch (err) {
    next(err);
  }
};

export const getSessions = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { type, startDate, endDate, limit = '50', page = '1' } = req.query;
    const filter: any = { userId: req.user!._id };

    if (type && type !== 'all') {
      filter.type = type;
    }
    if (startDate || endDate) {
      filter.startedAt = {};
      if (startDate) filter.startedAt.$gte = new Date(startDate as string);
      if (endDate) filter.startedAt.$lte = new Date(endDate as string);
    }

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    const sessions = await PomodoroSession.find(filter)
      .sort({ startedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit as string))
      .populate('taskId', 'title');

    const total = await PomodoroSession.countDocuments(filter);

    res.json({ sessions, total, page: parseInt(page as string), totalPages: Math.ceil(total / parseInt(limit as string)) });
  } catch (err) {
    next(err);
  }
};

export const getTodayStats = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const sessions = await PomodoroSession.find({
      userId: req.user!._id,
      startedAt: { $gte: start, $lte: end },
    });

    const focusSessions = sessions.filter(s => s.type === 'focus' && s.isCompleted);
    const totalFocusMinutes = focusSessions.reduce((sum, s) => sum + s.duration, 0);
    const pomodoroCount = focusSessions.length;

    const tasksCompleted = await Task.countDocuments({
      userId: req.user!._id,
      completedAt: { $gte: start, $lte: end },
    });

    res.json({
      today: {
        totalFocusMinutes,
        pomodoroCount,
        tasksCompleted,
        sessions: sessions.length,
      },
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

      const totalMinutes = sessions.reduce((sum, s) => sum + s.duration, 0);

      days.push({
        date: dayStart.toISOString().split('T')[0],
        pomodoros: sessions.length,
        focusMinutes: totalMinutes,
      });
    }

    res.json({ weekly: days });
  } catch (err) {
    next(err);
  }
};

export const updateSettings = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user!._id,
      { 'settings.pomodoro': req.body },
      { new: true }
    );
    res.json({ settings: user?.settings.pomodoro });
  } catch (err) {
    next(err);
  }
};

export const getSettings = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    res.json({ settings: req.user!.settings.pomodoro });
  } catch (err) {
    next(err);
  }
};
