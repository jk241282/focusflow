import { Router } from 'express';
import { protect } from '../middleware/auth';
import { getDailyStats, getWeeklyStats, getTagStats, getHeatmap, getInsights, getDailyQuote } from '../controllers/statsController';

const router = Router();

router.use(protect);

router.get('/daily', getDailyStats);
router.get('/weekly', getWeeklyStats);
router.get('/tags', getTagStats);
router.get('/heatmap', getHeatmap);
router.get('/insights', getInsights);
router.get('/quote', getDailyQuote);

export default router;
