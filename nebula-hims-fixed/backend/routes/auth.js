// 24L-0603 Hafiz Muhammad Zain Sharif
// 24L-0558 Abdullah Bin Usman
// 24L-0521 Hira Waseem
// 24L-0522 Adeena Fatima

const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { getPool, sql } = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'nebula_hims_secret';
const JWT_EXPIRES_IN = '8h';

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }
  try {
    const pool = await getPool();
    const empResult = await pool.request()
      .input('Username', sql.VarChar, username)
      .query(`SELECT EmployeeID, EmployeeName, Role, DepartmentID, Email, Username, Password
              FROM Employee WHERE Username = @Username`);

    if (empResult.recordset.length > 0) {
      const emp = empResult.recordset[0];
      if (emp.Password !== password) return res.status(401).json({ error: 'Invalid credentials.' });
      delete emp.Password;
      const token = jwt.sign({ id: emp.EmployeeID, username: emp.Username, userType: 'employee', role: emp.Role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
      return res.json({ token, userType: 'employee', user: emp });
    }

    const patResult = await pool.request()
      .input('Username', sql.VarChar, username)
      .query(`SELECT PatientID, PatientName, Gender, ContactNo, Email, AdmissionStatus, Username, Password
              FROM Patient WHERE Username = @Username`);

    if (patResult.recordset.length > 0) {
      const pat = patResult.recordset[0];
      if (pat.Password !== password) return res.status(401).json({ error: 'Invalid credentials.' });
      delete pat.Password;
      const token = jwt.sign({ id: pat.PatientID, username: pat.Username, userType: 'patient' }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
      return res.json({ token, userType: 'patient', user: pat });
    }

    return res.status(401).json({ error: 'Invalid username or password.' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/auth/register  (patient self-registration)
router.post('/register', async (req, res) => {
  const { patientName, gender, dob, contactNo, address, cnic, email, username, password } = req.body;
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
      .query(`INSERT INTO Patient (PatientName, Gender, DOB, ContactNo, Address, CNIC, Email, Username, Password)
              VALUES (@PatientName, @Gender, @DOB, @ContactNo, @Address, @CNIC, @Email, @Username, @Password)`);
    res.status(201).json({ message: 'Patient registered successfully. You can now log in.' });
  } catch (err) {
    if (err.number === 2627) return res.status(409).json({ error: 'CNIC or Username already exists.' });
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
