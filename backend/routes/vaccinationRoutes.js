import express from 'express';
import Vaccination from '../models/Vaccination.js';
import auth from '../middleware/auth.js';
import roleAuth from '../middleware/roleAuth.js';

const router = express.Router();
router.use(auth);

// @route   GET /api/vaccinations/me — citizen gets their own vaccinations
router.get('/me', async (req, res) => {
  try {
    const vaccinations = await Vaccination.find({ patient: req.user._id })
      .sort({ dueDate: 1 });
    res.json(vaccinations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/vaccinations/upcoming — next due vaccinations
router.get('/upcoming', async (req, res) => {
  try {
    const filter = { status: { $in: ['upcoming', 'pending'] } };
    if (req.user.role === 'citizen') {
      filter.patient = req.user._id;
    }
    const vaccinations = await Vaccination.find(filter)
      .populate('patient', 'name village')
      .sort({ dueDate: 1 })
      .limit(10);
    res.json(vaccinations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/vaccinations — ASHA/Doctor creates vaccination entry
router.post('/', roleAuth('asha', 'doctor', 'admin'), async (req, res) => {
  try {
    const vaccination = await Vaccination.create(req.body);
    res.status(201).json(vaccination);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/vaccinations/:id — update status
router.put('/:id', roleAuth('asha', 'doctor', 'admin'), async (req, res) => {
  try {
    const vaccination = await Vaccination.findByIdAndUpdate(
      req.params.id, req.body, { new: true }
    );
    if (!vaccination) return res.status(404).json({ message: 'Not found' });
    res.json(vaccination);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
