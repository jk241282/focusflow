import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Achievement from '../models/Achievement';
import User from '../models/User';
import { achievementSeeds } from './achievements';

dotenv.config();

async function seed() {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/focusflow';
    await mongoose.connect(uri);
    console.log('MongoDB connected for seeding');

    await Achievement.deleteMany({});
    await Achievement.insertMany(achievementSeeds);
    console.log('Achievements seeded:', achievementSeeds.length);

    // Create demo user if not exists
    const existing = await User.findOne({ email: 'demo@focusflow.com' });
    if (!existing) {
      await User.create({
        name: 'Demo',
        email: 'demo@focusflow.com',
        passwordHash: 'demo123',
      });
      console.log('Demo user created: demo@focusflow.com / demo123');
    } else {
      console.log('Demo user already exists');
    }

    console.log('Seed completed!');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
}

seed();
