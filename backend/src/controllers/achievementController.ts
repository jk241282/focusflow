import { Response, NextFunction } from 'express';
import Achievement from '../models/Achievement';
import UserAchievement from '../models/UserAchievement';
import { AuthRequest } from '../middleware/auth';

export const getAllAchievements = async (_req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const achievements = await Achievement.find();
    res.json({ achievements });
  } catch (err) {
    next(err);
  }
};

export const getUnlockedAchievements = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const unlocked = await UserAchievement.find({ userId: req.user!._id }).populate('achievementId');
    res.json({ unlocked });
  } catch (err) {
    next(err);
  }
};

export const checkAchievements = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    // This is called after completing a pomodoro or task to check for new achievements
    const { totalPomodoros, streakDays, tasksCompleted, focusHours } = req.body;
    const achievements = await Achievement.find();
    const unlocked = await UserAchievement.find({ userId: req.user!._id });

    const unlockedIds = new Set(unlocked.map(u => u.achievementId.toString()));
    const newUnlocks: any[] = [];

    for (const achievement of achievements) {
      if (unlockedIds.has(achievement._id.toString())) continue;

      let isUnlocked = false;
      switch (achievement.requirement.type) {
        case 'totalPomodoros':
          isUnlocked = totalPomodoros >= achievement.requirement.target;
          break;
        case 'streakDays':
          isUnlocked = streakDays >= achievement.requirement.target;
          break;
        case 'tasksCompleted':
          isUnlocked = tasksCompleted >= achievement.requirement.target;
          break;
        case 'focusHours':
          isUnlocked = focusHours >= achievement.requirement.target;
          break;
      }

      if (isUnlocked) {
        const ua = await UserAchievement.create({
          userId: req.user!._id,
          achievementId: achievement._id,
        });
        newUnlocks.push({ ...achievement.toObject(), unlockedAt: ua.unlockedAt });
      }
    }

    res.json({ newUnlocks });
  } catch (err) {
    next(err);
  }
};
