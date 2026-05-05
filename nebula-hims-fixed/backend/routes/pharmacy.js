// 24L-0603 Hafiz Muhammad Zain Sharif;
// 24L-0558 Abdullah Bin Usman;
// 24L-0521 Hira Waseem;
// 24L-0522 Adeena Fatima;


const express = require('express');
const router = express.Router();
const { getPool, sql } = require('../config/db');

// GET ENTIRE INVENTORY
router.get('/', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request().query(`
      SELECT ph.MedicineID, m.MedicineName, m.Price, 
             ph.Quantity, ph.Sales, 
             (ph.Quantity * m.Price) AS StockValue
      FROM Pharmacy ph
      JOIN Medicine m ON ph.MedicineID = m.MedicineID
      ORDER BY ph.Quantity ASC
    `);
    res.json(r.recordset);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET LOW STOCK ALERTS 
router.get('/low-stock', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request().query(`
      SELECT ph.MedicineID, m.MedicineName, ph.Quantity
      FROM Pharmacy ph
      JOIN Medicine m ON ph.MedicineID = m.MedicineID
      WHERE ph.Quantity < 50
      ORDER BY ph.Quantity ASC
    `);
    res.json(r.recordset);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// RESTOCK MEDICINE 

router.put('/:id/restock', async (req, res) => {
  const { addQuantity } = req.body;
  
  if (!addQuantity || addQuantity <= 0) {
    return res.status(400).json({ error: 'Please provide a valid addQuantity number.' });
  }

  try {
    const pool = await getPool();
    await pool.request()
      .input('MedicineID', sql.Int, parseInt(req.params.id))
      .input('AddQty', sql.Int, addQuantity)
      .query(`
        UPDATE Pharmacy 
        SET Quantity = Quantity + @AddQty 
        WHERE MedicineID = @MedicineID
      `);
    res.json({ message: `Successfully added ${addQuantity} units to stock.` });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;