import mongoose, { Document, Schema } from 'mongoose';

export interface IPomodoroSession extends Document {
  userId: mongoose.Types.ObjectId;
  taskId: mongoose.Types.ObjectId | null;
  type: 'focus' | 'shortBreak' | 'longBreak';
  duration: number;
  startedAt: Date;
  endedAt: Date;
  isCompleted: boolean;
}

const pomodoroSessionSchema = new Schema<IPomodoroSession>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  taskId: { type: Schema.Types.ObjectId, ref: 'Task', default: null },
  type: { type: String, enum: ['focus', 'shortBreak', 'longBreak'], required: true },
  duration: { type: Number, required: true, min: 0 },
  startedAt: { type: Date, required: true },
  endedAt: { type: Date, required: true },
  isCompleted: { type: Boolean, default: true },
});

pomodoroSessionSchema.index({ userId: 1, startedAt: -1 });
pomodoroSessionSchema.index({ userId: 1, type: 1 });

export default mongoose.model<IPomodoroSession>('PomodoroSession', pomodoroSessionSchema);
