import { Router } from 'express';
import { protect } from '../middleware/auth';
import {
  getTasks, getTask, createTask, updateTask, deleteTask,
  updateTaskStatus, reorderTasks, batchTasks,
  getSubtasks, createSubtask, updateSubtask, deleteSubtask,
} from '../controllers/taskController';

const router = Router();

router.use(protect);

router.get('/', getTasks);
router.post('/', createTask);
router.post('/batch', batchTasks);
router.put('/reorder', reorderTasks);
router.get('/:id', getTask);
router.put('/:id', updateTask);
router.delete('/:id', deleteTask);
router.patch('/:id/status', updateTaskStatus);

// Subtask routes
router.get('/:taskId/subtasks', getSubtasks);
router.post('/:taskId/subtasks', createSubtask);
router.put('/:taskId/subtasks/:subtaskId', updateSubtask);
router.delete('/:taskId/subtasks/:subtaskId', deleteSubtask);

export default router;
