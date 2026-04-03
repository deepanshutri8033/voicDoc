import mongoose from 'mongoose';

const visitSchema = new mongoose.Schema({
  date: { type: Date, default: Date.now },
  notes: String,
  symptoms: [String],
  vitals: {
    temperature: String,
    weight: String,
    bloodPressure: String,
    heartRate: String,
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'low',
  },
  recordedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  doctorAdvice: String,
});

const patientSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Patient name is required'],
    trim: true,
  },
  age: String,
  gender: {
    type: String,
    enum: ['male', 'female', 'other'],
  },
  village: String,
  district: String,
  phone: String,
  address: String,
  conditions: [String],
  symptoms: [String],
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'low',
  },
  assignedASHA: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  assignedDoctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  vitals: {
    temperature: String,
    weight: String,
    bloodPressure: String,
    heartRate: String,
    oxygenLevel: String,
  },
  visits: [visitSchema],
  isHighRisk: {
    type: Boolean,
    default: false,
  },
  riskFactors: [String],
  lastVisitDate: Date,
  location: {
    lat: Number,
    lng: Number,
  },
  doctorAdvice: String,
  status: {
    type: String,
    enum: ['active', 'recovered', 'referred', 'critical'],
    default: 'active',
  },
}, {
  timestamps: true,
});

// Index for efficient queries
patientSchema.index({ village: 1, severity: 1 });
patientSchema.index({ assignedASHA: 1 });

const Patient = mongoose.model('Patient', patientSchema);
export default Patient;
