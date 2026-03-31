import { validationResult } from 'express-validator';
import Patient from '../models/Patient.js';

// @desc    Get all patients (filtered by ASHA's village for ASHA role)
// @route   GET /api/patients
// @access  Private
export const getPatients = async (req, res) => {
  try {
    const { village, severity, status, search } = req.query;
    const filter = {};

    // ASHA workers only see their village patients
    if (req.user.role === 'asha') {
      filter.village = req.user.village;
    } else if (village) {
      filter.village = village;
    }

    if (severity) filter.severity = severity;
    if (status) filter.status = status;
    if (search) {
      filter.name = { $regex: search, $options: 'i' };
    }

    const patients = await Patient.find(filter)
      .populate('assignedASHA', 'name phone village')
      .populate('assignedDoctor', 'name phone')
      .sort({ updatedAt: -1 });

    res.json({ count: patients.length, patients });
  } catch (error) {
    res.status(500).json({ message: error.message });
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
      assignedASHA: req.user._id,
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
