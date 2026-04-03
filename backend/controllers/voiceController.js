import VoiceRecord from '../models/VoiceRecord.js';
import Patient from '../models/Patient.js';
import { transcribe as transcribeVoice } from '../services/transcriptionService.js';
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
    const transcript = await transcribeVoice(req.file.path, language);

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
  const requestId = Date.now().toString(36);
  console.log(`[${requestId}] 🚀 [Voice/Process] Request started`);

  try {
    // 1. Validate audio file
    if (!req.file) {
      console.error(`[${requestId}] ❌ [Voice/Process] No audio file provided`);
      return res.status(400).json({ 
        success: false, 
        message: 'No voice recording received', 
        error: 'req.file is missing' 
      });
    }

    console.log(`[${requestId}] 📁 [Voice/Process] Audio file: ${req.file.originalname} (${req.file.size} bytes)`);
    const language = req.body.language || 'hi';
    console.log(`[${requestId}] 🌐 [Voice/Process] Language: ${language}`);

    // 2. Transcription
    console.log(`[${requestId}] 🎙️ [Voice/Process] Transcribing...`);
    let transcript;
    try {
      transcript = await transcribeVoice(req.file.path, language);
      console.log(`[${requestId}] ✅ [Voice/Process] Transcription success: "${transcript.substring(0, 50)}..."`);
    } catch (err) {
      console.error(`[${requestId}] ❌ [Voice/Process] Transcription failed: ${err.message}`);
      return res.status(500).json({ success: false, message: 'Transcription failure', error: err.message });
    }

    // 3. AI Extraction
    console.log(`[${requestId}] 🤖 [Voice/Process] Extracting clinical data with GPT...`);
    let extractedData;
    try {
      extractedData = await extractPatientData(transcript, language);
      console.log(`[${requestId}] ✅ [Voice/Process] Extraction success`);
    } catch (err) {
      console.error(`[${requestId}] ❌ [Voice/Process] Extraction failed: ${err.message}`);
      return res.status(500).json({ success: false, message: 'Data extraction failure', error: err.message });
    }

    // 4. Persistence & Business Logic
    let patient = null;
    console.log(`[${requestId}] 🏥 [Voice/Process] Processing patient record for: ${extractedData.patientName}`);
    
    if (extractedData.patientName) {
      patient = await Patient.findOne({
        name: { $regex: new RegExp(extractedData.patientName, 'i') },
        village: req.user.village,
      });

      if (!patient) {
        console.log(`[${requestId}] 🆕 [Voice/Process] Creating new patient record`);
        patient = await Patient.create({
          name: extractedData.patientName,
          age: extractedData.age,
          gender: extractedData.gender,
          symptoms: extractedData.symptoms?.map(s => typeof s === 'object' ? s.label || s.symptom : s) || [],
          severity: extractedData.severity || 'low',
          vitals: extractedData.vitals || {},
          assignedASHA: req.user._id,
          village: req.user.village,
        });
      } else {
        console.log(`[${requestId}] 📝 [Voice/Process] Updating existing patient record`);
        const newSymptoms = extractedData.symptoms?.map(s => typeof s === 'object' ? s.label || s.symptom : s) || [];
        patient.symptoms = newSymptoms;
        patient.severity = extractedData.severity || patient.severity;
        patient.vitals = { ...patient.vitals, ...(extractedData.vitals || {}) };
        patient.lastVisitDate = new Date();
        patient.visits.push({
          notes: transcript,
          symptoms: newSymptoms,
          vitals: extractedData.vitals || {},
          severity: extractedData.severity || 'low',
          recordedBy: req.user._id,
          createdAt: new Date()
        });
        await patient.save();
      }
    }

    // 5. Risk Analysis
    console.log(`[${requestId}] ⚠️ [Voice/Process] Analyzing risks...`);
    const riskAnalysis = analyzeRisk({
      ...extractedData,
      transcript,
      symptoms: extractedData.symptoms || [],
    });

    if (patient && riskAnalysis.isHighRisk) {
      patient.isHighRisk = true;
      patient.riskFactors = riskAnalysis.risks?.map(r => typeof r === 'object' ? r.label : r) || [];
      await patient.save();
      console.log(`[${requestId}] 🚨 [Voice/Process] HIGH RISK DETECTED`);
    }

    // 6. Voice Record Logging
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

    // 7. Notifications
    if (riskAnalysis.isHighRisk) {
      await sendNotification({
        userId: req.user._id,
        type: 'alert',
        title: `Risk Alert: ${extractedData.patientName || 'Patient'}`,
        message: riskAnalysis.recommendations?.[0] || 'High-risk condition detected',
        relatedPatient: patient?._id,
        channels: ['inapp'],
      });
    }

    console.log(`[${requestId}] 🎉 [Voice/Process] Completed successfully`);
    
    // Return standardized response
    res.json({
      success: true,
      transcript,
      extractedData: {
        patient_name: extractedData.patientName || '',
        symptoms: extractedData.symptoms || [],
        duration: extractedData.duration || '',
        condition: extractedData.condition || '',
        vitals: extractedData.vitals || {}
      },
      riskAnalysis,
      voiceRecordId: voiceRecord._id
    });

  } catch (error) {
    console.error(`[${requestId}] 🔥 [Voice/Process] CRITICAL ERROR: ${error.stack}`);
    res.status(500).json({ 
      success: false, 
      message: "Failed to process audio", 
      error: error.message 
    });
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
