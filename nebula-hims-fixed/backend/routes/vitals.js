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
    const r = await pool.request().query('SELECT * FROM Vitals ORDER BY Date DESC, Time DESC');
    res.json(r.recordset);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET SINGLE VITALS RECORD
router.get('/:id', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request()
      .input('VitalsID', sql.Int, parseInt(req.params.id))
      .query('SELECT * FROM Vitals WHERE VitalsID = @VitalsID');
      
    if (!r.recordset.length) return res.status(404).json({ error: 'Not found' });
    res.json(r.recordset[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// CREATE NEW VITALS RECORD
// Body: { "bp": "120/80", "temperature": 37.2, "heartRate": 80, "sugar": 5.5, "weight": 70, "height": 170 }
router.post('/', async (req, res) => {
  const { bp, temperature, heartRate, sugar, weight, height } = req.body;
  const today = new Date().toISOString().split('T')[0];
  const now = new Date().toTimeString().split(' ')[0];

  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('Date', sql.Date, today)
      .input('Time', sql.Time, now)
      .input('BP', sql.VarChar, bp || null)
      .input('Temperature', sql.Decimal(5, 2), temperature || null)
      .input('HeartRate', sql.Int, heartRate || null)
      .input('Sugar', sql.Decimal(5, 2), sugar || null)
      .input('Weight', sql.Decimal(5, 2), weight || null)
      .input('Height', sql.Decimal(5, 2), height || null)
      .query(`
        INSERT INTO Vitals (Date, Time, BP, Temperature, HeartRate, Sugar, Weight, Height)
        OUTPUT INSERTED.VitalsID
        VALUES (@Date, @Time, @BP, @Temperature, @HeartRate, @Sugar, @Weight, @Height)
      `);
      
    res.status(201).json({ 
      message: 'Vitals recorded successfully.', 
      vitalsId: result.recordset[0].VitalsID // Return ID to link to Bed or Admission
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