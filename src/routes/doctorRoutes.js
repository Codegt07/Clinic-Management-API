const express = require('express');
const { authenticate, authorize } = require('../middlewares/auth');
const { searchDoctors, viewPatient } = require('../controllers/doctorController');

const router = express.Router();

router.get('/', authenticate, searchDoctors);
router.get('/patients/:patientId', authenticate, authorize('DOCTOR'), viewPatient);

module.exports = router;
