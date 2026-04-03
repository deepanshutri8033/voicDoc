import express from 'express';
import { 
  getMyWorkers, 
  getWorkerDetails, 
  sendEmergencyMessage, 
  assignTask, 
  getMyTasks, 
  getWorkerTasks,
  updateTaskStatus,
  getMyMessages,
  getWorkerMessages
} from '../controllers/supervisorController.js';
import auth from '../middleware/auth.js';
import roleAuth from '../middleware/roleAuth.js';

const router = express.Router();

// All routes require authentication
router.use(auth);

// --- Supervisor Role Specific Routes ---

// @route   GET /api/supervisor/workers
router.get('/workers', roleAuth('supervisor', 'admin', 'doctor'), getMyWorkers);

// @route   GET /api/supervisor/workers/:id
router.get('/workers/:id', roleAuth('supervisor', 'admin', 'doctor'), getWorkerDetails);

// @route   GET /api/supervisor/messages (Broadcast history)
router.get('/messages', roleAuth('supervisor', 'admin'), getMyMessages);

// @route   POST /api/supervisor/messages/send
router.post('/messages/send', roleAuth('supervisor', 'admin'), sendEmergencyMessage);

// @route   POST /api/supervisor/tasks/assign
router.post('/tasks/assign', roleAuth('supervisor', 'admin'), assignTask);

// @route   GET /api/supervisor/tasks (Tasks assigned by this supervisor)
router.get('/tasks', roleAuth('supervisor', 'admin'), getMyTasks);


// --- ASHA Worker Generic Routes (for their own tasks) ---

// @route   GET /api/supervisor/asha/tasks
router.get('/asha/tasks', roleAuth('asha', 'supervisor', 'admin'), getWorkerTasks);

// @route   GET /api/supervisor/asha/messages
router.get('/asha/messages', roleAuth('asha', 'supervisor', 'admin'), getWorkerMessages);

// @route   PATCH /api/supervisor/tasks/:id/status
router.patch('/tasks/:id/status', roleAuth('asha', 'supervisor', 'admin'), updateTaskStatus);

export default router;
