import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  avatar: string;
  settings: {
    theme: 'light' | 'dark' | 'system';
    pomodoro: {
      focusMinutes: number;
      shortBreakMinutes: number;
      longBreakMinutes: number;
      longBreakInterval: number;
      autoStartBreak: boolean;
      autoStartFocus: boolean;
      sound: string;
      notificationEnabled: boolean;
    };
    dailyReminderTime: string;
  };
  createdAt: Date;
  comparePassword(password: string): Promise<boolean>;
}

const userSchema = new Schema<IUser>({
  name: { type: String, required: true, trim: true, maxlength: 50 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  avatar: { type: String, default: '' },
  settings: {
    theme: { type: String, enum: ['light', 'dark', 'system'], default: 'system' },
    pomodoro: {
      focusMinutes: { type: Number, default: 25 },
      shortBreakMinutes: { type: Number, default: 5 },
      longBreakMinutes: { type: Number, default: 15 },
      longBreakInterval: { type: Number, default: 4 },
      autoStartBreak: { type: Boolean, default: true },
      autoStartFocus: { type: Boolean, default: false },
      sound: { type: String, default: 'default' },
      notificationEnabled: { type: Boolean, default: true },
    },
    dailyReminderTime: { type: String, default: '09:00' },
  },
  createdAt: { type: Date, default: Date.now },
});

userSchema.pre('save', async function (next) {
  if (!this.isModified('passwordHash')) return next();
  this.passwordHash = await bcrypt.hash(this.passwordHash, 12);
  next();
});

userSchema.methods.comparePassword = async function (password: string): Promise<boolean> {
  return bcrypt.compare(password, this.passwordHash);
};

userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    const { passwordHash, __v, ...rest } = ret;
    return rest;
  },
});

export default mongoose.model<IUser>('User', userSchema);
