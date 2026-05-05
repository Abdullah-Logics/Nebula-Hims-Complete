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
      JOIN Employee e ON b.DoctorID = e.EmployeeID
      ORDER BY adm.Date DESC
    `);
    res.json(r.recordset);
  } catch (err) { 
    res.status(500).json({ error: err.message }); 
  }
});

// GET PENDING ADMISSIONS (uses view)

router.get('/pending', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request().query('SELECT * FROM vw_PendingAdmissions');
    res.json(r.recordset);
  } catch (err) { 
    res.status(500).json({ error: err.message }); 
  }
});

// ADMIT A PATIENT

router.post('/', async (req, res) => {
  const { patientId, bedId, vitalsId } = req.body;
  
  if (!patientId || !bedId) {
    return res.status(400).json({ error: 'patientId and bedId are required.' });
  }
  
  try {
    const pool = await getPool();

    
    const bedCheck = await pool.request()
      .input('BedID', sql.Int, bedId)
      .query('SELECT PatientID FROM Bed WHERE BedID = @BedID');
      
    if (!bedCheck.recordset.length) {
      return res.status(404).json({ error: 'Bed not found.' });
    }
    if (bedCheck.recordset[0].PatientID !== null) {
      return res.status(409).json({ error: 'Bed is already occupied.' });
    }

    const today = new Date().toISOString().split('T')[0];
    const now = new Date().toTimeString().split(' ')[0];

    await pool.request()
      .input('PatientID', sql.Int, patientId)
      .input('BedID', sql.Int, bedId)
      .input('VitalsID', sql.Int, vitalsId || null)
      .input('Date', sql.Date, today)
      .input('Time', sql.Time, new Date())
      .query(`
        INSERT INTO Admission (PatientID, BedID, Date, Time, VitalsID)
        VALUES (@PatientID, @BedID, @Date, @Time, @VitalsID)
      `);

    res.status(201).json({
      message: 'Patient admitted. Bed assigned and AdmissionStatus set to Admitted by trigger.'
    });
  } catch (err) { 
    res.status(500).json({ error: err.message }); 
  }
});

// DISCHARGE (Delete admission record)

router.delete('/:id', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request()
      .input('AdmissionID', sql.Int, parseInt(req.params.id))
      .query('DELETE FROM Admission WHERE AdmissionID = @AdmissionID');
      
    if (r.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Admission not found.' });
    }
    
    res.json({ message: 'Patient discharged. Bed freed. Status set to Discharged by trigger.' });
  } catch (err) { 
    res.status(500).json({ error: err.message }); 
  }
});

module.exports = router;