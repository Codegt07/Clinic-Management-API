const express = require('express');
const { authenticate, authorize } = require('../middlewares/auth');
const { getMyProfile, updateMyProfile } = require('../controllers/patientController');

const router = express.Router();

router.get('/me/profile', authenticate, authorize('PATIENT'), getMyProfile);
router.put('/me/profile', authenticate, authorize('PATIENT'), updateMyProfile);

module.exports = router;
