const db = require('../db');

async function addNote(req, res) {
  const doctorId = req.user.id;
  const { appointment_id, note } = req.body;

  if (!appointment_id || !note) {
    return res.status(400).json({
      message: 'appointment_id and note are required'
    });
  }

  try {
    const [rows] = await db.query(
      'SELECT * FROM appointments WHERE id = ?',
      [appointment_id]
    );
    const appointment = rows[0];

    if (!appointment) {
      return res.status(404).json({
        message: 'Appointment not found'
      });
    }

    if (appointment.doctor_id !== doctorId) {
      return res.status(403).json({
        message: 'Only the assigned doctor can add notes to this appointment'
      });
    }

    const [existing] = await db.query(
      'SELECT id FROM doctor_notes WHERE appointment_id = ?',
      [appointment_id]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        message: 'A note already exists for this appointment, you can edit it'
      });
    }

    const [result] = await db.query(
      'INSERT INTO doctor_notes (appointment_id, doctor_id, patient_id, note) VALUES (?, ?, ?, ?)',
      [appointment_id, doctorId, appointment.patient_id, note]
    );

    res.status(201).json({
      message: 'Note added',
      note_id: result.insertId
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: 'Could not add note'
    });
  }
}

async function listNotes(req, res) {
  const appointmentId = req.params.appointmentId;

  try {
    const [rows] = await db.query(
      'SELECT * FROM appointments WHERE id = ?',
      [appointmentId]
    );
    const appointment = rows[0];

    if (!appointment) {
      return res.status(404).json({
        message: 'Appointment not found'
      });
    }

    const isPatient = req.user.role === 'PATIENT' && appointment.patient_id === req.user.id;
    const isDoctor = req.user.role === 'DOCTOR' && appointment.doctor_id === req.user.id;

    if (!isPatient && !isDoctor) {
      return res.status(403).json({
        message: 'You cannot read notes of this appointment'
      });
    }

    const [notes] = await db.query(
      `SELECT n.id, n.note, n.created_at, u.name AS doctor_name
       FROM doctor_notes n
       JOIN users u ON u.id = n.doctor_id
       WHERE n.appointment_id = ?`,
      [appointmentId]
    );

    res.status(200).json({
      notes: notes
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: 'Could not fetch notes'
    });
  }
}

async function editNote(req, res) {
  const doctorId = req.user.id;
  const noteId = req.params.id;
  const { note } = req.body;

  if (!note) {
    return res.status(400).json({
      message: 'note is required'
    });
  }

  try {
    const [rows] = await db.query(
      'SELECT * FROM doctor_notes WHERE id = ?',
      [noteId]
    );
    const found = rows[0];

    if (!found) {
      return res.status(404).json({
        message: 'Note not found'
      });
    }

    if (found.doctor_id !== doctorId) {
      return res.status(403).json({
        message: 'Only the doctor who wrote the note can edit it'
      });
    }

    await db.query(
      'UPDATE doctor_notes SET note = ? WHERE id = ?',
      [note, noteId]
    );

    res.status(200).json({
      message: 'Note updated'
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: 'Could not update note'
    });
  }
}

async function deleteNote(req, res) {
  const doctorId = req.user.id;
  const noteId = req.params.id;

  try {
    const [rows] = await db.query(
      'SELECT * FROM doctor_notes WHERE id = ?',
      [noteId]
    );
    const found = rows[0];

    if (!found) {
      return res.status(404).json({
        message: 'Note not found'
      });
    }

    if (found.doctor_id !== doctorId) {
      return res.status(403).json({
        message: 'Only the doctor who wrote the note can delete it'
      });
    }

    await db.query(
      'DELETE FROM doctor_notes WHERE id = ?',
      [noteId]
    );

    res.status(200).json({
      message: 'Note deleted'
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: 'Could not delete note'
    });
  }
}

module.exports = { addNote, listNotes, editNote, deleteNote };
