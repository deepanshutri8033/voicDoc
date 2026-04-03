import mongoose from 'mongoose';

const assignedTaskSchema = new mongoose.Schema({
  supervisorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  ashaWorkerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: {
    type: String,
    required: [true, 'Task title is required'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Task description is required'],
  },
  relatedPatientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
  },
  relatedVillage: String,
  dueDate: {
    type: Date,
    required: [true, 'Due date is required'],
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium',
  },
  status: {
    type: String,
    enum: ['assigned', 'in progress', 'completed', 'overdue'],
    default: 'assigned',
  },
}, {
  timestamps: true,
});

const AssignedTask = mongoose.model('AssignedTask', assignedTaskSchema);
export default AssignedTask;
