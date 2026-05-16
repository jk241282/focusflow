import mongoose, { Document, Schema } from 'mongoose';

export interface ITask extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'done';
  priority: 'high' | 'medium' | 'low';
  tags: string[];
  dueDate: Date | null;
  reminderTime: Date | null;
  estimatedPomodoros: number;
  actualPomodoros: number;
  isRecurring: boolean;
  recurringRule: 'daily' | 'weekly' | 'monthly' | null;
  parentTaskId: mongoose.Types.ObjectId | null;
  order: number;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const taskSchema = new Schema<ITask>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 200 },
  description: { type: String, default: '', maxlength: 2000 },
  status: { type: String, enum: ['todo', 'in-progress', 'done'], default: 'todo' },
  priority: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
  tags: [{ type: String, enum: ['工作', '学习', '生活', '娱乐'] }],
  dueDate: { type: Date, default: null },
  reminderTime: { type: Date, default: null },
  estimatedPomodoros: { type: Number, default: 1, min: 0 },
  actualPomodoros: { type: Number, default: 0, min: 0 },
  isRecurring: { type: Boolean, default: false },
  recurringRule: { type: String, enum: ['daily', 'weekly', 'monthly', null], default: null },
  parentTaskId: { type: Schema.Types.ObjectId, ref: 'Task', default: null },
  order: { type: Number, default: 0 },
  completedAt: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

taskSchema.index({ userId: 1, status: 1 });
taskSchema.index({ userId: 1, tags: 1 });
taskSchema.index({ userId: 1, dueDate: 1 });

export default mongoose.model<ITask>('Task', taskSchema);
