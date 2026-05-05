// 24L-0603 Hafiz Muhammad Zain Sharif;
// 24L-0558 Abdullah Bin Usman;
// 24L-0521 Hira Waseem;
// 24L-0522 Adeena Fatima;


const express = require('express');
const router = express.Router();
const { getPool, sql } = require('../config/db');

// GET ALL PATIENTS

router.get('/', async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT PatientID, PatientName, Gender, 
      DATEDIFF(YEAR, DOB, GETDATE()) AS Age, 
      ContactNo, CNIC, Email, AdmissionStatus
      FROM Patient
      ORDER BY PatientName
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET SINGLE PATIENT

router.get('/:id', async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('PatientID', sql.Int, parseInt(req.params.id))
      .query(`
        SELECT p.*, b.BedID, e.EmployeeName AS AssignedDoctor
        FROM Patient p
        LEFT JOIN Bed b ON b.PatientID = p.PatientID
        LEFT JOIN Employee e ON b.DoctorID = e.EmployeeID
        WHERE p.PatientID = @PatientID
      `);
      
    if (!result.recordset.length) {
      return res.status(404).json({ error: 'Patient not found' });
    }
    
    const patient = result.recordset[0];
    delete patient.Password; 
    
    
    res.json(patient); 
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CREATE PATIENT

router.post('/', async (req, res) => {
  const { patientName, gender, dob, contactNo, address, cnic, email, username, password } = req.body;

  // Basic validation
  if (!patientName || !username || !password) {
    return res.status(400).json({ error: 'patientName, username, and password are required.' });
  }

  try {
    const pool = await getPool();
    
    
    await pool.request()
      .input('PatientName', sql.VarChar, patientName)
      .input('Gender', sql.VarChar, gender || null)
      .input('DOB', sql.Date, dob || null)
      .input('ContactNo', sql.VarChar, contactNo || null)
      .input('Address', sql.NVarChar, address || null)
      .input('CNIC', sql.VarChar, cnic || null)
      .input('Email', sql.VarChar, email || null)
      .input('Username', sql.VarChar, username)
      .input('Password', sql.VarChar, password) 
      .query(`
        INSERT INTO Patient 
        (PatientName, Gender, DOB, ContactNo, Address, CNIC, Email, Username, Password)
        VALUES 
        (@PatientName, @Gender, @DOB, @ContactNo, @Address, @CNIC, @Email, @Username, @Password)
      `);
      
    res.status(201).json({ message: 'Patient registered successfully.' });
  } catch (err) {
    
    if (err.number === 2627) {
      return res.status(409).json({ error: 'CNIC or Username already exists.' });
    }
    res.status(500).json({ error: err.message });
  }
});

// UPDATE PATIENT

router.put('/:id', async (req, res) => {
  const { patientName, gender, contactNo, address, email } = req.body;
  
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('PatientID', sql.Int, parseInt(req.params.id))
      .input('PatientName', sql.VarChar, patientName || null)
      .input('Gender', sql.VarChar, gender || null)
      .input('ContactNo', sql.VarChar, contactNo || null)
      .input('Address', sql.NVarChar, address || null)
      .input('Email', sql.VarChar, email || null)
      .query(`
        UPDATE Patient SET
        PatientName = COALESCE(@PatientName, PatientName),
        Gender = COALESCE(@Gender, Gender),
        ContactNo = COALESCE(@ContactNo, ContactNo),
        Address = COALESCE(@Address, Address),
        Email = COALESCE(@Email, Email)
        WHERE PatientID = @PatientID
      `);
      
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Patient not found.' });
    }
    res.json({ message: 'Patient updated successfully.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
module.exports = router;
