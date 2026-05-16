import { Router } from 'express';
import { protect } from '../middleware/auth';
import { exportTasks, exportSessions } from '../controllers/exportController';

const router = Router();

router.use(protect);

router.get('/tasks', exportTasks);
router.get('/sessions', exportSessions);

export default router;
