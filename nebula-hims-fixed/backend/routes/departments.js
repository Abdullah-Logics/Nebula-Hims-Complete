// 24L-0603 Hafiz Muhammad Zain Sharif;
// 24L-0558 Abdullah Bin Usman;
// 24L-0521 Hira Waseem;
// 24L-0522 Adeena Fatima;


const express = require('express');
const router = express.Router();
const { getPool, sql } = require('../config/db');

router.get('/', async (req, res) => {
  const pool = await getPool();
  const r = await pool.request().query('SELECT * FROM Department ORDER BY DepartmentName');
  res.json(r.recordset);
});

router.get('/:id', async (req, res) => {
  const pool = await getPool();
  const r = await pool.request()
    .input('DepartmentID', sql.Int, parseInt(req.params.id))
    .query('SELECT * FROM Department WHERE DepartmentID = @DepartmentID');
    
  if (!r.recordset.length) return res.status(404).json({ error: 'Not found' });
  res.json(r.recordset[0]);
});


router.post('/', async (req, res) => {
  const { departmentName, description } = req.body;
  const pool = await getPool();
  
  await pool.request()
    .input('DepartmentName', sql.VarChar, departmentName)
    .input('Description', sql.NVarChar, description || null)
    .query(`
      INSERT INTO Department (DepartmentName, Description) 
      VALUES (@DepartmentName, @Description)
    `);
    
  res.status(201).json({ message: 'Department created.' });
});

router.put('/:id', async (req, res) => {
  const { departmentName, description } = req.body;
  const pool = await getPool();
  
  await pool.request()
    .input('DepartmentID', sql.Int, parseInt(req.params.id))
    .input('DepartmentName', sql.VarChar, departmentName || null)
    .input('Description', sql.NVarChar, description || null)
    .query(`
      UPDATE Department SET
      DepartmentName = COALESCE(@DepartmentName, DepartmentName),
      Description = COALESCE(@Description, Description)
      WHERE DepartmentID = @DepartmentID
    `);
    
  res.json({ message: 'Department updated.' });
});

router.delete('/:id', async (req, res) => {
  const pool = await getPool();
  await pool.request()
    .input('DepartmentID', sql.Int, parseInt(req.params.id))
    .query('DELETE FROM Department WHERE DepartmentID = @DepartmentID');
    
  res.json({ message: 'Department deleted.' });
});

module.exports = router;