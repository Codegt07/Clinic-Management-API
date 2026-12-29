const express = require('express');
const { authenticate, authorize } = require('../middlewares/auth');
const { createAppointment, listAppointments, updateStatus } = require('../controllers/appointmentController');

const router = express.Router();

router.post('/', authenticate, authorize('PATIENT'), createAppointment);
router.get('/', authenticate, listAppointments);
router.patch('/:id/status', authenticate, authorize('DOCTOR'), updateStatus);

module.exports = router;
