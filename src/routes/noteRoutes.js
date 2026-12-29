const express = require('express');
const { authenticate, authorize } = require('../middlewares/auth');
const { addNote, listNotes, editNote, deleteNote } = require('../controllers/noteController');

const router = express.Router();

router.post('/', authenticate, authorize('DOCTOR'), addNote);
router.get('/appointments/:appointmentId', authenticate, listNotes);
router.put('/:id', authenticate, authorize('DOCTOR'), editNote);
router.delete('/:id', authenticate, authorize('DOCTOR'), deleteNote);

module.exports = router;
