import Patient from '../models/Patient.js';
import { analyzeRisk, batchAnalyzeRisk } from '../services/riskDetectionService.js';
import { sendNotification } from '../services/notificationService.js';
import Alert from '../models/Alert.js';

// @desc    Analyze a specific patient for risks
// @route   POST /api/risk/analyze
// @access  Private
export const analyzePatientRisk = async (req, res) => {
  try {
    const { patientId, symptoms, vitals, transcript, age, conditions } = req.body;

    let patientData = { symptoms, vitals, transcript, age, conditions };

    // If patientId provided, fetch from DB
    if (patientId) {
      const patient = await Patient.findById(patientId);
      if (!patient) {
        return res.status(404).json({ message: 'Patient not found' });
      }
      patientData = {
        ...patient.toObject(),
        transcript: transcript || '',
      };
    }

    const riskResult = analyzeRisk(patientData);

    // Auto-create alert if high risk
    if (riskResult.isHighRisk && patientId) {
      const alert = await Alert.create({
        patient: patientId,
        type: riskResult.overallSeverity === 'critical' ? 'emergency' : 'risk',
        severity: riskResult.overallSeverity,
        message: riskResult.recommendations[0] || 'High risk detected',
        recommendation: riskResult.recommendations.join('. '),
        symptoms: riskResult.risks.map(r => r.label),
        createdBy: req.user._id,
      });

      // Update patient risk status
      await Patient.findByIdAndUpdate(patientId, {
        isHighRisk: true,
        riskFactors: riskResult.risks.map(r => r.label),
        severity: riskResult.overallSeverity,
      });

      // Send notification
      await sendNotification({
        userId: req.user._id,
        type: 'alert',
        title: `Risk Alert: ${patientData.name || 'Patient'}`,
        message: riskResult.recommendations[0],
        relatedAlert: alert._id,
        relatedPatient: patientId,
        channels: ['inapp'],
      });

      riskResult.alertId = alert._id;
    }

    res.json(riskResult);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all high-risk patients
// @route   GET /api/risk/high-risk
// @access  Private
export const getHighRiskPatients = async (req, res) => {
  try {
    const filter = { isHighRisk: true };

    // ASHA sees only their village
    if (req.user.role === 'asha') {
      filter.village = req.user.village;
    }

    const patients = await Patient.find(filter)
      .populate('assignedASHA', 'name phone')
      .populate('assignedDoctor', 'name phone')
      .sort({ severity: -1, updatedAt: -1 });

    // Re-run risk analysis on each
    const results = batchAnalyzeRisk(patients.map(p => p.toObject()));

    res.json({
      count: patients.length,
      patients: patients.map((p, i) => ({
        ...p.toObject(),
        riskAnalysis: results[i],
      })),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
