// 24L-0603 Hafiz Muhammad Zain Sharif;
// 24L-0558 Abdullah Bin Usman;
// 24L-0521 Hira Waseem;
// 24L-0522 Adeena Fatima;


const express = require('express');
const router = express.Router();
const { getPool, sql } = require('../config/db');

router.get('/', async (req, res) => {
  const pool = await getPool();
  const r = await pool.request().query(`
    SELECT m.*, ph.Quantity, ph.Sales 
    FROM Medicine m
    LEFT JOIN Pharmacy ph ON m.MedicineID = ph.MedicineID
    ORDER BY m.MedicineName
  `);
  res.json(r.recordset);
});

router.get('/:id', async (req, res) => {
  const pool = await getPool();
  const r = await pool.request()
    .input('MedicineID', sql.Int, parseInt(req.params.id))
    .query(`
      SELECT m.*, ph.Quantity, ph.Sales 
      FROM Medicine m 
      LEFT JOIN Pharmacy ph ON m.MedicineID = ph.MedicineID
      WHERE m.MedicineID = @MedicineID
    `);
    
  if (!r.recordset.length) return res.status(404).json({ error: 'Not found' });
  res.json(r.recordset[0]);
});


router.post('/', async (req, res) => {
  const { medicineName, price, formula, quantity } = req.body;
  const pool = await getPool();
  
  // Insert medicine then add pharmacy stock row
  const result = await pool.request()
    .input('MedicineName', sql.VarChar, medicineName)
    .input('Price', sql.Decimal(10, 2), price || 0)
    .input('Formula', sql.VarChar, formula || null)
    .query(`
      INSERT INTO Medicine (MedicineName, Price, Formula) 
      VALUES (@MedicineName, @Price, @Formula);
      
      SELECT SCOPE_IDENTITY() AS MedicineID;
    `);
    
  const newId = result.recordset[0].MedicineID;
  
  await pool.request()
    .input('MedicineID', sql.Int, newId)
    .input('Quantity', sql.Int, quantity || 0)
    .query(`
      INSERT INTO Pharmacy (MedicineID, Quantity, Sales)
      VALUES (@MedicineID, @Quantity, 0)
    `);
    
  res.status(201).json({ message: 'Medicine and pharmacy stock created.', medicineId: newId });
});

router.put('/:id', async (req, res) => {
  const { medicineName, price, formula } = req.body;
  const pool = await getPool();
  
  await pool.request()
    .input('MedicineID', sql.Int, parseInt(req.params.id))
    .input('MedicineName', sql.VarChar, medicineName || null)
    .input('Price', sql.Decimal(10, 2), price || null)
    .input('Formula', sql.VarChar, formula || null)
    .query(`
      UPDATE Medicine SET
      MedicineName = COALESCE(@MedicineName, MedicineName),
      Price = COALESCE(@Price, Price),
      Formula = COALESCE(@Formula, Formula)
      WHERE MedicineID = @MedicineID
    `);
    
  res.json({ message: 'Medicine updated.' });
});

router.delete('/:id', async (req, res) => {
  const pool = await getPool();
  await pool.request()
    .input('MedicineID', sql.Int, parseInt(req.params.id))
    .query(`
      DELETE FROM Pharmacy WHERE MedicineID = @MedicineID; 
      DELETE FROM Medicine WHERE MedicineID = @MedicineID
    `);
    
  res.json({ message: 'Medicine deleted.' });
});

module.exports = router;