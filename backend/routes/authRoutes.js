import express from 'express';
import { body } from 'express-validator';
import { register, login, getMe, updateProfile, getSupervisors } from '../controllers/authController.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/auth/supervisors
router.get('/supervisors', getSupervisors);

// @route   POST /api/auth/register
router.post('/register', [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').isIn(['asha', 'doctor', 'supervisor', 'admin', 'citizen']).withMessage('Role must be asha, doctor, supervisor, admin, or citizen'),
], register);

// @route   POST /api/auth/login
router.post('/login', [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
], login);

// @route   GET /api/auth/me
router.get('/me', auth, getMe);

// @route   PUT /api/auth/me
router.put('/me', auth, updateProfile);

export default router;
