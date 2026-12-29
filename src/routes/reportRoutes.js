const express = require('express');
const { authenticate, authorize } = require('../middlewares/auth');
const { upload } = require('../utils/upload');
const { uploadReport, getMyReports, getPatientReports, downloadReport, deleteReport } = require('../controllers/reportController');

const router = express.Router();

function uploadSingle(req, res, next) {
  upload.single('report')(req, res, function (err) {
    if (err) {
      return res.status(400).json({
        message: err.message
      });
    }
    next();
  });
}

router.post('/', authenticate, authorize('PATIENT'), uploadSingle, uploadReport);
router.get('/', authenticate, authorize('PATIENT'), getMyReports);
router.get('/patients/:patientId', authenticate, authorize('DOCTOR'), getPatientReports);
router.get('/:id/download', authenticate, downloadReport);
router.delete('/:id', authenticate, authorize('PATIENT'), deleteReport);

module.exports = router;
