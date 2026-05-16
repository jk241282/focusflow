import { Router } from 'express';
import { protect } from '../middleware/auth';
import { createSession, getSessions, getTodayStats, getWeeklyStats, updateSettings, getSettings } from '../controllers/pomodoroController';

const router = Router();

router.use(protect);

router.post('/sessions', createSession);
router.get('/sessions', getSessions);
router.get('/today', getTodayStats);
router.get('/weekly', getWeeklyStats);
router.get('/settings', getSettings);
router.put('/settings', updateSettings);

export default router;
