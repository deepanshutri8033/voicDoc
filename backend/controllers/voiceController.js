import VoiceRecord from '../models/VoiceRecord.js';
import Patient from '../models/Patient.js';
import { transcribeAudio } from '../services/nvidiaASRService.js';
import { extractPatientData } from '../services/gptService.js';
import { analyzeRisk } from '../services/riskDetectionService.js';
import { sendNotification } from '../services/notificationService.js';

// @desc    Transcribe audio using Whisper
// @route   POST /api/voice/transcribe
// @access  Private
export const transcribe = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Audio file is required' });
    }

    const language = req.body.language || 'hi';
    const transcript = await transcribeAudio(req.file.path, language);

    // Create voice record with transcript
    const voiceRecord = await VoiceRecord.create({
      audioFilePath: req.file.path,
      transcript,
      language,
      recordedBy: req.user._id,
      processingStatus: 'completed',
    });

    res.json({
      id: voiceRecord._id,
      transcript,
      language,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Extract patient data from transcript using GPT
// @route   POST /api/voice/extract
// @access  Private
export const extract = async (req, res) => {
  try {
    const { transcript, voiceRecordId } = req.body;

    if (!transcript) {
      return res.status(400).json({ message: 'Transcript is required' });
    }

    const extractedData = await extractPatientData(transcript);

    // Update voice record if ID provided
    if (voiceRecordId) {
      await VoiceRecord.findByIdAndUpdate(voiceRecordId, {
        extractedData,
        processingStatus: 'extracting',
      });
    }

    res.json({ extractedData });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Full pipeline: audio → Whisper → GPT → store & analyze
// @route   POST /api/voice/process
// @access  Private
export const processVoice = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Audio file is required' });
    }

    const language = req.body.language || 'hi';

    // Step 1: Transcribe with Whisper
    const transcript = await transcribeAudio(req.file.path, language);

    // Step 2: Extract data with GPT
    const extractedData = await extractPatientData(transcript);

    // Step 3: Create or update patient record
    let patient = null;
    if (extractedData.patientName) {
      patient = await Patient.findOne({
        name: { $regex: new RegExp(extractedData.patientName, 'i') },
        village: req.user.village,
      });

      if (!patient) {
        patient = await Patient.create({
          name: extractedData.patientName,
          age: extractedData.age,
          gender: extractedData.gender,
          symptoms: extractedData.symptoms.map(s => s.label),
          severity: extractedData.severity,
          vitals: extractedData.vitals,
          assignedASHA: req.user._id,
          village: req.user.village,
        });
      } else {
        // Update existing patient with new visit data
        patient.symptoms = extractedData.symptoms.map(s => s.label);
        patient.severity = extractedData.severity;
        patient.vitals = extractedData.vitals;
        patient.lastVisitDate = new Date();
        patient.visits.push({
          notes: transcript,
          symptoms: extractedData.symptoms.map(s => s.label),
          vitals: extractedData.vitals,
          severity: extractedData.severity,
          recordedBy: req.user._id,
        });
        await patient.save();
      }
    }

    // Step 4: Run risk detection
    const riskAnalysis = analyzeRisk({
      ...extractedData,
      transcript,
      symptoms: extractedData.symptoms,
    });

    // Update patient risk status
    if (patient && riskAnalysis.isHighRisk) {
      patient.isHighRisk = true;
      patient.riskFactors = riskAnalysis.risks.map(r => r.label);
      await patient.save();
    }

    // Step 5: Save voice record
    const voiceRecord = await VoiceRecord.create({
      audioFilePath: req.file.path,
      transcript,
      language,
      extractedData,
      patient: patient?._id,
      recordedBy: req.user._id,
      processed: true,
      processingStatus: 'completed',
    });

    // Step 6: Send notification if high risk
    if (riskAnalysis.isHighRisk) {
      await sendNotification({
        userId: req.user._id,
        type: 'alert',
        title: `Risk Alert: ${extractedData.patientName || 'Patient'}`,
        message: riskAnalysis.recommendations[0] || 'High-risk condition detected',
        relatedPatient: patient?._id,
        channels: ['inapp'],
      });
    }

    res.json({
      success: true,
      transcript,
      extractedData: {
        patient_name: extractedData.patient_name || extractedData.patientName || '',
        symptoms: extractedData.symptoms || '',
        duration: extractedData.duration || '',
        condition: extractedData.condition || '',
        vitals: extractedData.vitals || {}
      },
      riskAnalysis
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get voice record by ID
// @route   GET /api/voice/:id
// @access  Private
export const getVoiceRecord = async (req, res) => {
  try {
    const record = await VoiceRecord.findById(req.params.id)
      .populate('patient', 'name age gender')
      .populate('recordedBy', 'name village');

    if (!record) {
      return res.status(404).json({ message: 'Voice record not found' });
    }

    res.json(record);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
