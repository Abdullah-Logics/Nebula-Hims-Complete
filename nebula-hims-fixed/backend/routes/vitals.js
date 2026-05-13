// 24L-0603 Hafiz Muhammad Zain Sharif;
// 24L-0558 Abdullah Bin Usman;
// 24L-0521 Hira Waseem;
// 24L-0522 Adeena Fatima;

const express = require('express');
const router = express.Router();
const { getPool, sql } = require('../config/db');

// GET ALL VITALS
router.get('/', async (req, res) => {
  try {
    const pool = await getPool();
    // ✅ FIX: Added LEFT JOIN to get PatientName!
    const r = await pool.request().query(`
      SELECT v.*, p.PatientName 
      FROM Vitals v
      LEFT JOIN Patient p ON v.PatientID = p.PatientID
      ORDER BY v.Date DESC, v.Time DESC
    `);
    res.json(r.recordset);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET SINGLE VITALS RECORD
router.get('/:id', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request()
      .input('VitalsID', sql.Int, parseInt(req.params.id))
      .query(`
        SELECT v.*, p.PatientName 
        FROM Vitals v
        LEFT JOIN Patient p ON v.PatientID = p.PatientID
        WHERE v.VitalsID = @VitalsID
      `);
      
    if (!r.recordset.length) return res.status(404).json({ error: 'Not found' });
    res.json(r.recordset[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// CREATE NEW VITALS RECORD
router.post('/', async (req, res) => {
  // ✅ FIX: Added patientId to the destructuring
  const { patientId, bp, temperature, heartRate, sugar, weight, height } = req.body;
  const today = new Date().toISOString().split('T')[0];
  const now = new Date().toTimeString().split(' ')[0];

  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('PatientID', sql.Int, patientId || null) // ✅ Saves Patient ID
      .input('Date', sql.Date, today)
      .input('Time', sql.VarChar, now) // ✅ Uses VarChar to prevent crashes
      .input('BP', sql.VarChar, bp || null)
      .input('Temperature', sql.Decimal(5, 2), temperature || null)
      .input('HeartRate', sql.Int, heartRate || null)
      .input('Sugar', sql.Decimal(5, 2), sugar || null)
      .input('Weight', sql.Decimal(5, 2), weight || null)
      .input('Height', sql.Decimal(5, 2), height || null)
      .query(`
        INSERT INTO Vitals (PatientID, Date, Time, BP, Temperature, HeartRate, Sugar, Weight, Height)
        VALUES (@PatientID, @Date, @Time, @BP, @Temperature, @HeartRate, @Sugar, @Weight, @Height);
        
        SELECT SCOPE_IDENTITY() AS VitalsID;
      `);
      
    res.status(201).json({ 
      message: 'Vitals recorded successfully.', 
      vitalsId: result.recordset[0].VitalsID 
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// UPDATE VITALS RECORD
router.put('/:id', async (req, res) => {
  const { bp, temperature, heartRate, sugar, weight, height } = req.body;
  try {
    const pool = await getPool();
    await pool.request()
      .input('VitalsID', sql.Int, parseInt(req.params.id))
      .input('BP', sql.VarChar, bp || null)
      .input('Temperature', sql.Decimal(5, 2), temperature || null)
      .input('HeartRate', sql.Int, heartRate || null)
      .input('Sugar', sql.Decimal(5, 2), sugar || null)
      .input('Weight', sql.Decimal(5, 2), weight || null)
      .input('Height', sql.Decimal(5, 2), height || null)
      .query(`
        UPDATE Vitals SET
        BP = COALESCE(@BP, BP),
        Temperature = COALESCE(@Temperature, Temperature),
        HeartRate = COALESCE(@HeartRate, HeartRate),
        Sugar = COALESCE(@Sugar, Sugar),
        Weight = COALESCE(@Weight, Weight),
        Height = COALESCE(@Height, Height)
        WHERE VitalsID = @VitalsID
      `);
    res.json({ message: 'Vitals updated.' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE VITALS
router.delete('/:id', async (req, res) => {
  try {
    const pool = await getPool();
    await pool.request()
      .input('VitalsID', sql.Int, parseInt(req.params.id))
      .query('DELETE FROM Vitals WHERE VitalsID = @VitalsID');
    res.json({ message: 'Vitals deleted.' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;