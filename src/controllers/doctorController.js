const db = require('../db');

async function searchDoctors(req, res) {
  const specialization = req.query.specialization;

  try {
    let sql = "SELECT id, name, email, specialization FROM users WHERE role = 'DOCTOR'";
    const params = [];

    if (specialization) {
      sql += ' AND specialization LIKE ?';
      params.push(`%${specialization}%`);
    }

    const [rows] = await db.query(sql, params);

    res.status(200).json({
      doctors: rows
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: 'Could not fetch doctors'
    });
  }
}

async function viewPatient(req, res) {
  const doctorId = req.user.id;
  const patientId = req.params.patientId;

  try {
    const [patients] = await db.query(
      "SELECT id FROM users WHERE id = ? AND role = 'PATIENT'",
      [patientId]
    );

    if (patients.length === 0) {
      return res.status(404).json({
        message: 'Patient not found'
      });
    }

    const [appointments] = await db.query(
      "SELECT id FROM appointments WHERE doctor_id = ? AND patient_id = ? AND status IN ('ACCEPTED', 'COMPLETED')",
      [doctorId, patientId]
    );

    if (appointments.length === 0) {
      return res.status(403).json({
        message: 'You can view this patient only after an accepted appointment'
      });
    }

    const [profiles] = await db.query(
      `SELECT u.id, u.name, u.email, p.dob, p.blood_group, p.allergies
       FROM users u JOIN patient_profiles p ON p.user_id = u.id
       WHERE u.id = ?`,
      [patientId]
    );

    res.status(200).json({
      patient: profiles[0]
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: 'Could not fetch patient'
    });
  }
}

module.exports = { searchDoctors, viewPatient };
