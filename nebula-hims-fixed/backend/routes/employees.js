// 24L-0603 Hafiz Muhammad Zain Sharif;
// 24L-0558 Abdullah Bin Usman;
// 24L-0521 Hira Waseem;
// 24L-0522 Adeena Fatima;

const express = require('express');
const router = express.Router();
const { getPool, sql } = require('../config/db');

// GET ALL
router.get('/', async (req, res) => {
  try {
    const pool = await getPool();
    // ✅ FIXED: Added a LEFT JOIN to fetch the actual text name of the Department!
    const r = await pool.request().query(`
      SELECT e.*, d.DepartmentName 
      FROM Employee e
      LEFT JOIN Department d ON e.DepartmentID = d.DepartmentID
      ORDER BY e.EmployeeName
    `);
    res.json(r.recordset);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET SINGLE
router.get('/:id', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request()
      .input('EmployeeID', sql.Int, parseInt(req.params.id))
      .query(`
        SELECT e.*, d.DepartmentName 
        FROM Employee e
        LEFT JOIN Department d ON e.DepartmentID = d.DepartmentID
        WHERE e.EmployeeID = @EmployeeID
      `);
    if (!r.recordset.length) return res.status(404).json({ error: 'Not found' });
    
    const emp = r.recordset[0];
    delete emp.Password; 
    res.json(emp);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// CREATE
router.post('/', async (req, res) => {
  const { employeeName, role, departmentId, email, username, password, cnic, contactNo } = req.body;
  
  // ✅ FIXED: Prevent UNIQUE constraint crashes! 
  // If you leave these blank, it auto-generates a safe, unique placeholder instead of crashing.
  const safeEmail = email ? email : `no-email-${Date.now()}@hims.com`;
  const safeCnic = cnic ? cnic : `N/A-${Date.now()}`;
  const safeUsername = username ? username : `user-${Date.now()}`;

  try {
    const pool = await getPool();
    await pool.request()
      .input('EmployeeName', sql.VarChar, employeeName)
      .input('Role', sql.VarChar, role || null)
      .input('DepartmentID', sql.Int, departmentId || null)
      .input('Email', sql.VarChar, safeEmail)
      .input('Username', sql.VarChar, safeUsername)
      .input('Password', sql.VarChar, password || '123456')
      .input('CNIC', sql.VarChar, safeCnic)
      .input('ContactNo', sql.VarChar, contactNo || null)
      .query(`
        INSERT INTO Employee (EmployeeName, Role, DepartmentID, Email, Username, Password, CNIC, ContactNo)
        VALUES (@EmployeeName, @Role, @DepartmentID, @Email, @Username, @Password, @CNIC, @ContactNo)
      `);
    res.status(201).json({ message: 'Employee created.' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// UPDATE
router.put('/:id', async (req, res) => {
  const { employeeName, role, departmentId, email, contactNo, cnic, username, password } = req.body;
  try {
    const pool = await getPool();
    await pool.request()
      .input('EmployeeID', sql.Int, parseInt(req.params.id))
      .input('EmployeeName', sql.VarChar, employeeName || null)
      .input('Role', sql.VarChar, role || null)
      .input('DepartmentID', sql.Int, departmentId || null)
      .input('Email', sql.VarChar, email || null)
      .input('ContactNo', sql.VarChar, contactNo || null)
      .input('CNIC', sql.VarChar, cnic || null)
      .input('Username', sql.VarChar, username || null)
      .input('Password', sql.VarChar, password || null)
      .query(`
        UPDATE Employee SET
        EmployeeName = COALESCE(@EmployeeName, EmployeeName),
        Role = COALESCE(@Role, Role),
        DepartmentID = COALESCE(@DepartmentID, DepartmentID),
        Email = COALESCE(@Email, Email),
        ContactNo = COALESCE(@ContactNo, ContactNo),
        CNIC = COALESCE(@CNIC, CNIC),
        Username = COALESCE(@Username, Username),
        Password = COALESCE(@Password, Password)
        WHERE EmployeeID = @EmployeeID
      `);
    res.json({ message: 'Employee updated.' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE
router.delete('/:id', async (req, res) => {
  try {
    const pool = await getPool();
    await pool.request()
      .input('EmployeeID', sql.Int, parseInt(req.params.id))
      .query('DELETE FROM Employee WHERE EmployeeID = @EmployeeID');
    res.json({ message: 'Employee deleted.' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;