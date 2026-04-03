import User from '../models/User.js';
import Patient from '../models/Patient.js';
import Alert from '../models/Alert.js';
import VoiceRecord from '../models/VoiceRecord.js';
import AssignedTask from '../models/AssignedTask.js';
import EmergencyMessage from '../models/EmergencyMessage.js';

/**
 * @desc    Get all ASHA workers assigned to this supervisor
 * @route   GET /api/supervisor/workers
 * @access  Private (Supervisor only)
 */
export const getMyWorkers = async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'supervisor') {
      return res.status(403).json({ message: 'Access denied: Supervisor role required' });
    }

    console.log(`🔍 Fetching workers for supervisor: ${req.user._id} (${req.user.name})`);
    
    const workers = await User.find({ 
      role: 'asha', 
      supervisorId: req.user._id 
    }).select('-password');

    console.log(`✅ Found ${workers.length} workers assigned to supervisor ${req.user.name}`);

    const workersWithStats = await Promise.all(
      workers.map(async (worker) => {
        try {
          const today = new Date();
          today.setHours(0, 0, 0, 0);

          // Use Promise.allSettled for individual worker metrics to be extra safe
          const results = await Promise.allSettled([
            VoiceRecord.countDocuments({ recordedBy: worker._id }),
            VoiceRecord.countDocuments({ 
              recordedBy: worker._id, 
              createdAt: { $gte: today } 
            }),
            Patient.countDocuments({ 
              assignedASHA: worker._id, 
              isHighRisk: true 
            }),
            AssignedTask.countDocuments({ 
              ashaWorkerId: worker._id, 
              status: { $in: ['assigned', 'in progress'] } 
            })
          ]);

          const stats = {
            totalVisits: results[0].status === 'fulfilled' ? results[0].value : 0,
            todayVisits: results[1].status === 'fulfilled' ? results[1].value : 0,
            highRiskCount: results[2].status === 'fulfilled' ? results[2].value : 0,
            pendingTasks: results[3].status === 'fulfilled' ? results[3].value : 0,
            lastActive: worker.updatedAt
          };

          return {
            ...worker.toObject(),
            stats
          };
        } catch (workerErr) {
          console.error(`❌ Error fetching stats for worker ${worker.name}:`, workerErr);
          return {
            ...worker.toObject(),
            stats: { totalVisits: 0, todayVisits: 0, highRiskCount: 0, pendingTasks: 0, lastActive: worker.updatedAt, error: true }
          };
        }
      })
    );

    res.json(workersWithStats);
  } catch (error) {
    console.error('❌ Critical Error in getMyWorkers:', error);
    res.status(500).json({ 
      message: 'Failed to fetch workers and stats', 
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

/**
 * @desc    Get detailed worker profile and performance
 * @route   GET /api/supervisor/workers/:id
 */
export const getWorkerDetails = async (req, res) => {
  try {
    const worker = await User.findOne({ 
      _id: req.params.id, 
      supervisorId: req.user._id 
    }).select('-password');

    if (!worker) {
      return res.status(404).json({ message: 'Worker not found or not in your team' });
    }

    const [patients, recentVisits, tasks, messages] = await Promise.all([
      Patient.find({ assignedASHA: worker._id }).limit(50),
      VoiceRecord.find({ recordedBy: worker._id }).sort({ createdAt: -1 }).limit(10),
      AssignedTask.find({ ashaWorkerId: worker._id }).sort({ createdAt: -1 }),
      EmergencyMessage.find({ receiverWorkerIds: worker._id }).sort({ createdAt: -1 }).limit(5)
    ]);

    res.json({
      worker,
      patients,
      recentVisits,
      tasks,
      messages
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Send emergency broadcast to workers
 * @route   POST /api/supervisor/messages/send
 */
export const sendEmergencyMessage = async (req, res) => {
  try {
    const { receiverWorkerIds, title, message, priority } = req.body;

    if (!receiverWorkerIds || receiverWorkerIds.length === 0) {
      return res.status(400).json({ message: 'No recipients selected' });
    }

    const newMessage = await EmergencyMessage.create({
      senderSupervisorId: req.user._id,
      receiverWorkerIds,
      title,
      message,
      priority
    });

    res.status(201).json(newMessage);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Assign task to one or many workers
 * @route   POST /api/supervisor/tasks/assign
 */
export const assignTask = async (req, res) => {
  try {
    const { ashaWorkerIds, title, description, relatedPatientId, relatedVillage, dueDate, priority } = req.body;

    if (!ashaWorkerIds || ashaWorkerIds.length === 0) {
      return res.status(400).json({ message: 'No workers selected' });
    }

    const tasks = await Promise.all(
      ashaWorkerIds.map(workerId => 
        AssignedTask.create({
          supervisorId: req.user._id,
          ashaWorkerId: workerId,
          title,
          description,
          relatedPatientId,
          relatedVillage,
          dueDate,
          priority
        })
      )
    );

    res.status(201).json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get all tasks assigned by this supervisor
 * @route   GET /api/supervisor/tasks
 */
export const getMyTasks = async (req, res) => {
  try {
    const tasks = await AssignedTask.find({ supervisorId: req.user._id })
      .populate('ashaWorkerId', 'name village')
      .populate('relatedPatientId', 'name')
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get workers tasks (for ASHA view)
 * @route   GET /api/asha/tasks
 */
export const getWorkerTasks = async (req, res) => {
  try {
    const tasks = await AssignedTask.find({ ashaWorkerId: req.user._id })
      .populate('supervisorId', 'name')
      .sort({ dueDate: 1 });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Update task status (by Worker)
 * @route   PATCH /api/supervisor/tasks/:id/status
 */
export const updateTaskStatus = async (req, res) => {
  try {
    const task = await AssignedTask.findOneAndUpdate(
      { _id: req.params.id, ashaWorkerId: req.user._id },
      { status: req.body.status },
      { new: true }
    );

    if (!task) {
      return res.status(404).json({ message: 'Task not found or not assigned to you' });
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get all emergency messages sent by this supervisor
 * @route   GET /api/supervisor/messages
 */
export const getMyMessages = async (req, res) => {
  try {
    const messages = await EmergencyMessage.find({ senderSupervisorId: req.user._id })
      .populate('receiverWorkerIds', 'name village')
      .sort({ createdAt: -1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get messages for this worker
 * @route   GET /api/supervisor/asha/messages
 */
export const getWorkerMessages = async (req, res) => {
  try {
    const messages = await EmergencyMessage.find({ receiverWorkerIds: req.user._id })
      .populate('senderSupervisorId', 'name')
      .sort({ createdAt: -1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
