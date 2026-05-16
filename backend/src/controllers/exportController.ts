import { Response, NextFunction } from 'express';
import Task from '../models/Task';
import PomodoroSession from '../models/PomodoroSession';
import Subtask from '../models/Subtask';
import { AuthRequest } from '../middleware/auth';

export const exportTasks = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const tasks = await Task.find({ userId: req.user!._id }).lean();
    const format = req.query.format || 'json';

    if (format === 'csv') {
      const headers = '标题,描述,状态,优先级,标签,截止日期,预估番茄,实际番茄\n';
      const rows = tasks.map(t =>
        `"${t.title}","${t.description}","${t.status}","${t.priority}","${(t.tags || []).join(';')}","${t.dueDate || ''}",${t.estimatedPomodoros},${t.actualPomodoros}`
      ).join('\n');

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename=FocusFlow-tasks.csv');
      res.send('﻿' + headers + rows);
    } else {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', 'attachment; filename=FocusFlow-tasks.json');
      res.json({ tasks });
    }
  } catch (err) {
    next(err);
  }
};

export const exportSessions = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const sessions = await PomodoroSession.find({ userId: req.user!._id })
      .populate('taskId', 'title')
      .sort({ startedAt: -1 })
      .lean();

    const format = req.query.format || 'json';

    if (format === 'csv') {
      const headers = '类型,时长(分钟),开始时间,结束时间,是否完成,关联任务\n';
      const rows = sessions.map(s =>
        `"${s.type}","${s.duration}","${s.startedAt}","${s.endedAt}","${s.isCompleted}","${(s.taskId as any)?.title || ''}"`
      ).join('\n');

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename=FocusFlow-sessions.csv');
      res.send('﻿' + headers + rows);
    } else {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', 'attachment; filename=FocusFlow-sessions.json');
      res.json({ sessions });
    }
  } catch (err) {
    next(err);
  }
};
