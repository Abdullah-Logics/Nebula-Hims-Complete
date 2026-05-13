// 24L-0603 Hafiz Muhammad Zain Sharif;
// 24L-0558 Abdullah Bin Usman;
// 24L-0521 Hira Waseem;
// 24L-0522 Adeena Fatima;

const express = require('express');
const router = express.Router();
const { getPool, sql } = require('../config/db');

router.get('/', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request().query(`
      SELECT pr.PrescriptionID, pr.Date, pr.Dose, pr.Disease, pr.Remarks,
      p.PatientName, e.EmployeeName AS DoctorName,
      m.MedicineName, m.Price
      FROM Prescription pr
      JOIN Patient p ON pr.PatientID = p.PatientID
      JOIN Employee e ON pr.DoctorID = e.EmployeeID
      JOIN Medicine m ON pr.MedicineID = m.MedicineID
      ORDER BY pr.Date DESC
    `);
    res.json(r.recordset);
  } catch (err) { 
    res.status(500).json({ error: err.message }); 
  }
});


router.get('/patient/:pid', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request()
      .input('PatientID', sql.Int, parseInt(req.params.pid))
      .query(`
        SELECT pr.PrescriptionID, pr.Date, pr.Dose, pr.Disease, pr.Remarks,
        e.EmployeeName AS DoctorName, m.MedicineName, m.Formula, m.Price
        FROM Prescription pr
        JOIN Employee e ON pr.DoctorID = e.EmployeeID
        JOIN Medicine m ON pr.MedicineID = m.MedicineID
        WHERE pr.PatientID = @PatientID
        ORDER BY pr.Date DESC
      `);
    res.json(r.recordset);
  } catch (err) { 
    res.status(500).json({ error: err.message }); 
  }
});

// CREATE

router.post('/', async (req, res) => {
  const { doctorId, patientId, medicineId, dose, disease, date, time, remarks } = req.body;
  
  if (!doctorId || !patientId || !medicineId || !dose) {
    return res.status(400).json({ error: 'doctorId, patientId, medicineId, dose required.' });
  }
  
  try {
    const pool = await getPool();
    
    // Verify stock is available
    const stock = await pool.request()
      .input('MedicineID', sql.Int, medicineId)
      .query('SELECT Quantity FROM Pharmacy WHERE MedicineID = @MedicineID');
      
    if (!stock.recordset.length || stock.recordset[0].Quantity < 1) {
      return res.status(409).json({ error: 'Medicine out of stock.' });
    }

    await pool.request()
      .input('DoctorID', sql.Int, doctorId)
      .input('PatientID', sql.Int, patientId)
      .input('MedicineID', sql.Int, medicineId)
      .input('Dose', sql.VarChar, dose)
      .input('Disease', sql.VarChar, disease || null)
      .input('Date', sql.Date, date || new Date().toISOString().split('T')[0])
      .input('Time', sql.VarChar, time || new Date().toTimeString().split(' ')[0]) // ✅ FIXED: Changed to VarChar
      .input('Remarks', sql.NVarChar, remarks || null)
      .query(`
        INSERT INTO Prescription 
        (DoctorID, PatientID, MedicineID, Dose, Disease, Date, Time, Remarks)
        VALUES 
        (@DoctorID, @PatientID, @MedicineID, @Dose, @Disease, @Date, @Time, @Remarks)
      `);

    res.status(201).json({ message: 'Prescription created. Stock deducted by trigger.' });
  } catch (err) { 
    res.status(500).json({ error: err.message }); 
  }
});

// DELETE
router.delete('/:id', async (req, res) => {
  try {
    const pool = await getPool();
    await pool.request()
      .input('PrescriptionID', sql.Int, parseInt(req.params.id))
      .query('DELETE FROM Prescription WHERE PrescriptionID = @PrescriptionID');
    res.json({ message: 'Prescription deleted.' });
  } catch (err) { 
    res.status(500).json({ error: err.message }); 
  }
});

module.exports = router;