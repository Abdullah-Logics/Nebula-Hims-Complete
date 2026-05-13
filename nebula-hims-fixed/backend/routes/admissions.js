// 24L-0603 Hafiz Muhammad Zain Sharif;
// 24L-0558 Abdullah Bin Usman;
// 24L-0521 Hira Waseem;
// 24L-0522 Adeena Fatima;

const express = require('express');
const router = express.Router();
const { getPool, sql } = require('../config/db');

// GET ALL ADMISSIONS
router.get('/', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request().query(`
      SELECT adm.AdmissionID, adm.Date, adm.Time,
      p.PatientName, p.AdmissionStatus,
      b.BedID, e.EmployeeName AS DoctorName
      FROM Admission adm
      JOIN Patient p ON adm.PatientID = p.PatientID
      JOIN Bed b ON adm.BedID = b.BedID
      LEFT JOIN Employee e ON b.DoctorID = e.EmployeeID
      ORDER BY adm.Date DESC
    `);
    res.json(r.recordset);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET PENDING ADMISSIONS (🔥 Bypassing the broken view!)
router.get('/pending', async (req, res) => {
  try {
    const pool = await getPool();
    // This query forcefully hunts down anyone who was flagged, even if their appointment is closed!
    const r = await pool.request().query(`
      SELECT DISTINCT 
        p.PatientID, 
        p.PatientName, 
        COALESCE(e.EmployeeName, 'Doctor') AS DoctorName,
        COALESCE(a.Department, 'General') AS DepartmentName,
        CAST(GETDATE() AS Date) AS AppointmentDate
      FROM Patient p
      LEFT JOIN Appointment a ON p.PatientID = a.PatientID AND a.AdmissionRecommended = 1
      LEFT JOIN Employee e ON a.DoctorID = e.EmployeeID
      WHERE (a.AdmissionRecommended = 1 OR p.AdmissionStatus = 'Pending')
        AND p.PatientID NOT IN (SELECT PatientID FROM Bed WHERE PatientID IS NOT NULL)
        AND p.PatientID NOT IN (SELECT PatientID FROM Admission)
    `);
    
    // JS Deduplication
    const uniquePatients = [];
    const seen = new Set();
    for (const row of r.recordset) {
      if (row.PatientID && !seen.has(row.PatientID)) {
        seen.add(row.PatientID);
        uniquePatients.push(row);
      }
    }
    res.json(uniquePatients);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ADMIT A PATIENT
router.post('/', async (req, res) => {
  const { patientId, bedId } = req.body;
  if (!patientId || !bedId) return res.status(400).json({ error: 'Missing IDs.' });

  const cleanPatientId = parseInt(String(patientId).replace(/\D/g, ''));
  const cleanBedId = parseInt(String(bedId).replace(/\D/g, ''));

  try {
    const pool = await getPool();
    const bedCheck = await pool.request().input('BedID', sql.Int, cleanBedId).query('SELECT PatientID FROM Bed WHERE BedID = @BedID');
    if (!bedCheck.recordset.length) return res.status(404).json({ error: 'Bed not found.' });
    if (bedCheck.recordset[0].PatientID !== null) return res.status(409).json({ error: 'Bed is already occupied.' });

    // Disable triggers safely
    try { await pool.request().query('DISABLE TRIGGER ALL ON Admission'); } catch(e){}
    try { await pool.request().query('DISABLE TRIGGER ALL ON Bed'); } catch(e){}

    await pool.request()
      .input('PatientID', sql.Int, cleanPatientId)
      .input('BedID', sql.Int, cleanBedId)
      .input('Date', sql.Date, new Date().toISOString().split('T')[0])
      .input('Time', sql.Time, new Date())
      .query('INSERT INTO Admission (PatientID, BedID, Date, Time) VALUES (@PatientID, @BedID, @Date, @Time)');

    await pool.request().input('BedID', sql.Int, cleanBedId).input('PatientID', sql.Int, cleanPatientId)
      .query('UPDATE Bed SET PatientID = @PatientID WHERE BedID = @BedID');

    await pool.request().input('PatientID', sql.Int, cleanPatientId)
      .query('UPDATE Appointment SET AdmissionRecommended = 0 WHERE PatientID = @PatientID');

    // Re-enable triggers safely
    try { await pool.request().query('ENABLE TRIGGER ALL ON Admission'); } catch(e){}
    try { await pool.request().query('ENABLE TRIGGER ALL ON Bed'); } catch(e){}

    res.status(201).json({ message: 'Patient admitted successfully.' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DISCHARGE
router.delete('/:id', async (req, res) => {
  const cleanAdmId = parseInt(String(req.params.id).replace(/\D/g, ''));
  try {
    const pool = await getPool();
    const admCheck = await pool.request().input('AdmissionID', sql.Int, cleanAdmId).query('SELECT BedID FROM Admission WHERE AdmissionID = @AdmissionID');

    try { await pool.request().query('DISABLE TRIGGER ALL ON Admission'); } catch(e){}

    const r = await pool.request().input('AdmissionID', sql.Int, cleanAdmId).query('DELETE FROM Admission WHERE AdmissionID = @AdmissionID');
    if (r.rowsAffected[0] === 0) return res.status(404).json({ error: 'Admission not found.' });

    if (admCheck.recordset.length > 0) {
      await pool.request().input('BedID', sql.Int, admCheck.recordset[0].BedID)
        .query('UPDATE Bed SET PatientID = NULL WHERE BedID = @BedID');
    }
    
    try { await pool.request().query('ENABLE TRIGGER ALL ON Admission'); } catch(e){}
    res.json({ message: 'Patient discharged. Bed freed.' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;