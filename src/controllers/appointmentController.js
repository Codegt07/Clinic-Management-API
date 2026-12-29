const db = require('../db');
const { sendEmail } = require('../utils/mailer');

async function createAppointment(req, res) {
  const patientId = req.user.id;
  const { doctor_id, appointment_date, reason } = req.body;

  if (!doctor_id || !appointment_date || !reason) {
    return res.status(400).json({
      message: 'doctor_id, appointment_date and reason are required'
    });
  }

  try {
    const [doctors] = await db.query(
      "SELECT id, name, email FROM users WHERE id = ? AND role = 'DOCTOR'",
      [doctor_id]
    );

    if (doctors.length === 0) {
      return res.status(404).json({
        message: 'Doctor not found'
      });
    }

    const [result] = await db.query(
      'INSERT INTO appointments (patient_id, doctor_id, appointment_date, reason) VALUES (?, ?, ?, ?)',
      [patientId, doctor_id, appointment_date, reason]
    );

    const doctor = doctors[0];

    const [patients] = await db.query(
      'SELECT name, email FROM users WHERE id = ?',
      [patientId]
    );

    await sendEmail(
      doctor.email,
      'New appointment request',
      `Hello Dr. ${doctor.name}, you have a new appointment request from ${patients[0].name}. Reason: ${reason}`
    );

    res.status(201).json({
      message: 'Appointment requested',
      appointment_id: result.insertId
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: 'Could not create appointment'
    });
  }
}

async function listAppointments(req, res) {
  try {
    let sql = '';
    let params = [];

    if (req.user.role === 'PATIENT') {
      sql = `SELECT a.id, a.appointment_date, a.reason, a.status,
                    u.name AS doctor_name, u.specialization
             FROM appointments a
             JOIN users u ON u.id = a.doctor_id
             WHERE a.patient_id = ?`;
      params = [req.user.id];
    } else {
      sql = `SELECT a.id, a.appointment_date, a.reason, a.status,
                    u.name AS patient_name
             FROM appointments a
             JOIN users u ON u.id = a.patient_id
             WHERE a.doctor_id = ?`;
      params = [req.user.id];
    }

    const [rows] = await db.query(sql, params);

    res.status(200).json({
      appointments: rows
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: 'Could not fetch appointments'
    });
  }
}

async function updateStatus(req, res) {
  const doctorId = req.user.id;
  const appointmentId = req.params.id;
  const { status } = req.body;

  if (!['ACCEPTED', 'REJECTED', 'COMPLETED'].includes(status)) {
    return res.status(400).json({
      message: 'status must be ACCEPTED, REJECTED or COMPLETED'
    });
  }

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

    if (appointment.doctor_id !== doctorId) {
      return res.status(403).json({
        message: 'Only the assigned doctor can update this appointment'
      });
    }

    if (appointment.status === 'REQUESTED' && status !== 'ACCEPTED' && status !== 'REJECTED') {
      return res.status(400).json({
        message: 'A REQUESTED appointment can only be ACCEPTED or REJECTED'
      });
    }

    if (appointment.status === 'ACCEPTED' && status !== 'COMPLETED') {
      return res.status(400).json({
        message: 'An ACCEPTED appointment can only be marked COMPLETED'
      });
    }

    if (appointment.status === 'REJECTED' || appointment.status === 'COMPLETED') {
      return res.status(400).json({
        message: 'This appointment is already ' + appointment.status
      });
    }

    if (status === 'COMPLETED') {
      const [notes] = await db.query(
        'SELECT id FROM doctor_notes WHERE appointment_id = ?',
        [appointmentId]
      );

      if (notes.length === 0) {
        return res.status(400).json({
          message: 'Add your notes before marking the appointment completed'
        });
      }
    }

    await db.query(
      'UPDATE appointments SET status = ? WHERE id = ?',
      [status, appointmentId]
    );

    if (status === 'ACCEPTED' || status === 'REJECTED') {
      const [patients] = await db.query(
        'SELECT name, email FROM users WHERE id = ?',
        [appointment.patient_id]
      );
      const [doctors] = await db.query(
        'SELECT name FROM users WHERE id = ?',
        [doctorId]
      );

      await sendEmail(
        patients[0].email,
        'Your appointment has been ' + status.toLowerCase(),
        `Hello ${patients[0].name}, Dr. ${doctors[0].name} has ${status.toLowerCase()} your appointment request.`
      );
    }

    res.status(200).json({
      message: 'Appointment status updated to ' + status
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: 'Could not update appointment'
    });
  }
}

module.exports = { createAppointment, listAppointments, updateStatus };
