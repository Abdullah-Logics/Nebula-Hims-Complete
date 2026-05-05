// 24L-0603 Hafiz Muhammad Zain Sharif;
// 24L-0558 Abdullah Bin Usman;
// 24L-0521 Hira Waseem;
// 24L-0522 Adeena Fatima;

const express = require('express');
const router = express.Router();
const { getPool, sql } = require('../config/db');

// GET ALL BEDS (Includes status and assigned staff/patient)
router.get('/', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request().query(`
      SELECT b.BedID, 
             p.PatientName, p.AdmissionStatus,
             doc.EmployeeName AS DoctorName, 
             nur.EmployeeName AS NurseName,
             v.Temperature, v.BP
      FROM Bed b
      LEFT JOIN Patient p ON b.PatientID = p.PatientID
      LEFT JOIN Employee doc ON b.DoctorID = doc.EmployeeID
      LEFT JOIN Employee nur ON b.NurseID = nur.EmployeeID
      LEFT JOIN Vitals v ON b.VitalsID = v.VitalsID
      ORDER BY b.BedID
    `);
    res.json(r.recordset);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET SINGLE BED
router.get('/:id', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request()
      .input('BedID', sql.Int, parseInt(req.params.id))
      .query('SELECT * FROM Bed WHERE BedID = @BedID');
      
    if (!r.recordset.length) return res.status(404).json({ error: 'Not found' });
    res.json(r.recordset[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// CREATE A NEW BED

router.post('/', async (req, res) => {
  const { doctorId, nurseId } = req.body;
  try {
    const pool = await getPool();
    await pool.request()
      .input('DoctorID', sql.Int, doctorId || null)
      .input('NurseID', sql.Int, nurseId || null)
      .query(`
        INSERT INTO Bed (PatientID, DoctorID, NurseID, VitalsID) 
        VALUES (NULL, @DoctorID, @NurseID, NULL)
      `);
    res.status(201).json({ message: 'New bed added to the floor.' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// UPDATE A BED 
router.put('/:id', async (req, res) => {
  const { doctorId, nurseId, vitalsId } = req.body;
  try {
    const pool = await getPool();
    await pool.request()
      .input('BedID', sql.Int, parseInt(req.params.id))
      .input('DoctorID', sql.Int, doctorId || null)
      .input('NurseID', sql.Int, nurseId || null)
      .input('VitalsID', sql.Int, vitalsId || null)
      .query(`
        UPDATE Bed SET
        DoctorID = COALESCE(@DoctorID, DoctorID),
        NurseID = COALESCE(@NurseID, NurseID),
        VitalsID = COALESCE(@VitalsID, VitalsID)
        WHERE BedID = @BedID
      `);
    res.json({ message: 'Bed assignments updated.' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE A BED
router.delete('/:id', async (req, res) => {
  try {
    const pool = await getPool();
    await pool.request()
      .input('BedID', sql.Int, parseInt(req.params.id))
      .query('DELETE FROM Bed WHERE BedID = @BedID');
    res.json({ message: 'Bed removed.' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;