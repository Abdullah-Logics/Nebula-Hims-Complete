// 24L-0603 Hafiz Muhammad Zain Sharif;
// 24L-0558 Abdullah Bin Usman;
// 24L-0521 Hira Waseem;
// 24L-0522 Adeena Fatima;

const express = require('express');
const router = express.Router();
const { getPool, sql } = require('../config/db');

// GET ALL
router.get('/', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request().query('SELECT * FROM vw_ConsultationSummary ORDER BY Date DESC');
    res.json(r.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET BY PATIENT
router.get('/patient/:pid', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request()
      .input('PatientID', sql.Int, parseInt(req.params.pid))
      .query(`
        SELECT * FROM vw_ConsultationSummary 
        WHERE PatientName IS NOT NULL AND PatientID = @PatientID 
        ORDER BY Date DESC
      `);
    res.json(r.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CREATE
// Accepts: doctorId (optional), patientId, note, disease, appointmentId (optional)
// Returns: { message, consultationId } so frontend can link prescriptions
router.post('/', async (req, res) => {
  let { doctorId, patientId, note, disease, appointmentId, prescriptionId, date, time } = req.body;

  if (!patientId) {
    return res.status(400).json({ error: 'patientId is required.' });
  }

  // Build time string safely — avoid sql.Time validation issues
  if (!time) {
    time = new Date().toTimeString().split(' ')[0]; // "HH:MM:SS"
  } else if (time.length === 5) {
    time = time + ':00'; // "HH:MM" → "HH:MM:SS"
  }

  if (!date) {
    date = new Date().toISOString().split('T')[0];
  }

  try {
    const pool = await getPool();

    // If doctorId not provided, try to look up from appointment
    if (!doctorId && appointmentId) {
      const aptResult = await pool.request()
        .input('AppointmentID', sql.Int, appointmentId)
        .query('SELECT DoctorID FROM Appointments WHERE AppointmentID = @AppointmentID');
      if (aptResult.recordset.length > 0) {
        doctorId = aptResult.recordset[0].DoctorID;
      }
    }

    if (!doctorId) {
      return res.status(400).json({ error: 'doctorId is required (or provide appointmentId to look it up).' });
    }

    // Build note string — include disease at the top if provided
    const fullNote = disease
      ? `Diagnosis: ${disease}${note ? '\n\n' + note : ''}`
      : (note || null);

    const result = await pool.request()
      .input('DoctorID', sql.Int, doctorId)
      .input('PatientID', sql.Int, patientId)
      .input('Note', sql.NVarChar, fullNote)
      .input('PrescriptionID', sql.Int, prescriptionId || null)
      .input('Date', sql.Date, date)
      .input('Time', sql.VarChar, time)  // ✅ VarChar avoids sql.Time validation error
      .query(`
        INSERT INTO Consultation (DoctorID, PatientID, Note, PrescriptionID, Date, Time)
        VALUES (@DoctorID, @PatientID, @Note, @PrescriptionID, @Date, @Time);
        
        -- ✅ Replaced OUTPUT clause with SCOPE_IDENTITY() to avoid trigger errors
        SELECT SCOPE_IDENTITY() AS ConsultationID;
      `);

    // ✅ Return the new ConsultationID so frontend can link prescriptions to it
    const consultationId = result.recordset[0]?.ConsultationID;
    res.status(201).json({ message: 'Consultation recorded.', consultationId });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE (update note only)
router.put('/:id', async (req, res) => {
  const { note } = req.body;
  try {
    const pool = await getPool();
    await pool.request()
      .input('ConsultationID', sql.Int, parseInt(req.params.id))
      .input('Note', sql.NVarChar, note)
      .query('UPDATE Consultation SET Note = @Note WHERE ConsultationID = @ConsultationID');
    res.json({ message: 'Consultation note updated.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE
router.delete('/:id', async (req, res) => {
  try {
    const pool = await getPool();
    await pool.request()
      .input('ConsultationID', sql.Int, parseInt(req.params.id))
      .query('DELETE FROM Consultation WHERE ConsultationID = @ConsultationID');
    res.json({ message: 'Consultation deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;