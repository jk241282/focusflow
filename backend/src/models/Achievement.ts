import mongoose, { Document, Schema } from 'mongoose';

export interface IAchievement extends Document {
  name: string;
  description: string;
  icon: string;
  requirement: {
    type: 'totalPomodoros' | 'streakDays' | 'tasksCompleted' | 'focusHours';
    target: number;
  };
}

const achievementSchema = new Schema<IAchievement>({
  name: { type: String, required: true },
  description: { type: String, required: true },
  icon: { type: String, required: true },
  requirement: {
    type: { type: String, enum: ['totalPomodoros', 'streakDays', 'tasksCompleted', 'focusHours'], required: true },
    target: { type: Number, required: true },
  },
});

export default mongoose.model<IAchievement>('Achievement', achievementSchema);
