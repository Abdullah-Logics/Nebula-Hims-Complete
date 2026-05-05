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
    const r = await pool.request().query('SELECT * FROM Employee ORDER BY EmployeeName');
    res.json(r.recordset);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET SINGLE
router.get('/:id', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request()
      .input('EmployeeID', sql.Int, parseInt(req.params.id))
      .query('SELECT * FROM Employee WHERE EmployeeID = @EmployeeID');
    if (!r.recordset.length) return res.status(404).json({ error: 'Not found' });
    
    const emp = r.recordset[0];
    delete emp.Password; 
    res.json(emp);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// CREATE
router.post('/', async (req, res) => {
  const { employeeName, role, departmentId, email, username, password, cnic, contactNo } = req.body;
  try {
    const pool = await getPool();
    await pool.request()
      .input('EmployeeName', sql.VarChar, employeeName)
      .input('Role', sql.VarChar, role || null)
      .input('DepartmentID', sql.Int, departmentId || null)
      .input('Email', sql.VarChar, email || null)
      .input('Username', sql.VarChar, username)
      .input('Password', sql.VarChar, password)
      .input('CNIC', sql.VarChar, cnic || null)
      .input('ContactNo', sql.VarChar, contactNo || null)
      .query(`
        INSERT INTO Employee (EmployeeName, Role, DepartmentID, Email, Username, Password, CNIC, ContactNo)
        VALUES (@EmployeeName, @Role, @DepartmentID, @Email, @Username, @Password, @CNIC, @ContactNo)
      `);
    res.status(201).json({ message: 'Employee created.' });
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