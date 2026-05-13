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
  // ✅ FIXED: Now extracts 'head' from the request body!
  const { departmentName, description, head } = req.body;
  const pool = await getPool();
  
  try {
    // 1. Create the Department
    const result = await pool.request()
      .input('DepartmentName', sql.VarChar, departmentName)
      .input('Description', sql.NVarChar, description || null)
      .query(`
        INSERT INTO Department (DepartmentName, Description) 
        VALUES (@DepartmentName, @Description);
        
        SELECT SCOPE_IDENTITY() AS DepartmentID;
      `);
      
    const newDeptId = result.recordset[0].DepartmentID;

    // 2. ✅ FIXED: If a Head Doctor was selected, update the Employee table to link them!
    if (head) {
      // Strip any non-numeric characters just in case the frontend sends "EMP-123"
      const cleanHeadId = parseInt(String(head).replace(/\D/g, ''));
      if (!isNaN(cleanHeadId)) {
        await pool.request()
          .input('EmployeeID', sql.Int, cleanHeadId)
          .input('DepartmentID', sql.Int, newDeptId)
          .query(`
            UPDATE Employee 
            SET DepartmentID = @DepartmentID 
            WHERE EmployeeID = @EmployeeID
          `);
      }
    }
      
    res.status(201).json({ message: 'Department created and Head assigned.', departmentId: newDeptId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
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