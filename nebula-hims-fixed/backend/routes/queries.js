// 24L-0603 Hafiz Muhammad Zain Sharif;
// 24L-0558 Abdullah Bin Usman;
// 24L-0521 Hira Waseem;
// 24L-0522 Adeena Fatima;



const express = require('express');
const router = express.Router();
const { getPool, sql } = require('../config/db');

// Search patient by name 
router.get('/patients/search', async (req, res) => {
  try {
    const term = req.query.name || '';
    const pool = await getPool();
    const r = await pool.request()
      .input('Term', sql.VarChar, '%' + term + '%')
      .query(`
        SELECT PatientID, PatientName, Gender, ContactNo, AdmissionStatus 
        FROM Patient 
        WHERE PatientName LIKE @Term 
        ORDER BY PatientName
      `);
    res.json(r.recordset);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// All patients with admission status 
router.get('/patients/all', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request().query(`
      SELECT PatientID, PatientName, Gender, 
             DATEDIFF(YEAR, DOB, GETDATE()) AS Age, ContactNo, AdmissionStatus 
      FROM Patient 
      ORDER BY CASE AdmissionStatus 
        WHEN 'Admitted' THEN 1 
        WHEN 'Pending' THEN 2 
        WHEN 'None' THEN 3 
        ELSE 4 
      END
    `);
    res.json(r.recordset);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Pending admissions 
router.get('/admissions/pending', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request().query('SELECT * FROM vw_PendingAdmissions');
    res.json(r.recordset);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Today's appointments 
router.get('/appointments/today', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request().query(`
      SELECT * FROM vw_DailyRoster 
      WHERE Date = CAST(GETDATE() AS DATE) 
      ORDER BY Time
    `);
    res.json(r.recordset);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Doctor schedule 
router.get('/appointments/doctor/:doctorId', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request()
      .input('DoctorID', sql.Int, parseInt(req.params.doctorId))
      .input('From', sql.Date, req.query.from || '2000-01-01')
      .input('To', sql.Date, req.query.to || '2099-12-31')
      .query(`
        SELECT a.AppointmentID, a.Date, a.Time, p.PatientName, 
               p.ContactNo, a.AdmissionRecommended 
        FROM Appointments a 
        JOIN Patient p ON a.PatientID = p.PatientID 
        WHERE a.DoctorID = @DoctorID AND a.Date BETWEEN @From AND @To 
        ORDER BY a.Date, a.Time
      `);
    res.json(r.recordset);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Doctor workload 
router.get('/doctors/workload', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request().query('SELECT * FROM vw_DoctorWorkload ORDER BY TotalAppointments DESC');
    res.json(r.recordset);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Consultation history for patient 
router.get('/patients/:pid/consultations', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request()
      .input('PatientID', sql.Int, parseInt(req.params.pid))
      .query(`
        SELECT c.ConsultationID, c.Date, c.Time, e.EmployeeName AS DoctorName, 
               d.DepartmentName, c.Note, pr.Disease, m.MedicineName, pr.Dose, pr.Remarks 
        FROM Consultation c 
        JOIN Employee e ON c.DoctorID = e.EmployeeID 
        JOIN Department d ON e.DepartmentID = d.DepartmentID 
        LEFT JOIN Prescription pr ON c.PrescriptionID = pr.PrescriptionID 
        LEFT JOIN Medicine m ON pr.MedicineID = m.MedicineID 
        WHERE c.PatientID = @PatientID 
        ORDER BY c.Date DESC
      `);
    res.json(r.recordset);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Bed availability 
router.get('/beds', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request().query('SELECT * FROM vw_BedOccupancy ORDER BY BedID');
    res.json(r.recordset);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

//  Pharmacy inventory 
router.get('/pharmacy/inventory', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request().query(`
      SELECT m.MedicineID, m.MedicineName, m.Formula, m.Price, 
             ph.Quantity, ph.Sales, (ph.Quantity * m.Price) AS StockValue 
      FROM Medicine m 
      JOIN Pharmacy ph ON m.MedicineID = ph.MedicineID 
      ORDER BY ph.Quantity
    `);
    res.json(r.recordset);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

//  Top 5 prescribed medicines 
router.get('/pharmacy/top5', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request().query(`
      SELECT TOP 5 m.MedicineID, m.MedicineName, m.Price, 
             COUNT(pr.PrescriptionID) AS TimesPrescribed 
      FROM Prescription pr 
      JOIN Medicine m ON pr.MedicineID = m.MedicineID 
      GROUP BY m.MedicineID, m.MedicineName, m.Price 
      ORDER BY TimesPrescribed DESC
    `);
    res.json(r.recordset);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Low stock view 
router.get('/pharmacy/lowstock', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request().query('SELECT * FROM vw_LowStock ORDER BY Quantity');
    res.json(r.recordset);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

//  Top 3 busiest departments 
router.get('/departments/busiest', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request().query(`
      SELECT TOP 3 d.DepartmentID, d.DepartmentName, 
             COUNT(a.AppointmentID) AS TotalAppointments 
      FROM Department d 
      JOIN Employee e ON d.DepartmentID = e.DepartmentID 
      JOIN Appointments a ON e.EmployeeID = a.DoctorID 
      GROUP BY d.DepartmentID, d.DepartmentName 
      ORDER BY TotalAppointments DESC
    `);
    res.json(r.recordset);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

//  Monthly appointment trend 
router.get('/appointments/monthly', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request().query(`
      SELECT MONTH(Date) AS MonthNumber, DATENAME(MONTH, Date) AS MonthName, 
             COUNT(AppointmentID) AS AppointmentCount 
      FROM Appointments 
      WHERE YEAR(Date) = YEAR(GETDATE()) 
      GROUP BY MONTH(Date), DATENAME(MONTH, Date) 
      ORDER BY MonthNumber
    `);
    res.json(r.recordset);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

//  Admission status counts 
router.get('/patients/admission-summary', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request().query(`
      SELECT AdmissionStatus, COUNT(*) AS PatientCount 
      FROM Patient 
      GROUP BY AdmissionStatus
    `);
    res.json(r.recordset);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// QRevenue by medicine 
router.get('/pharmacy/revenue', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request().query(`
      SELECT m.MedicineName, m.Price AS UnitPrice, 
             COUNT(pr.PrescriptionID) AS TimesSold, 
             COUNT(pr.PrescriptionID) * m.Price AS TotalRevenue 
      FROM Prescription pr 
      JOIN Medicine m ON pr.MedicineID = m.MedicineID 
      GROUP BY m.MedicineName, m.Price 
      ORDER BY TotalRevenue DESC
    `);
    res.json(r.recordset);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Audit log 
router.get('/audit', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request().query('SELECT TOP 20 * FROM GlobalAuditLog ORDER BY ActionDate DESC');
    res.json(r.recordset);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Patient bill 
router.get('/patients/:pid/bill', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request()
      .input('PatientID', sql.Int, parseInt(req.params.pid))
      .execute('sp_GetPatientBill');
      
    res.json({ detail: r.recordsets[0], summary: r.recordsets[1] });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;