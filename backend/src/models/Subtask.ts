import mongoose, { Document, Schema } from 'mongoose';

export interface ISubtask extends Document {
  taskId: mongoose.Types.ObjectId;
  title: string;
  isCompleted: boolean;
  order: number;
}

const subtaskSchema = new Schema<ISubtask>({
  taskId: { type: Schema.Types.ObjectId, ref: 'Task', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 200 },
  isCompleted: { type: Boolean, default: false },
  order: { type: Number, default: 0 },
});

export default mongoose.model<ISubtask>('Subtask', subtaskSchema);
