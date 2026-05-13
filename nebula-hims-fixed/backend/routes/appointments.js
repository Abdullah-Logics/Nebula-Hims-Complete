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
    // ✅ FIXED: Completely removed the non-existent 'Status' column from the query!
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
    
    // ✅ SMART WORKAROUND: We calculate the status dynamically for React!
    const mappedAppointments = result.recordset.map(apt => ({
      ...apt,
      Status: apt.AdmissionRecommended ? 'Pending' : 'Scheduled'
    }));

    res.json(mappedAppointments);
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
    if (!result.recordset.length) return res.status(404).json({ error: 'Not found' });
    res.json(result.recordset[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CREATE
router.post('/', async (req, res) => {
  let { doctorId, patientId, date, time } = req.body;
  if (!doctorId || !patientId || !date || !time) return res.status(400).json({ error: 'Missing data' });
  if (time && time.length === 5) time = time + ':00';

  try {
    const pool = await getPool();
    await pool.request()
      .input('DoctorID', sql.Int, doctorId)
      .input('PatientID', sql.Int, patientId)
      .input('Date', sql.Date, date)
      .input('Time', sql.VarChar, time) 
      .query(`
        INSERT INTO Appointments (DoctorID, PatientID, Date, Time, AdmissionRecommended)
        VALUES (@DoctorID, @PatientID, @Date, @Time, 0)
      `);
    res.status(201).json({ message: 'Appointment booked.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE
router.put('/:id', async (req, res) => {
  let { date, time, doctorId, status } = req.body;
  if (time && time.length === 5) time = time + ':00';

  try {
    const pool = await getPool();
    const request = pool.request().input('AppointmentID', sql.Int, parseInt(req.params.id));

    // ✅ If the frontend wants to Complete or Cancel, we just DELETE it to clear the schedule!
    if (status === 'Completed' || status === 'Cancelled') {
       await request.query(`DELETE FROM Appointments WHERE AppointmentID = @AppointmentID`);
       return res.json({ message: 'Appointment cleared from schedule.' });
    }

    let updates = [];
    if (date) { updates.push("Date = @Date"); request.input('Date', sql.Date, date); }
    if (time) { updates.push("Time = @Time"); request.input('Time', sql.VarChar, time); }
    if (doctorId) { updates.push("DoctorID = @DoctorID"); request.input('DoctorID', sql.Int, doctorId); }

    if (updates.length > 0) {
      await request.query(`UPDATE Appointments SET ${updates.join(', ')} WHERE AppointmentID = @AppointmentID`);
    }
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
      .query(`UPDATE Appointments SET AdmissionRecommended = 1 WHERE AppointmentID = @AppointmentID`);
    res.json({ message: 'Patient flagged for admission.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;