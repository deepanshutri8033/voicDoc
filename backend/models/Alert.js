import mongoose from 'mongoose';

const alertSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true,
  },
  type: {
    type: String,
    enum: ['emergency', 'risk', 'followup'],
    required: true,
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  recommendation: String,
  symptoms: [String],
  status: {
    type: String,
    enum: ['pending', 'sent', 'acknowledged', 'resolved'],
    default: 'pending',
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  assignedDoctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  resolvedAt: Date,
  resolvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

alertSchema.index({ status: 1, severity: 1 });

const Alert = mongoose.model('Alert', alertSchema);
export default Alert;
