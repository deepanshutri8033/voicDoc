import mongoose from 'mongoose';

const vaccinationSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  vaccineName: {
    type: String,
    required: [true, 'Vaccine name is required'],
  },
  dose: {
    type: String,
    default: 'Dose 1',
  },
  dueDate: {
    type: Date,
    required: [true, 'Due date is required'],
  },
  location: {
    type: String,
    default: 'PHC Center',
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'missed', 'upcoming'],
    default: 'upcoming',
  },
  completedDate: Date,
  notes: String,
  administeredBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

vaccinationSchema.index({ patient: 1, status: 1 });

const Vaccination = mongoose.model('Vaccination', vaccinationSchema);
export default Vaccination;
