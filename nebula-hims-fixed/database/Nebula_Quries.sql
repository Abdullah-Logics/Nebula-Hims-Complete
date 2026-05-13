-- 24L-0603 Hafiz Muhammad Zain Sharif
-- 24L-0558 Abdullah Bin Usman
-- 24L-0521 Hira Waseem
-- 24L-0522 Adeena Fatima


-- Admissions
SELECT adm.AdmissionID, adm.Date, adm.Time, p.PatientName, p.AdmissionStatus, b.BedID, e.EmployeeName AS DoctorName FROM Admission adm JOIN Patient p ON adm.PatientID = p.PatientID JOIN Bed b ON adm.BedID = b.BedID JOIN Employee e ON b.DoctorID = e.EmployeeID ORDER BY adm.Date DESC;
SELECT * FROM vw_PendingAdmissions;
SELECT PatientID FROM Bed WHERE BedID = @BedID;
INSERT INTO Admission (PatientID, BedID, Date, Time, VitalsID) VALUES (@PatientID, @BedID, @Date, @Time, @VitalsID);
DELETE FROM Admission WHERE AdmissionID = @AdmissionID;

-- Appointments
SELECT a.AppointmentID, a.Date, a.Time, a.AdmissionRecommended, p.PatientName, p.AdmissionStatus, e.EmployeeName AS DoctorName, d.DepartmentName FROM Appointments a JOIN Patient p ON a.PatientID = p.PatientID JOIN Employee e ON a.DoctorID = e.EmployeeID JOIN Department d ON e.DepartmentID = d.DepartmentID ORDER BY a.Date DESC, a.Time;
SELECT a.*, p.PatientName, e.EmployeeName AS DoctorName FROM Appointments a JOIN Patient p ON a.PatientID = p.PatientID JOIN Employee e ON a.DoctorID = e.EmployeeID WHERE a.AppointmentID = @AppointmentID;
INSERT INTO Appointments (DoctorID, PatientID, Date, Time) VALUES (@DoctorID, @PatientID, @Date, @Time);
UPDATE Appointments SET Date = COALESCE(@Date, Date), Time = COALESCE(@Time, Time), DoctorID = COALESCE(@DoctorID, DoctorID) WHERE AppointmentID = @AppointmentID;
DELETE FROM Appointments WHERE AppointmentID = @AppointmentID;
UPDATE Appointments SET AdmissionRecommended = 1 WHERE AppointmentID = @AppointmentID;

-- Beds
SELECT b.BedID, p.PatientName, p.AdmissionStatus, doc.EmployeeName AS DoctorName, nur.EmployeeName AS NurseName, v.Temperature, v.BP FROM Bed b LEFT JOIN Patient p ON b.PatientID = p.PatientID LEFT JOIN Employee doc ON b.DoctorID = doc.EmployeeID LEFT JOIN Employee nur ON b.NurseID = nur.EmployeeID LEFT JOIN Vitals v ON b.VitalsID = v.VitalsID ORDER BY b.BedID;
SELECT * FROM Bed WHERE BedID = @BedID;
INSERT INTO Bed (PatientID, DoctorID, NurseID, VitalsID) VALUES (NULL, @DoctorID, @NurseID, NULL);
UPDATE Bed SET DoctorID = COALESCE(@DoctorID, DoctorID), NurseID = COALESCE(@NurseID, NurseID), VitalsID = COALESCE(@VitalsID, VitalsID) WHERE BedID = @BedID;
DELETE FROM Bed WHERE BedID = @BedID;

-- Consultations
SELECT * FROM vw_ConsultationSummary ORDER BY Date DESC;
SELECT * FROM vw_ConsultationSummary WHERE PatientName IS NOT NULL AND PatientID = @PatientID ORDER BY Date DESC;
INSERT INTO Consultation (DoctorID, PatientID, Note, PrescriptionID, Date, Time) VALUES (@DoctorID, @PatientID, @Note, @PrescriptionID, @Date, @Time);
UPDATE Consultation SET Note = @Note WHERE ConsultationID = @ConsultationID;
DELETE FROM Consultation WHERE ConsultationID = @ConsultationID;

-- Departments
SELECT * FROM Department ORDER BY DepartmentName;
SELECT * FROM Department WHERE DepartmentID = @DepartmentID;
INSERT INTO Department (DepartmentName, Description) VALUES (@DepartmentName, @Description);
UPDATE Department SET DepartmentName = COALESCE(@DepartmentName, DepartmentName), Description = COALESCE(@Description, Description) WHERE DepartmentID = @DepartmentID;
DELETE FROM Department WHERE DepartmentID = @DepartmentID;

-- Employees
SELECT * FROM Employee ORDER BY EmployeeName;
SELECT * FROM Employee WHERE EmployeeID = @EmployeeID;
INSERT INTO Employee (EmployeeName, Role, DepartmentID, Email, Username, Password, CNIC, ContactNo) VALUES (@EmployeeName, @Role, @DepartmentID, @Email, @Username, @Password, @CNIC, @ContactNo);
DELETE FROM Employee WHERE EmployeeID = @EmployeeID;

-- Medicine & Pharmacy Inventory
SELECT m.*, ph.Quantity, ph.Sales FROM Medicine m LEFT JOIN Pharmacy ph ON m.MedicineID = ph.MedicineID ORDER BY m.MedicineName;
SELECT m.*, ph.Quantity, ph.Sales FROM Medicine m LEFT JOIN Pharmacy ph ON m.MedicineID = ph.MedicineID WHERE m.MedicineID = @MedicineID;
INSERT INTO Medicine (MedicineName, Price, Formula) OUTPUT INSERTED.MedicineID VALUES (@MedicineName, @Price, @Formula);
INSERT INTO Pharmacy (MedicineID, Quantity, Sales) VALUES (@MedicineID, @Quantity, 0);
UPDATE Medicine SET MedicineName = COALESCE(@MedicineName, MedicineName), Price = COALESCE(@Price, Price), Formula = COALESCE(@Formula, Formula) WHERE MedicineID = @MedicineID;
DELETE FROM Pharmacy WHERE MedicineID = @MedicineID; 
DELETE FROM Medicine WHERE MedicineID = @MedicineID;
SELECT ph.MedicineID, m.MedicineName, m.Price, ph.Quantity, ph.Sales, (ph.Quantity * m.Price) AS StockValue FROM Pharmacy ph JOIN Medicine m ON ph.MedicineID = m.MedicineID ORDER BY ph.Quantity ASC;
SELECT ph.MedicineID, m.MedicineName, ph.Quantity FROM Pharmacy ph JOIN Medicine m ON ph.MedicineID = m.MedicineID WHERE ph.Quantity < 50 ORDER BY ph.Quantity ASC;
UPDATE Pharmacy SET Quantity = Quantity + @AddQty WHERE MedicineID = @MedicineID;

-- Patients
SELECT PatientID, PatientName, Gender, DATEDIFF(YEAR, DOB, GETDATE()) AS Age, ContactNo, CNIC, Email, AdmissionStatus FROM Patient ORDER BY PatientName;
SELECT p.*, b.BedID, e.EmployeeName AS AssignedDoctor FROM Patient p LEFT JOIN Bed b ON b.PatientID = p.PatientID LEFT JOIN Employee e ON b.DoctorID = e.EmployeeID WHERE p.PatientID = @PatientID;
INSERT INTO Patient (PatientName, Gender, DOB, ContactNo, Address, CNIC, Email, Username, Password) VALUES (@PatientName, @Gender, @DOB, @ContactNo, @Address, @CNIC, @Email, @Username, @Password);
UPDATE Patient SET PatientName = COALESCE(@PatientName, PatientName), Gender = COALESCE(@Gender, Gender), ContactNo = COALESCE(@ContactNo, ContactNo), Address = COALESCE(@Address, Address), Email = COALESCE(@Email, Email) WHERE PatientID = @PatientID;

-- Prescriptions
SELECT pr.PrescriptionID, pr.Date, pr.Dose, pr.Disease, pr.Remarks, p.PatientName, e.EmployeeName AS DoctorName, m.MedicineName, m.Price FROM Prescription pr JOIN Patient p ON pr.PatientID = p.PatientID JOIN Employee e ON pr.DoctorID = e.EmployeeID JOIN Medicine m ON pr.MedicineID = m.MedicineID ORDER BY pr.Date DESC;
SELECT pr.PrescriptionID, pr.Date, pr.Dose, pr.Disease, pr.Remarks, e.EmployeeName AS DoctorName, m.MedicineName, m.Formula, m.Price FROM Prescription pr JOIN Employee e ON pr.DoctorID = e.EmployeeID JOIN Medicine m ON pr.MedicineID = m.MedicineID WHERE pr.PatientID = @PatientID ORDER BY pr.Date DESC;
SELECT Quantity FROM Pharmacy WHERE MedicineID = @MedicineID;
INSERT INTO Prescription (DoctorID, PatientID, MedicineID, Dose, Disease, Date, Time, Remarks) VALUES (@DoctorID, @PatientID, @MedicineID, @Dose, @Disease, @Date, @Time, @Remarks);
DELETE FROM Prescription WHERE PrescriptionID = @PrescriptionID;

-- DQL Queries / Analytics
SELECT PatientID, PatientName, Gender, ContactNo, AdmissionStatus FROM Patient WHERE PatientName LIKE @Term ORDER BY PatientName;
SELECT PatientID, PatientName, Gender, DATEDIFF(YEAR, DOB, GETDATE()) AS Age, ContactNo, AdmissionStatus FROM Patient ORDER BY CASE AdmissionStatus WHEN 'Admitted' THEN 1 WHEN 'Pending' THEN 2 WHEN 'None' THEN 3 ELSE 4 END;
SELECT * FROM vw_DailyRoster WHERE Date = CAST(GETDATE() AS DATE) ORDER BY Time;
SELECT a.AppointmentID, a.Date, a.Time, p.PatientName, p.ContactNo, a.AdmissionRecommended FROM Appointments a JOIN Patient p ON a.PatientID = p.PatientID WHERE a.DoctorID = @DoctorID AND a.Date BETWEEN @From AND @To ORDER BY a.Date, a.Time;
SELECT * FROM vw_DoctorWorkload ORDER BY TotalAppointments DESC;
SELECT c.ConsultationID, c.Date, c.Time, e.EmployeeName AS DoctorName, d.DepartmentName, c.Note, pr.Disease, m.MedicineName, pr.Dose, pr.Remarks FROM Consultation c JOIN Employee e ON c.DoctorID = e.EmployeeID JOIN Department d ON e.DepartmentID = d.DepartmentID LEFT JOIN Prescription pr ON c.PrescriptionID = pr.PrescriptionID LEFT JOIN Medicine m ON pr.MedicineID = m.MedicineID WHERE c.PatientID = @PatientID ORDER BY c.Date DESC;
SELECT * FROM vw_BedOccupancy ORDER BY BedID;
SELECT m.MedicineID, m.MedicineName, m.Formula, m.Price, ph.Quantity, ph.Sales, (ph.Quantity * m.Price) AS StockValue FROM Medicine m JOIN Pharmacy ph ON m.MedicineID = ph.MedicineID ORDER BY ph.Quantity;
SELECT TOP 5 m.MedicineID, m.MedicineName, m.Price, COUNT(pr.PrescriptionID) AS TimesPrescribed FROM Prescription pr JOIN Medicine m ON pr.MedicineID = m.MedicineID GROUP BY m.MedicineID, m.MedicineName, m.Price ORDER BY TimesPrescribed DESC;
SELECT * FROM vw_LowStock ORDER BY Quantity;
SELECT TOP 3 d.DepartmentID, d.DepartmentName, COUNT(a.AppointmentID) AS TotalAppointments FROM Department d JOIN Employee e ON d.DepartmentID = e.DepartmentID JOIN Appointments a ON e.EmployeeID = a.DoctorID GROUP BY d.DepartmentID, d.DepartmentName ORDER BY TotalAppointments DESC;
SELECT MONTH(Date) AS MonthNumber, DATENAME(MONTH, Date) AS MonthName, COUNT(AppointmentID) AS AppointmentCount FROM Appointments WHERE YEAR(Date) = YEAR(GETDATE()) GROUP BY MONTH(Date), DATENAME(MONTH, Date) ORDER BY MonthNumber;
SELECT AdmissionStatus, COUNT(*) AS PatientCount FROM Patient GROUP BY AdmissionStatus;
SELECT m.MedicineName, m.Price AS UnitPrice, COUNT(pr.PrescriptionID) AS TimesSold, COUNT(pr.PrescriptionID) * m.Price AS TotalRevenue FROM Prescription pr JOIN Medicine m ON pr.MedicineID = m.MedicineID GROUP BY m.MedicineName, m.Price ORDER BY TotalRevenue DESC;
SELECT TOP 20 * FROM GlobalAuditLog ORDER BY ActionDate DESC;
EXEC sp_GetPatientBill @PatientID;

-- Vitals
SELECT * FROM Vitals ORDER BY Date DESC, Time DESC;
SELECT * FROM Vitals WHERE VitalsID = @VitalsID;
INSERT INTO Vitals (Date, Time, BP, Temperature, HeartRate, Sugar, Weight, Height) OUTPUT INSERTED.VitalsID VALUES (@Date, @Time, @BP, @Temperature, @HeartRate, @Sugar, @Weight, @Height);
UPDATE Vitals SET BP = COALESCE(@BP, BP), Temperature = COALESCE(@Temperature, Temperature), HeartRate = COALESCE(@HeartRate, HeartRate), Sugar = COALESCE(@Sugar, Sugar), Weight = COALESCE(@Weight, Weight), Height = COALESCE(@Height, Height) WHERE VitalsID = @VitalsID;
DELETE FROM Vitals WHERE VitalsID = @VitalsID;


use nebula_hims;
ALTER TABLE Vitals ADD PatientID INT;
ALTER TABLE Vitals ADD CONSTRAINT FK_Vitals_Patient FOREIGN KEY (PatientID) REFERENCES Patient(PatientID);