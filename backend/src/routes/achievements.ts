import { Router } from 'express';
import { protect } from '../middleware/auth';
import { getAllAchievements, getUnlockedAchievements, checkAchievements } from '../controllers/achievementController';

const router = Router();

router.use(protect);

router.get('/', getAllAchievements);
router.get('/unlocked', getUnlockedAchievements);
router.post('/check', checkAchievements);

export default router;
