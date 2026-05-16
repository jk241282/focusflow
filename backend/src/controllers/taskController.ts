import { Response, NextFunction } from 'express';
import Task from '../models/Task';
import Subtask from '../models/Subtask';
import { AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

export const getTasks = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { status, tag, priority, dueDate, search, sort } = req.query;
    const filter: any = { userId: req.user!._id };

    if (status && status !== 'all') {
      filter.status = status;
    }
    if (tag && tag !== 'all') {
      filter.tags = { $in: [tag] };
    }
    if (priority && priority !== 'all') {
      filter.priority = priority;
    }
    if (dueDate === 'today') {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const end = new Date();
      end.setHours(23, 59, 59, 999);
      filter.dueDate = { $gte: start, $lte: end };
    } else if (dueDate === 'week') {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const end = new Date();
      end.setDate(end.getDate() + 7);
      end.setHours(23, 59, 59, 999);
      filter.dueDate = { $gte: start, $lte: end };
    } else if (dueDate === 'overdue') {
      filter.dueDate = { $lt: new Date() };
      filter.status = { $ne: 'done' };
    }
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    let sortOption: any = { order: 1, createdAt: -1 };
    if (sort === 'dueDate') sortOption = { dueDate: 1 };
    if (sort === 'priority') sortOption = { priority: -1 };
    if (sort === 'createdAt') sortOption = { createdAt: -1 };

    const tasks = await Task.find(filter).sort(sortOption);
    res.json({ tasks });
  } catch (err) {
    next(err);
  }
};

export const getTask = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.user!._id });
    if (!task) throw new AppError('任务不存在', 404);

    const subtasks = await Subtask.find({ taskId: task._id }).sort('order');
    res.json({ task, subtasks });
  } catch (err) {
    next(err);
  }
};

export const createTask = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const task = await Task.create({
      ...req.body,
      userId: req.user!._id,
    });
    res.status(201).json({ task });
  } catch (err) {
    next(err);
  }
};

export const updateTask = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const updates = { ...req.body, updatedAt: new Date() };

    if (updates.status === 'done' && !updates.completedAt) {
      updates.completedAt = new Date();
    }

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.user!._id },
      updates,
      { new: true, runValidators: true }
    );
    if (!task) throw new AppError('任务不存在', 404);
    res.json({ task });
  } catch (err) {
    next(err);
  }
};

export const deleteTask = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.user!._id });
    if (!task) throw new AppError('任务不存在', 404);
    await Subtask.deleteMany({ taskId: task._id });
    res.json({ message: '任务已删除' });
  } catch (err) {
    next(err);
  }
};

export const updateTaskStatus = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { status } = req.body;
    const update: any = { status, updatedAt: new Date() };

    if (status === 'done') {
      update.completedAt = new Date();
    } else if (status === 'todo') {
      update.completedAt = null;
    }

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.user!._id },
      update,
      { new: true }
    );
    if (!task) throw new AppError('任务不存在', 404);
    res.json({ task });
  } catch (err) {
    next(err);
  }
};

export const reorderTasks = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { tasks: orderedTasks } = req.body;
    const bulkOps = orderedTasks.map((item: { id: string; order: number; status: string }) => ({
      updateOne: {
        filter: { _id: item.id, userId: req.user!._id },
        update: { order: item.order, status: item.status, updatedAt: new Date() },
      },
    }));
    await Task.bulkWrite(bulkOps);
    res.json({ message: '排序已更新' });
  } catch (err) {
    next(err);
  }
};

export const batchTasks = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { ids, action } = req.body;
    const filter = { _id: { $in: ids }, userId: req.user!._id };

    switch (action) {
      case 'delete':
        await Task.deleteMany(filter);
        await Subtask.deleteMany({ taskId: { $in: ids } });
        break;
      case 'complete':
        await Task.updateMany(filter, { status: 'done', completedAt: new Date(), updatedAt: new Date() });
        break;
      case 'archive':
        await Task.updateMany(filter, { status: 'done', updatedAt: new Date() });
        break;
      default:
        throw new AppError('无效的操作', 400);
    }

    res.json({ message: `批量${action}操作成功` });
  } catch (err) {
    next(err);
  }
};

// Subtask operations
export const getSubtasks = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const subtasks = await Subtask.find({ taskId: req.params.taskId }).sort('order');
    res.json({ subtasks });
  } catch (err) {
    next(err);
  }
};

export const createSubtask = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const task = await Task.findOne({ _id: req.params.taskId, userId: req.user!._id });
    if (!task) throw new AppError('任务不存在', 404);

    const subtask = await Subtask.create({
      taskId: req.params.taskId,
      title: req.body.title,
      order: req.body.order || 0,
    });
    res.status(201).json({ subtask });
  } catch (err) {
    next(err);
  }
};

export const updateSubtask = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const subtask = await Subtask.findOneAndUpdate(
      { _id: req.params.subtaskId, taskId: req.params.taskId },
      req.body,
      { new: true }
    );
    if (!subtask) throw new AppError('子任务不存在', 404);
    res.json({ subtask });
  } catch (err) {
    next(err);
  }
};

export const deleteSubtask = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await Subtask.findOneAndDelete({ _id: req.params.subtaskId, taskId: req.params.taskId });
    res.json({ message: '子任务已删除' });
  } catch (err) {
    next(err);
  }
};
