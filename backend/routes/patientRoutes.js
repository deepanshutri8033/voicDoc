import express from 'express';
import { body } from 'express-validator';
import { getPatients, getPatient, createPatient, updatePatient, deletePatient, addVisit, getPatientHistory } from '../controllers/patientController.js';
import auth from '../middleware/auth.js';
import roleAuth from '../middleware/roleAuth.js';

const router = express.Router();

// All routes require authentication
router.use(auth);

// @route   GET /api/patients/me/history
router.get('/me/history', getPatientHistory);

// @route   GET /api/patients
router.get('/', getPatients);

// @route   GET /api/patients/:id
router.get('/:id', getPatient);

// @route   POST /api/patients
router.post('/', [
  body('name').notEmpty().withMessage('Patient name is required'),
], createPatient);

// @route   PUT /api/patients/:id
router.put('/:id', updatePatient);

// @route   DELETE /api/patients/:id (admin/doctor only)
router.delete('/:id', roleAuth('admin', 'doctor'), deletePatient);

// @route   POST /api/patients/:id/visits
router.post('/:id/visits', addVisit);

export default router;
