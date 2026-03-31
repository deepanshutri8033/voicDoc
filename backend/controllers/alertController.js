import { validationResult } from 'express-validator';
import Alert from '../models/Alert.js';
import { sendNotification } from '../services/notificationService.js';

// @desc    Get all alerts
// @route   GET /api/alerts
// @access  Private
export const getAlerts = async (req, res) => {
  try {
    const { status, severity, type } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (severity) filter.severity = severity;
    if (type) filter.type = type;

    // ASHA sees only alerts they created
    if (req.user.role === 'asha') {
      filter.createdBy = req.user._id;
    }

    const alerts = await Alert.find(filter)
      .populate('patient', 'name age gender village severity')
      .populate('createdBy', 'name role')
      .populate('assignedDoctor', 'name phone')
      .sort({ createdAt: -1 });

    res.json({ count: alerts.length, alerts });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create an alert
// @route   POST /api/alerts
// @access  Private
export const createAlert = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const alert = await Alert.create({
      ...req.body,
      createdBy: req.user._id,
    });

    // Send notification to the creator
    await sendNotification({
      userId: req.user._id,
      type: 'alert',
      title: `Alert Created: ${req.body.type}`,
      message: req.body.message,
      relatedAlert: alert._id,
      relatedPatient: req.body.patient,
      channels: ['inapp'],
    });

    const populatedAlert = await Alert.findById(alert._id)
      .populate('patient', 'name age gender village')
      .populate('createdBy', 'name role');

    res.status(201).json(populatedAlert);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update alert status
// @route   PUT /api/alerts/:id
// @access  Private
export const updateAlert = async (req, res) => {
  try {
    const alert = await Alert.findById(req.params.id);
    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }

    const { status, assignedDoctor } = req.body;

    if (status) alert.status = status;
    if (assignedDoctor) alert.assignedDoctor = assignedDoctor;
    if (status === 'resolved') {
      alert.resolvedAt = new Date();
      alert.resolvedBy = req.user._id;
    }

    await alert.save();

    const updated = await Alert.findById(alert._id)
      .populate('patient', 'name age gender village')
      .populate('createdBy', 'name role')
      .populate('assignedDoctor', 'name phone');

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
