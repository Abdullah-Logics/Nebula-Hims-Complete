// 24L-0603 Hafiz Muhammad Zain Sharif;
// 24L-0558 Abdullah Bin Usman;
// 24L-0521 Hira Waseem;
// 24L-0522 Adeena Fatima;

const express = require('express');
const router = express.Router();
const { getPool, sql } = require('../config/db');

// GET ALL — includes PatientID so frontend filter works
router.get('/', async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT a.AppointmentID, a.PatientID, a.DoctorID,
             a.Date, a.Time, a.AdmissionRecommended,
             p.PatientName, p.AdmissionStatus,
             e.EmployeeName AS DoctorName,
             d.DepartmentName
      FROM Appointments a
      JOIN Patient p ON a.PatientID = p.PatientID
      JOIN Employee e ON a.DoctorID = e.EmployeeID
      JOIN Department d ON e.DepartmentID = d.DepartmentID
      ORDER BY a.Date DESC, a.Time
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET SINGLE
router.get('/:id', async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('AppointmentID', sql.Int, parseInt(req.params.id))
      .query(`
        SELECT a.*, p.PatientName, e.EmployeeName AS DoctorName
        FROM Appointments a
        JOIN Patient p ON a.PatientID = p.PatientID
        JOIN Employee e ON a.DoctorID = e.EmployeeID
        WHERE a.AppointmentID = @AppointmentID
      `);

    if (!result.recordset.length) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.json(result.recordset[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CREATE — expects: doctorId, patientId, date, time
router.post('/', async (req, res) => {
  let { doctorId, patientId, date, time } = req.body;

  if (!doctorId || !patientId || !date || !time) {
    return res.status(400).json({ error: 'doctorId, patientId, date, time are required.' });
  }

  // Ensure time has seconds — "13:00" → "13:00:00"
  if (time && time.length === 5) {
    time = time + ':00';
  }

  try {
    const pool = await getPool();
    await pool.request()
      .input('DoctorID', sql.Int, doctorId)
      .input('PatientID', sql.Int, patientId)
      .input('Date', sql.Date, date)
      .input('Time', sql.VarChar, time)   // ✅ VarChar avoids sql.Time validation error
      .query(`
        INSERT INTO Appointments (DoctorID, PatientID, Date, Time)
        VALUES (@DoctorID, @PatientID, @Date, @Time)
      `);

    res.status(201).json({ message: 'Appointment booked.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE (reschedule)
router.put('/:id', async (req, res) => {
  let { date, time, doctorId } = req.body;

  if (time && time.length === 5) {
    time = time + ':00';
  }

  try {
    const pool = await getPool();
    await pool.request()
      .input('AppointmentID', sql.Int, parseInt(req.params.id))
      .input('Date', sql.Date, date || null)
      .input('Time', sql.VarChar, time || null)
      .input('DoctorID', sql.Int, doctorId || null)
      .query(`
        UPDATE Appointments SET
          Date = COALESCE(@Date, Date),
          Time = COALESCE(@Time, Time),
          DoctorID = COALESCE(@DoctorID, DoctorID)
        WHERE AppointmentID = @AppointmentID
      `);

    res.json({ message: 'Appointment updated.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE
router.delete('/:id', async (req, res) => {
  try {
    const pool = await getPool();
    await pool.request()
      .input('AppointmentID', sql.Int, parseInt(req.params.id))
      .query('DELETE FROM Appointments WHERE AppointmentID = @AppointmentID');

    res.json({ message: 'Appointment cancelled.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// MARK FOR ADMISSION
router.patch('/:id/admit', async (req, res) => {
  try {
    const pool = await getPool();
    await pool.request()
      .input('AppointmentID', sql.Int, parseInt(req.params.id))
      .query(`
        UPDATE Appointments
        SET AdmissionRecommended = 1
        WHERE AppointmentID = @AppointmentID
      `);

    res.json({ message: 'Patient flagged for admission.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;