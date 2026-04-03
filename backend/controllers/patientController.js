import { validationResult } from 'express-validator';
import Patient from '../models/Patient.js';
import User from '../models/User.js';

// @desc    Get all patients (filtered by ASHA's village for ASHA role)
// @route   GET /api/patients
// @access  Private
export const getPatients = async (req, res) => {
  try {
    const { village, severity, status, search } = req.query;
    const filter = {};

    if (!req.user) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    // ASHA workers only see their village patients
    if (req.user.role === 'asha') {
      if (!req.user.village) {
        console.warn(`⚠️  ASHA worker ${req.user.name} (${req.user._id}) has no assigned village`);
        return res.json({ count: 0, patients: [], message: 'No village assigned to this ASHA worker' });
      }
      filter.village = req.user.village;
    } else if (req.user.role === 'supervisor') {
      // Supervisors see all villages in their team
      const teamWorkers = await User.find({ supervisorId: req.user._id });
      const teamVillages = teamWorkers.map(w => w.village).filter(Boolean);
      
      if (teamVillages.length === 0) {
        console.warn(`⚠️  Supervisor ${req.user.name} (${req.user._id}) has no workers in their team`);
        return res.json({ count: 0, patients: [], message: 'No workers or villages assigned to your team' });
      }

      if (village) {
        // If a specific village is requested, check if it's in the team's villages
        if (teamVillages.includes(village)) {
          filter.village = village;
        } else {
          // If not in team, return empty (unauthorized village access)
          return res.json({ count: 0, patients: [], message: 'Requested village is not in your assigned sector' });
        }
      } else {
        // Default: show all patients in team's villages
        filter.village = { $in: teamVillages };
      }
    } else if (village) {
      filter.village = village;
    }

    if (severity) filter.severity = severity;
    if (status) filter.status = status;
    if (search) {
      filter.name = { $regex: search, $options: 'i' };
    }

    console.log(`🔍 Fetching patients with filter: ${JSON.stringify(filter)}`);
    const patients = await Patient.find(filter)
      .populate('assignedASHA', 'name phone village')
      .populate('assignedDoctor', 'name phone')
      .sort({ updatedAt: -1 });

    res.json({ count: patients.length, patients });
  } catch (error) {
    console.error('❌ Error in getPatients:', error);
    res.status(500).json({ 
      message: 'Failed to retrieve patients', 
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

// @desc    Get single patient
// @route   GET /api/patients/:id
// @access  Private
export const getPatient = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id)
      .populate('assignedASHA', 'name phone village')
      .populate('assignedDoctor', 'name phone')
      .populate('visits.recordedBy', 'name');

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    res.json(patient);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a patient
// @route   POST /api/patients
// @access  Private
export const createPatient = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const patientData = {
      ...req.body,
      assignedASHA: req.user.role === 'asha' ? req.user._id : req.body.assignedASHA,
      village: req.body.village || req.user.village,
    };

    const patient = await Patient.create(patientData);
    res.status(201).json(patient);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a patient
// @route   PUT /api/patients/:id
// @access  Private
export const updatePatient = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    const updatedPatient = await Patient.findByIdAndUpdate(
      req.params.id,
      { ...req.body, lastVisitDate: new Date() },
      { new: true, runValidators: true }
    );

    res.json(updatedPatient);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a patient
// @route   DELETE /api/patients/:id
// @access  Private (Admin/Doctor only)
export const deletePatient = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    await Patient.findByIdAndDelete(req.params.id);
    res.json({ message: 'Patient removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add a visit to a patient
// @route   POST /api/patients/:id/visits
// @access  Private
export const addVisit = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    const visit = {
      ...req.body,
      recordedBy: req.user._id,
      date: new Date(),
    };

    patient.visits.push(visit);
    patient.lastVisitDate = new Date();
    await patient.save();

    res.status(201).json(patient);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get patient history for authenticated citizen
// @route   GET /api/patients/me/history
// @access  Private (Citizen only)
export const getPatientHistory = async (req, res) => {
  try {
    const userPhone = req.user.phone || "";
    const userName = req.user.name || "";

    const patient = await Patient.findOne({ 
      $or: [
        { phone: userPhone },
        { name: userName }
      ] 
    });

    if (!patient) {
      return res.json([]);
    }

    const sortedVisits = (patient.visits || []).sort((a, b) => new Date(b.date) - new Date(a.date));
    res.json(sortedVisits);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
