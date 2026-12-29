const path = require('path');
const fs = require('fs');
const db = require('../db');
const { uploadDir } = require('../utils/upload');

async function canDoctorAccessPatient(doctorId, patientId) {
  const [rows] = await db.query(
    "SELECT id FROM appointments WHERE doctor_id = ? AND patient_id = ? AND status IN ('ACCEPTED', 'COMPLETED')",
    [doctorId, patientId]
  );
  return rows.length > 0;
}

async function uploadReport(req, res) {
  const patientId = req.user.id;
  const file = req.file;
  const title = req.body.title;

  if (!file) {
    return res.status(400).json({
      message: 'Please attach a report file'
    });
  }

  if (!title) {
    return res.status(400).json({
      message: 'Please give a title for the report'
    });
  }

  try {
    const [result] = await db.query(
      'INSERT INTO reports (patient_id, title, file_name, stored_name, mime_type, size) VALUES (?, ?, ?, ?, ?, ?)',
      [patientId, title, file.originalname, file.filename, file.mimetype, file.size]
    );

    res.status(201).json({
      message: 'Report uploaded',
      report_id: result.insertId
    });
  } catch (err) {
    console.error(err);
    fs.unlinkSync(path.join(uploadDir, file.filename));
    res.status(500).json({
      message: 'Could not save report'
    });
  }
}

async function getMyReports(req, res) {
  try {
    const [rows] = await db.query(
      'SELECT id, title, file_name, mime_type, size, created_at FROM reports WHERE patient_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );

    res.status(200).json({
      reports: rows
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: 'Could not fetch reports'
    });
  }
}

async function getPatientReports(req, res) {
  const doctorId = req.user.id;
  const patientId = req.params.patientId;

  try {
    const allowed = await canDoctorAccessPatient(doctorId, patientId);

    if (!allowed) {
      return res.status(403).json({
        message: 'You can view reports only after an accepted appointment'
      });
    }

    const [rows] = await db.query(
      'SELECT id, title, file_name, mime_type, size, created_at FROM reports WHERE patient_id = ? ORDER BY created_at DESC',
      [patientId]
    );

    res.status(200).json({
      reports: rows
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: 'Could not fetch reports'
    });
  }
}

async function downloadReport(req, res) {
  try {
    const [rows] = await db.query(
      'SELECT * FROM reports WHERE id = ?',
      [req.params.id]
    );
    const report = rows[0];

    if (!report) {
      return res.status(404).json({
        message: 'Report not found'
      });
    }

    let allowed = false;

    if (req.user.role === 'PATIENT') {
      allowed = report.patient_id === req.user.id;
    } else {
      allowed = await canDoctorAccessPatient(req.user.id, report.patient_id);
    }

    if (!allowed) {
      return res.status(403).json({
        message: 'You cannot download this report'
      });
    }

    const filePath = path.join(uploadDir, report.stored_name);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        message: 'File is missing on the server'
      });
    }

    res.download(filePath, report.file_name);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: 'Could not download report'
    });
  }
}

async function deleteReport(req, res) {
  try {
    const [rows] = await db.query(
      'SELECT * FROM reports WHERE id = ?',
      [req.params.id]
    );
    const report = rows[0];

    if (!report) {
      return res.status(404).json({
        message: 'Report not found'
      });
    }

    if (req.user.role !== 'PATIENT' || report.patient_id !== req.user.id) {
      return res.status(403).json({
        message: 'Only the patient can delete his own report'
      });
    }

    await db.query(
      'DELETE FROM reports WHERE id = ?',
      [report.id]
    );

    const filePath = path.join(uploadDir, report.stored_name);

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    res.status(200).json({
      message: 'Report deleted'
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: 'Could not delete report'
    });
  }
}

module.exports = { uploadReport, getMyReports, getPatientReports, downloadReport, deleteReport };
