import mongoose from 'mongoose';

const voiceRecordSchema = new mongoose.Schema({
  audioFilePath: String,
  transcript: {
    type: String,
    required: true,
  },
  language: {
    type: String,
    default: 'hi', // Hindi default for rural India
  },
  extractedData: {
    patientName: String,
    age: String,
    gender: String,
    symptoms: [{ label: String, icon: String }],
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
    },
    severityScore: Number,
    recommendation: String,
    vitals: {
      temperature: String,
      weight: String,
      bloodPressure: String,
      heartRate: String,
    },
  },
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
  },
  recordedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  processed: {
    type: Boolean,
    default: false,
  },
  processingStatus: {
    type: String,
    enum: ['pending', 'transcribing', 'extracting', 'completed', 'failed'],
    default: 'pending',
  },
}, {
  timestamps: true,
});

const VoiceRecord = mongoose.model('VoiceRecord', voiceRecordSchema);
export default VoiceRecord;
