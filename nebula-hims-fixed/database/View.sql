-- 24L-0603 Hafiz Muhammad Zain Sharif
-- 24L-0558 Abdullah Bin Usman
-- 24L-0521 Hira Waseem
-- 24L-0522 Adeena Fatima


use Nebula_HIMS

-- Usage: Get only today's appointments
CREATE VIEW vw_DailyRoster AS
SELECT
    a.AppointmentID,
    a.Date,
    a.Time,
    p.PatientID,
    p.PatientName,
    p.ContactNo,
    p.AdmissionStatus,
    e.EmployeeID AS DoctorID,
    e.EmployeeName AS DoctorName,
    d.DepartmentName,
    a.AdmissionRecommended
FROM Appointments a
JOIN Patient p ON a.PatientID = p.PatientID
JOIN Employee e ON a.DoctorID = e.EmployeeID
JOIN Department d ON e.DepartmentID = d.DepartmentID;
GO

-- Usage: See which patients need to be admitted
CREATE VIEW vw_PendingAdmissions AS
SELECT
    p.PatientID,
    p.PatientName,
    p.Gender,
    p.ContactNo,
    p.AdmissionStatus,
    a.AppointmentID,
    a.Date AS AppointmentDate,
    e.EmployeeName AS RecommendingDoctor,
    d.DepartmentName
FROM Patient p
JOIN Appointments a ON p.PatientID = a.PatientID
JOIN Employee e ON a.DoctorID = e.EmployeeID
JOIN Department d ON e.DepartmentID = d.DepartmentID
WHERE p.AdmissionStatus = 'Pending'
  AND a.AdmissionRecommended = 1;
GO

-- Usage: View bed occupancy status and details
CREATE VIEW vw_BedOccupancy AS
SELECT
    b.BedID,
    CASE WHEN b.PatientID IS NULL THEN 'Available' ELSE 'Occupied' END AS Status,
    p.PatientName,
    p.AdmissionStatus,
    doc.EmployeeName AS DoctorName,
    nur.EmployeeName AS NurseName,
    adm.Date AS AdmissionDate
FROM Bed b
LEFT JOIN Patient p ON b.PatientID = p.PatientID
LEFT JOIN Employee doc ON b.DoctorID = doc.EmployeeID
LEFT JOIN Employee nur ON b.NurseID = nur.EmployeeID
LEFT JOIN Admission adm ON adm.BedID = b.BedID;
GO

-- Usage: Overview of all patient consultations
CREATE VIEW vw_ConsultationSummary AS
SELECT
    c.ConsultationID,
    c.Date,
    c.Time,
    p.PatientName,
    e.EmployeeName AS DoctorName,
    d.DepartmentName,
    c.Note,
    pr.Disease,
    m.MedicineName,
    pr.Dose,
    m.Price AS MedicinePrice
FROM Consultation c
JOIN Patient p ON c.PatientID = p.PatientID
JOIN Employee e ON c.DoctorID = e.EmployeeID
JOIN Department d ON e.DepartmentID = d.DepartmentID
LEFT JOIN Prescription pr ON c.PrescriptionID = pr.PrescriptionID
LEFT JOIN Medicine m ON pr.MedicineID = m.MedicineID;
GO

-- Usage: Medicines with quantity under 50
CREATE VIEW vw_LowStock AS
SELECT
    m.MedicineID,
    m.MedicineName,
    m.Formula,
    m.Price,
    ph.Quantity,
    ph.Sales
FROM Pharmacy ph
JOIN Medicine m ON ph.MedicineID = m.MedicineID
WHERE ph.Quantity < 50;
GO

-- Usage: High-level overview of doctor activity
CREATE VIEW vw_DoctorWorkload AS
SELECT
    e.EmployeeID,
    e.EmployeeName,
    d.DepartmentName,
    COUNT(DISTINCT a.AppointmentID) AS TotalAppointments,
    COUNT(DISTINCT c.ConsultationID) AS TotalConsultations,
    COUNT(DISTINCT pr.PrescriptionID) AS TotalPrescriptions
FROM Employee e
LEFT JOIN Department d ON e.DepartmentID = d.DepartmentID
LEFT JOIN Appointments a ON e.EmployeeID = a.DoctorID
LEFT JOIN Consultation c ON e.EmployeeID = c.DoctorID
LEFT JOIN Prescription pr ON e.EmployeeID = pr.DoctorID
WHERE e.Role = 'Doctor'
GROUP BY e.EmployeeID, e.EmployeeName, d.DepartmentName;
GO

-- Purpose: View all medicines, quantities, and revenue.
SELECT
    m.MedicineID,
    m.MedicineName,
    m.Formula,
    m.Price AS UnitPrice,
    ph.Quantity AS CurrentStock,
    ph.Sales AS TotalSales,
    ph.Quantity * m.Price AS StockValue
FROM Medicine m
JOIN Pharmacy ph ON m.MedicineID = ph.MedicineID
ORDER BY ph.Quantity ASC;

-- Purpose: Identify high-demand medicines.
SELECT TOP 5
    m.MedicineID,
    m.MedicineName,
    m.Price,
    COUNT(pr.PrescriptionID) AS TimesPrescribed
FROM Prescription pr
JOIN Medicine m ON pr.MedicineID = m.MedicineID
GROUP BY m.MedicineID, m.MedicineName, m.Price
ORDER BY TimesPrescribed DESC;

-- Purpose: Review a specific patient's prescription history.
SELECT
    pr.PrescriptionID,
    pr.Date,
    pr.Time,
    e.EmployeeName AS PrescribedBy,
    m.MedicineName,
    m.Formula,
    pr.Dose,
    pr.Disease,
    pr.Remarks
FROM Prescription pr
JOIN Employee e ON pr.DoctorID = e.EmployeeID
JOIN Medicine m ON pr.MedicineID = m.MedicineID
WHERE pr.PatientID = 1 -- replace with actual PatientID
ORDER BY pr.Date DESC;

-- Purpose: Review a doctor's prescribing patterns.
SELECT
    pr.PrescriptionID,
    pr.Date,
    p.PatientName,
    m.MedicineName,
    pr.Dose,
    pr.Disease
FROM Prescription pr
JOIN Patient p ON pr.PatientID = p.PatientID
JOIN Medicine m ON pr.MedicineID = m.MedicineID
WHERE pr.DoctorID = 1 -- replace with actual DoctorID
ORDER BY pr.Date DESC;

-- Purpose: Identify departments needing more staff based on appointment volume.
SELECT TOP 3
    d.DepartmentID,
    d.DepartmentName,
    COUNT(a.AppointmentID) AS TotalAppointments
FROM Department d
JOIN Employee e ON d.DepartmentID = e.DepartmentID
JOIN Appointments a ON e.EmployeeID = a.DoctorID
GROUP BY d.DepartmentID, d.DepartmentName
ORDER BY TotalAppointments DESC;

-- Purpose: Management sees seasonal trends to plan staffing (current year).
SELECT
    MONTH(Date) AS MonthNumber,
    DATENAME(MONTH, Date) AS MonthName,
    COUNT(AppointmentID) AS AppointmentCount
FROM Appointments
WHERE YEAR(Date) = YEAR(GETDATE())
GROUP BY MONTH(Date), DATENAME(MONTH, Date)
ORDER BY MonthNumber;

-- Purpose: Admin reviews recent data changes for compliance.
SELECT TOP 20
    AuditID,
    TableName,
    RecordID,
    OperationType,
    OldValue,
    NewValue,
    ActionDate
FROM GlobalAuditLog
ORDER BY ActionDate DESC;

-- Purpose: Quick dashboard KPI card showing hospital capacity usage.
SELECT
    AdmissionStatus,
    COUNT(*) AS PatientCount
FROM Patient
GROUP BY AdmissionStatus;

-- Purpose: Finance team reviews which medicines generate the most revenue.
SELECT
    m.MedicineName,
    m.Price AS UnitPrice,
    COUNT(pr.PrescriptionID) AS TimesSold,
    COUNT(pr.PrescriptionID) * m.Price AS TotalRevenue
FROM Prescription pr
JOIN Medicine m ON pr.MedicineID = m.MedicineID
GROUP BY m.MedicineName, m.Price
ORDER BY TotalRevenue DESC;
