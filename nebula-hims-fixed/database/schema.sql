-- 24L-0603 Hafiz Muhammad Zain Sharif
-- 24L-0558 Abdullah Bin Usman
-- 24L-0521 Hira Waseem
-- 24L-0522 Adeena Fatima



CREATE DATABASE Nebula_HIMS;
GO

USE Nebula_HIMS;
GO

-- ==========================================
-- 2. CREATE TABLES
-- ==========================================
CREATE TABLE Department (
    DepartmentID INT PRIMARY KEY IDENTITY (1 ,1),
    DepartmentName VARCHAR (100) NOT NULL ,
    Description VARCHAR ( MAX )
);

CREATE TABLE Patient (
    PatientID INT PRIMARY KEY IDENTITY (1 ,1) ,
    PatientName VARCHAR (100) NOT NULL ,
    Gender VARCHAR (20) ,
    DOB DATE ,
    ContactNo VARCHAR (20) ,
    Address VARCHAR (MAX) ,
    CNIC VARCHAR (15) UNIQUE ,
    Email VARCHAR (100) ,
    Username VARCHAR (50) ,
    Password VARCHAR (255) ,
    AdmissionStatus VARCHAR (20) NOT NULL DEFAULT 'None', 
    CONSTRAINT CHK_Patient_AdmissionStatus CHECK ( AdmissionStatus IN ('None', 'Pending', 'Admitted', 'Discharged') )
);

CREATE TABLE Vitals (
    VitalsID INT PRIMARY KEY IDENTITY (1,1) ,
    Date DATE ,
    Time TIME ,
    BP VARCHAR (20) ,
    Temperature DECIMAL (5,2) ,
    HeartRate INT ,
    Sugar DECIMAL (5,2) ,
    Weight DECIMAL (5,2) ,
    Height DECIMAL (5,2)
);

CREATE TABLE Medicine (
    MedicineID INT PRIMARY KEY IDENTITY (1,1) ,
    MedicineName VARCHAR (100),
    Price DECIMAL (10 ,2) ,
    Formula VARCHAR (255)
);

CREATE TABLE Employee (
    EmployeeID INT PRIMARY KEY IDENTITY (1,1) ,
    EmployeeName VARCHAR (100) NOT NULL ,
    OfficeStartTime TIME ,
    OfficeEndTime TIME ,
    Gender VARCHAR (20) ,
    Email VARCHAR (100) ,
    Username VARCHAR (50) ,
    Password VARCHAR (255) ,
    CNIC VARCHAR (20) UNIQUE ,
    Role VARCHAR (50) ,
    DOB DATE ,
    DepartmentID INT ,
    ContactNo VARCHAR (20) ,
    Address VARCHAR (MAX) ,
    JoiningDate DATE ,
    FOREIGN KEY ( DepartmentID ) REFERENCES Department (DepartmentID ) ON UPDATE CASCADE ON DELETE SET NULL 
);

CREATE TABLE Bed (
    BedID INT PRIMARY KEY IDENTITY (1,1) ,
    PatientID INT ,
    DoctorID INT ,
    NurseID INT ,
    VitalsID INT ,
    FOREIGN KEY (PatientID) REFERENCES Patient (PatientID) ON UPDATE CASCADE ,
    FOREIGN KEY (DoctorID) REFERENCES Employee ( EmployeeID ) ON UPDATE NO ACTION ON DELETE NO ACTION,
    FOREIGN KEY (NurseID) REFERENCES Employee (EmployeeID) ON UPDATE NO ACTION ON DELETE NO ACTION,
    FOREIGN KEY (VitalsID) REFERENCES Vitals ( VitalsID ) ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE Admission (
    AdmissionID INT PRIMARY KEY IDENTITY (1,1) ,
    PatientID INT ,
    BedID INT ,
    Date DATE ,
    Time TIME ,
    VitalsID INT ,
    FOREIGN KEY ( PatientID ) REFERENCES Patient ( PatientID ) ON UPDATE CASCADE ,
    FOREIGN KEY ( BedID ) REFERENCES Bed (BedID) ON UPDATE NO ACTION ,
    FOREIGN KEY ( VitalsID ) REFERENCES Vitals ( VitalsID ) ON UPDATE NO ACTION ON DELETE SET NULL
);

CREATE TABLE Appointments (
    AppointmentID INT PRIMARY KEY IDENTITY (1,1) ,
    DoctorID INT ,
    PatientID INT ,
    Date DATE ,
    Time TIME ,
    AdmissionRecommended BIT NOT NULL DEFAULT 0 ,
    FOREIGN KEY ( DoctorID ) REFERENCES Employee ( EmployeeID ) ON UPDATE CASCADE ON DELETE SET NULL ,
    FOREIGN KEY ( PatientID ) REFERENCES Patient ( PatientID ) ON UPDATE NO ACTION
);

CREATE TABLE Pharmacy (
    MedicineID INT ,
    Quantity INT DEFAULT 0 ,
    Sales DECIMAL (10 ,2) DEFAULT 0.00 ,
    PRIMARY KEY (MedicineID) ,
    FOREIGN KEY (MedicineID) REFERENCES Medicine (MedicineID) ON UPDATE CASCADE
);

CREATE TABLE Prescription (
    PrescriptionID INT PRIMARY KEY IDENTITY (1 ,1) ,
    DoctorID INT ,
    PatientID INT ,
    Dose VARCHAR (100) ,
    MedicineID INT ,
    Disease VARCHAR (100) ,
    Time TIME ,
    Date DATE ,
    Remarks VARCHAR (MAX) ,
    FOREIGN KEY (DoctorID) REFERENCES Employee (EmployeeID) ,
    FOREIGN KEY (PatientID) REFERENCES Patient (PatientID) ON UPDATE NO ACTION ,
    FOREIGN KEY ( MedicineID ) REFERENCES Medicine ( MedicineID ) ON UPDATE CASCADE
);

CREATE TABLE Consultation (
    ConsultationID INT PRIMARY KEY IDENTITY (1,1) ,
    DoctorID INT ,
    PatientID INT ,
    Date DATE ,
    Time TIME ,
    Note VARCHAR ( MAX) ,
    PrescriptionID INT ,
    FOREIGN KEY ( DoctorID ) REFERENCES Employee (EmployeeID ),
    FOREIGN KEY ( PatientID ) REFERENCES Patient (PatientID) ON UPDATE NO ACTION ,
    FOREIGN KEY ( PrescriptionID ) REFERENCES Prescription (PrescriptionID ) ON UPDATE CASCADE
);

CREATE TABLE GlobalAuditLog (
    AuditID INT PRIMARY KEY IDENTITY (1 ,1) ,
    TableName VARCHAR (50) ,
    RecordID VARCHAR (50) ,
    OperationType VARCHAR (10) , 
    OldValue NVARCHAR (MAX) , 
    NewValue NVARCHAR (MAX),
    ActionDate DATETIME DEFAULT GETDATE ()
);
GO

-- ==========================================
-- 3. STORED PROCEDURES
-- ==========================================
CREATE PROCEDURE sp_GetPatientBill
    @PatientID INT
AS
BEGIN
    SET NOCOUNT ON;

    -- Result Set 1: Detailed Itemized List
    SELECT
        p.PatientName,
        c.Date AS ConsultationDate,
        e.EmployeeName AS DoctorName,
        m.MedicineName,
        m.Price AS UnitPrice,
        pr.Dose,
        m.Price AS LineCost
    FROM Consultation c
    INNER JOIN Patient p ON c.PatientID = p.PatientID
    INNER JOIN Employee e ON c.DoctorID = e.EmployeeID
    INNER JOIN Prescription pr ON c.PrescriptionID = pr.PrescriptionID
    INNER JOIN Medicine m ON pr.MedicineID = m.MedicineID
    WHERE c.PatientID = @PatientID
    ORDER BY c.Date DESC;

    -- Result Set 2: Grand Total Summary
    SELECT
        p.PatientName,
        COUNT(DISTINCT c.ConsultationID) AS TotalConsultations,
        SUM(m.Price) AS TotalMedicineCost
    FROM Consultation c
    INNER JOIN Patient p ON c.PatientID = p.PatientID
    INNER JOIN Prescription pr ON c.PrescriptionID = pr.PrescriptionID
    INNER JOIN Medicine m ON pr.MedicineID = m.MedicineID
    WHERE c.PatientID = @PatientID
    GROUP BY p.PatientName;
END;
GO

-- ==========================================
-- 4. CUSTOM BUSINESS LOGIC TRIGGERS
-- ==========================================
CREATE TRIGGER trg_Appointments_AdmissionFlag
ON Appointments 
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF UPDATE(AdmissionRecommended)
    BEGIN
        UPDATE Patient
        SET AdmissionStatus = 'Pending'
        FROM Patient p
        INNER JOIN Inserted i ON p.PatientID = i.PatientID
        INNER JOIN Deleted d ON i.AppointmentID = d.AppointmentID
        WHERE i.AdmissionRecommended = 1 AND d.AdmissionRecommended = 0; 
    END
END;
GO

CREATE TRIGGER trg_Admission_Admit
ON Admission 
AFTER INSERT
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE Patient 
    SET AdmissionStatus = 'Admitted'
    FROM Patient p 
    INNER JOIN INSERTED i ON p.PatientID = i.PatientID;

    UPDATE Bed 
    SET PatientID = i.PatientID
    FROM Bed b 
    INNER JOIN INSERTED i ON b.BedID = i.BedID;
END;
GO

CREATE TRIGGER trg_Admission_Discharge
ON Admission 
AFTER DELETE
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE Patient 
    SET AdmissionStatus = 'Discharged'
    FROM Patient p 
    INNER JOIN DELETED d ON p.PatientID = d.PatientID;

    UPDATE Bed 
    SET PatientID = NULL
    FROM Bed b 
    INNER JOIN DELETED d ON b.BedID = d.BedID;
END;
GO

CREATE TRIGGER trg_Prescription_StockDeduct
ON Prescription 
AFTER INSERT
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE Pharmacy
    SET Quantity = Quantity - 1
    FROM Pharmacy ph 
    INNER JOIN INSERTED i ON ph.MedicineID = i.MedicineID;
END;
GO
                                                                                        

-- 5. AUDIT TRIGGERS (INLINE TO AVOID 'DELETED' ERROR)

-- Department Audit
CREATE TRIGGER trg_Department_Audit ON Department AFTER INSERT, UPDATE, DELETE AS 
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT * FROM inserted) AND NOT EXISTS (SELECT * FROM deleted)
        INSERT INTO GlobalAuditLog (TableName, RecordID, OperationType, OldValue, NewValue)
        SELECT 'Department', CAST(DepartmentID AS VARCHAR(50)), 'INSERT', NULL, (SELECT * FROM inserted i2 WHERE i2.DepartmentID = i.DepartmentID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER) FROM inserted i;
    IF EXISTS (SELECT * FROM deleted) AND NOT EXISTS (SELECT * FROM inserted)
        INSERT INTO GlobalAuditLog (TableName, RecordID, OperationType, OldValue, NewValue)
        SELECT 'Department', CAST(DepartmentID AS VARCHAR(50)), 'DELETE', (SELECT * FROM deleted d2 WHERE d2.DepartmentID = d.DepartmentID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER), NULL FROM deleted d;
    IF EXISTS (SELECT * FROM inserted) AND EXISTS (SELECT * FROM deleted)
        INSERT INTO GlobalAuditLog (TableName, RecordID, OperationType, OldValue, NewValue)
        SELECT 'Department', CAST(i.DepartmentID AS VARCHAR(50)), 'UPDATE', (SELECT * FROM deleted d2 WHERE d2.DepartmentID = i.DepartmentID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER), (SELECT * FROM inserted i2 WHERE i2.DepartmentID = i.DepartmentID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER) FROM inserted i;
END;
GO

-- Patient Audit
CREATE TRIGGER trg_Patient_Audit ON Patient AFTER INSERT, UPDATE, DELETE AS 
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT * FROM inserted) AND NOT EXISTS (SELECT * FROM deleted)
        INSERT INTO GlobalAuditLog (TableName, RecordID, OperationType, OldValue, NewValue)
        SELECT 'Patient', CAST(PatientID AS VARCHAR(50)), 'INSERT', NULL, (SELECT * FROM inserted i2 WHERE i2.PatientID = i.PatientID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER) FROM inserted i;
    IF EXISTS (SELECT * FROM deleted) AND NOT EXISTS (SELECT * FROM inserted)
        INSERT INTO GlobalAuditLog (TableName, RecordID, OperationType, OldValue, NewValue)
        SELECT 'Patient', CAST(PatientID AS VARCHAR(50)), 'DELETE', (SELECT * FROM deleted d2 WHERE d2.PatientID = d.PatientID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER), NULL FROM deleted d;
    IF EXISTS (SELECT * FROM inserted) AND EXISTS (SELECT * FROM deleted)
        INSERT INTO GlobalAuditLog (TableName, RecordID, OperationType, OldValue, NewValue)
        SELECT 'Patient', CAST(i.PatientID AS VARCHAR(50)), 'UPDATE', (SELECT * FROM deleted d2 WHERE d2.PatientID = i.PatientID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER), (SELECT * FROM inserted i2 WHERE i2.PatientID = i.PatientID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER) FROM inserted i;
END;
GO

-- Vitals Audit
CREATE TRIGGER trg_Vitals_Audit ON Vitals AFTER INSERT, UPDATE, DELETE AS 
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT * FROM inserted) AND NOT EXISTS (SELECT * FROM deleted)
        INSERT INTO GlobalAuditLog (TableName, RecordID, OperationType, OldValue, NewValue)
        SELECT 'Vitals', CAST(VitalsID AS VARCHAR(50)), 'INSERT', NULL, (SELECT * FROM inserted i2 WHERE i2.VitalsID = i.VitalsID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER) FROM inserted i;
    IF EXISTS (SELECT * FROM deleted) AND NOT EXISTS (SELECT * FROM inserted)
        INSERT INTO GlobalAuditLog (TableName, RecordID, OperationType, OldValue, NewValue)
        SELECT 'Vitals', CAST(VitalsID AS VARCHAR(50)), 'DELETE', (SELECT * FROM deleted d2 WHERE d2.VitalsID = d.VitalsID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER), NULL FROM deleted d;
    IF EXISTS (SELECT * FROM inserted) AND EXISTS (SELECT * FROM deleted)
        INSERT INTO GlobalAuditLog (TableName, RecordID, OperationType, OldValue, NewValue)
        SELECT 'Vitals', CAST(i.VitalsID AS VARCHAR(50)), 'UPDATE', (SELECT * FROM deleted d2 WHERE d2.VitalsID = i.VitalsID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER), (SELECT * FROM inserted i2 WHERE i2.VitalsID = i.VitalsID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER) FROM inserted i;
END;
GO

-- Medicine Audit
CREATE TRIGGER trg_Medicine_Audit ON Medicine AFTER INSERT, UPDATE, DELETE AS 
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT * FROM inserted) AND NOT EXISTS (SELECT * FROM deleted)
        INSERT INTO GlobalAuditLog (TableName, RecordID, OperationType, OldValue, NewValue)
        SELECT 'Medicine', CAST(MedicineID AS VARCHAR(50)), 'INSERT', NULL, (SELECT * FROM inserted i2 WHERE i2.MedicineID = i.MedicineID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER) FROM inserted i;
    IF EXISTS (SELECT * FROM deleted) AND NOT EXISTS (SELECT * FROM inserted)
        INSERT INTO GlobalAuditLog (TableName, RecordID, OperationType, OldValue, NewValue)
        SELECT 'Medicine', CAST(MedicineID AS VARCHAR(50)), 'DELETE', (SELECT * FROM deleted d2 WHERE d2.MedicineID = d.MedicineID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER), NULL FROM deleted d;
    IF EXISTS (SELECT * FROM inserted) AND EXISTS (SELECT * FROM deleted)
        INSERT INTO GlobalAuditLog (TableName, RecordID, OperationType, OldValue, NewValue)
        SELECT 'Medicine', CAST(i.MedicineID AS VARCHAR(50)), 'UPDATE', (SELECT * FROM deleted d2 WHERE d2.MedicineID = i.MedicineID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER), (SELECT * FROM inserted i2 WHERE i2.MedicineID = i.MedicineID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER) FROM inserted i;
END;
GO

-- Employee Audit
CREATE TRIGGER trg_Employee_Audit ON Employee AFTER INSERT, UPDATE, DELETE AS 
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT * FROM inserted) AND NOT EXISTS (SELECT * FROM deleted)
        INSERT INTO GlobalAuditLog (TableName, RecordID, OperationType, OldValue, NewValue)
        SELECT 'Employee', CAST(EmployeeID AS VARCHAR(50)), 'INSERT', NULL, (SELECT * FROM inserted i2 WHERE i2.EmployeeID = i.EmployeeID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER) FROM inserted i;
    IF EXISTS (SELECT * FROM deleted) AND NOT EXISTS (SELECT * FROM inserted)
        INSERT INTO GlobalAuditLog (TableName, RecordID, OperationType, OldValue, NewValue)
        SELECT 'Employee', CAST(EmployeeID AS VARCHAR(50)), 'DELETE', (SELECT * FROM deleted d2 WHERE d2.EmployeeID = d.EmployeeID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER), NULL FROM deleted d;
    IF EXISTS (SELECT * FROM inserted) AND EXISTS (SELECT * FROM deleted)
        INSERT INTO GlobalAuditLog (TableName, RecordID, OperationType, OldValue, NewValue)
        SELECT 'Employee', CAST(i.EmployeeID AS VARCHAR(50)), 'UPDATE', (SELECT * FROM deleted d2 WHERE d2.EmployeeID = i.EmployeeID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER), (SELECT * FROM inserted i2 WHERE i2.EmployeeID = i.EmployeeID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER) FROM inserted i;
END;
GO

-- Bed Audit
CREATE TRIGGER trg_Bed_Audit ON Bed AFTER INSERT, UPDATE, DELETE AS 
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT * FROM inserted) AND NOT EXISTS (SELECT * FROM deleted)
        INSERT INTO GlobalAuditLog (TableName, RecordID, OperationType, OldValue, NewValue)
        SELECT 'Bed', CAST(BedID AS VARCHAR(50)), 'INSERT', NULL, (SELECT * FROM inserted i2 WHERE i2.BedID = i.BedID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER) FROM inserted i;
    IF EXISTS (SELECT * FROM deleted) AND NOT EXISTS (SELECT * FROM inserted)
        INSERT INTO GlobalAuditLog (TableName, RecordID, OperationType, OldValue, NewValue)
        SELECT 'Bed', CAST(BedID AS VARCHAR(50)), 'DELETE', (SELECT * FROM deleted d2 WHERE d2.BedID = d.BedID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER), NULL FROM deleted d;
    IF EXISTS (SELECT * FROM inserted) AND EXISTS (SELECT * FROM deleted)
        INSERT INTO GlobalAuditLog (TableName, RecordID, OperationType, OldValue, NewValue)
        SELECT 'Bed', CAST(i.BedID AS VARCHAR(50)), 'UPDATE', (SELECT * FROM deleted d2 WHERE d2.BedID = i.BedID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER), (SELECT * FROM inserted i2 WHERE i2.BedID = i.BedID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER) FROM inserted i;
END;
GO

-- Admission Audit
CREATE TRIGGER trg_Admission_Audit ON Admission AFTER INSERT, UPDATE, DELETE AS 
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT * FROM inserted) AND NOT EXISTS (SELECT * FROM deleted)
        INSERT INTO GlobalAuditLog (TableName, RecordID, OperationType, OldValue, NewValue)
        SELECT 'Admission', CAST(AdmissionID AS VARCHAR(50)), 'INSERT', NULL, (SELECT * FROM inserted i2 WHERE i2.AdmissionID = i.AdmissionID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER) FROM inserted i;
    IF EXISTS (SELECT * FROM deleted) AND NOT EXISTS (SELECT * FROM inserted)
        INSERT INTO GlobalAuditLog (TableName, RecordID, OperationType, OldValue, NewValue)
        SELECT 'Admission', CAST(AdmissionID AS VARCHAR(50)), 'DELETE', (SELECT * FROM deleted d2 WHERE d2.AdmissionID = d.AdmissionID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER), NULL FROM deleted d;
    IF EXISTS (SELECT * FROM inserted) AND EXISTS (SELECT * FROM deleted)
        INSERT INTO GlobalAuditLog (TableName, RecordID, OperationType, OldValue, NewValue)
        SELECT 'Admission', CAST(i.AdmissionID AS VARCHAR(50)), 'UPDATE', (SELECT * FROM deleted d2 WHERE d2.AdmissionID = i.AdmissionID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER), (SELECT * FROM inserted i2 WHERE i2.AdmissionID = i.AdmissionID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER) FROM inserted i;
END;
GO

-- Appointments Audit
CREATE TRIGGER trg_Appointments_Audit ON Appointments AFTER INSERT, UPDATE, DELETE AS 
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT * FROM inserted) AND NOT EXISTS (SELECT * FROM deleted)
        INSERT INTO GlobalAuditLog (TableName, RecordID, OperationType, OldValue, NewValue)
        SELECT 'Appointments', CAST(AppointmentID AS VARCHAR(50)), 'INSERT', NULL, (SELECT * FROM inserted i2 WHERE i2.AppointmentID = i.AppointmentID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER) FROM inserted i;
    IF EXISTS (SELECT * FROM deleted) AND NOT EXISTS (SELECT * FROM inserted)
        INSERT INTO GlobalAuditLog (TableName, RecordID, OperationType, OldValue, NewValue)
        SELECT 'Appointments', CAST(AppointmentID AS VARCHAR(50)), 'DELETE', (SELECT * FROM deleted d2 WHERE d2.AppointmentID = d.AppointmentID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER), NULL FROM deleted d;
    IF EXISTS (SELECT * FROM inserted) AND EXISTS (SELECT * FROM deleted)
        INSERT INTO GlobalAuditLog (TableName, RecordID, OperationType, OldValue, NewValue)
        SELECT 'Appointments', CAST(i.AppointmentID AS VARCHAR(50)), 'UPDATE', (SELECT * FROM deleted d2 WHERE d2.AppointmentID = i.AppointmentID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER), (SELECT * FROM inserted i2 WHERE i2.AppointmentID = i.AppointmentID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER) FROM inserted i;
END;
GO

-- Prescription Audit
CREATE TRIGGER trg_Prescription_Audit ON Prescription AFTER INSERT, UPDATE, DELETE AS 
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT * FROM inserted) AND NOT EXISTS (SELECT * FROM deleted)
        INSERT INTO GlobalAuditLog (TableName, RecordID, OperationType, OldValue, NewValue)
        SELECT 'Prescription', CAST(PrescriptionID AS VARCHAR(50)), 'INSERT', NULL, (SELECT * FROM inserted i2 WHERE i2.PrescriptionID = i.PrescriptionID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER) FROM inserted i;
    IF EXISTS (SELECT * FROM deleted) AND NOT EXISTS (SELECT * FROM inserted)
        INSERT INTO GlobalAuditLog (TableName, RecordID, OperationType, OldValue, NewValue)
        SELECT 'Prescription', CAST(PrescriptionID AS VARCHAR(50)), 'DELETE', (SELECT * FROM deleted d2 WHERE d2.PrescriptionID = d.PrescriptionID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER), NULL FROM deleted d;
    IF EXISTS (SELECT * FROM inserted) AND EXISTS (SELECT * FROM deleted)
        INSERT INTO GlobalAuditLog (TableName, RecordID, OperationType, OldValue, NewValue)
        SELECT 'Prescription', CAST(i.PrescriptionID AS VARCHAR(50)), 'UPDATE', (SELECT * FROM deleted d2 WHERE d2.PrescriptionID = i.PrescriptionID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER), (SELECT * FROM inserted i2 WHERE i2.PrescriptionID = i.PrescriptionID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER) FROM inserted i;
END;
GO

-- Consultation Audit
CREATE TRIGGER trg_Consultation_Audit ON Consultation AFTER INSERT, UPDATE, DELETE AS 
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT * FROM inserted) AND NOT EXISTS (SELECT * FROM deleted)
        INSERT INTO GlobalAuditLog (TableName, RecordID, OperationType, OldValue, NewValue)
        SELECT 'Consultation', CAST(ConsultationID AS VARCHAR(50)), 'INSERT', NULL, (SELECT * FROM inserted i2 WHERE i2.ConsultationID = i.ConsultationID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER) FROM inserted i;
    IF EXISTS (SELECT * FROM deleted) AND NOT EXISTS (SELECT * FROM inserted)
        INSERT INTO GlobalAuditLog (TableName, RecordID, OperationType, OldValue, NewValue)
        SELECT 'Consultation', CAST(ConsultationID AS VARCHAR(50)), 'DELETE', (SELECT * FROM deleted d2 WHERE d2.ConsultationID = d.ConsultationID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER), NULL FROM deleted d;
    IF EXISTS (SELECT * FROM inserted) AND EXISTS (SELECT * FROM deleted)
        INSERT INTO GlobalAuditLog (TableName, RecordID, OperationType, OldValue, NewValue)
        SELECT 'Consultation', CAST(i.ConsultationID AS VARCHAR(50)), 'UPDATE', (SELECT * FROM deleted d2 WHERE d2.ConsultationID = i.ConsultationID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER), (SELECT * FROM inserted i2 WHERE i2.ConsultationID = i.ConsultationID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER) FROM inserted i;
END;
GO

-- Pharmacy Audit
CREATE TRIGGER trg_Pharmacy_Audit ON Pharmacy AFTER INSERT, UPDATE, DELETE AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT * FROM inserted) AND NOT EXISTS (SELECT * FROM deleted)
        INSERT INTO GlobalAuditLog (TableName, RecordID, OperationType, OldValue, NewValue)
        SELECT 'Pharmacy', CAST(MedicineID AS VARCHAR(50)), 'INSERT', NULL, (SELECT * FROM Inserted i2 WHERE i2.MedicineID = i.MedicineID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER) FROM Inserted i;
    IF EXISTS (SELECT * FROM deleted) AND NOT EXISTS (SELECT * FROM inserted)
        INSERT INTO GlobalAuditLog (TableName, RecordID, OperationType, OldValue, NewValue)
        SELECT 'Pharmacy', CAST(MedicineID AS VARCHAR(50)), 'DELETE', (SELECT * FROM Deleted d2 WHERE d2.MedicineID = d.MedicineID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER), NULL FROM Deleted d;
    IF EXISTS (SELECT * FROM inserted) AND EXISTS (SELECT * FROM deleted)
        INSERT INTO GlobalAuditLog (TableName, RecordID, OperationType, OldValue, NewValue)
        SELECT 'Pharmacy', CAST(i.MedicineID AS VARCHAR(50)), 'UPDATE', (SELECT * FROM Deleted d2 WHERE d2.MedicineID = i.MedicineID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER), (SELECT * FROM Inserted i2 WHERE i2.MedicineID = i.MedicineID FOR JSON PATH, WITHOUT_ARRAY_WRAPPER) FROM Inserted i;
END;
GO

-- ==========================================
-- 6. DATA INSERTS
-- ==========================================

-- DEPARTMENTS
INSERT INTO Department (DepartmentName, Description) VALUES
('Cardiology', 'Heart and cardiovascular diseases'),
('General Physician', 'General outpatient consultations'),
('Neurology', 'Brain and nervous system disorders'),
('Orthopedics', 'Bone, joint and muscle conditions'),
('Pediatrics', 'Medical care for children under 16');

-- MEDICINES
INSERT INTO Medicine (MedicineName, Price, Formula) VALUES
('Aspirin', 5.50, 'Acetylsalicylic Acid'),
('Amoxicillin', 12.00, 'Amoxicillin Trihydrate'),
('Paracetamol', 3.00, 'Acetaminophen'),
('Metformin', 8.00, 'Metformin Hydrochloride'),
('Atorvastatin', 15.00, 'Atorvastatin Calcium'),
('Omeprazole', 7.50, 'Omeprazole Magnesium'),
('Lisinopril', 9.00, 'Lisinopril Dihydrate');

-- PHARMACY STOCK
INSERT INTO Pharmacy (MedicineID, Quantity, Sales) VALUES
(1, 250, 0), (2, 180, 0), (3, 500, 0),
(4, 120, 0), (5, 90, 0), (6, 200, 0), (7, 150, 0);

-- EMPLOYEES
INSERT INTO Employee 
(EmployeeName, Role, DepartmentID, Username, Password, Email, CNIC, JoiningDate, OfficeStartTime, OfficeEndTime, Gender, DOB)
VALUES 
('Dr. Ayesha Malik', 'Doctor', 1, 'dr.ayesha', '$2b$10$hashedpwd1', 'ayesha@nebula.com', '35201-1111111-1', '2022-01-15', '08:00', '16:00', 'Female', '1985-06-12'),
('Dr. Omar Raza', 'Doctor', 3, 'dr.omar', '$2b$10$hashedpwd2', 'omar@nebula.com', '35201-2222222-2', '2021-06-01', '09:00', '17:00', 'Male', '1982-03-24'),
('Dr. Sana Khan', 'Doctor', 2, 'dr.sana', '$2b$10$hashedpwd3', 'sana@nebula.com', '35201-3333333-3', '2023-02-10', '08:30', '16:30', 'Female', '1990-11-05'),
('Admin Ali', 'Admin', NULL, 'admin', '$2b$10$hashedpwd4', 'admin@nebula.com', '35201-4444444-4', '2020-01-01', '08:00', '17:00', 'Male', '1988-07-19'),
('Nurse Sara', 'Nurse', 1, 'nurse.sara', '$2b$10$hashedpwd5', 'sara@nebula.com', '35201-5555555-5', '2023-03-10', '07:00', '15:00', 'Female', '1995-04-22');

-- PATIENTS
INSERT INTO Patient (PatientName, Gender, DOB, ContactNo, CNIC, Email, Username, Password, AdmissionStatus)
VALUES
('Ali Hassan', 'Male', '1985-04-12', '0300-1111111', '35201-6666666-6', 'ali@email.com', 'ali.hassan', '$2b$10$hp1', 'None'),
('Fatima Noor', 'Female', '1992-08-25', '0301-2222222', '35201-7777777-7', 'fatima@email.com', 'fatima.noor', '$2b$10$hp2', 'None'),
('Ahmed Siddiqui', 'Male', '1978-11-03', '0302-3333333', '35201-8888888-8', 'ahmed@email.com', 'ahmed.sid', '$2b$10$hp3', 'None'),
('Sara Bano', 'Female', '2001-02-14', '0303-4444444', '35201-9999999-9', 'sara@email.com', 'sara.bano', '$2b$10$hp4', 'None'),
('Bilal Chaudhry', 'Male', '1970-07-30', '0304-5555555', '35201-0000000-0', 'bilal@email.com', 'bilal.ch', '$2b$10$hp5', 'Admitted');

-- VITALS
INSERT INTO Vitals (Date, Time, BP, Temperature, HeartRate, Sugar, Weight, Height) VALUES
('2026-01-10', '09:00', '120/80', 37.0, 72, 5.5, 70, 170),
('2026-01-12', '10:30', '130/85', 37.2, 80, 6.1, 68, 165),
('2026-02-01', '08:45', '110/70', 36.8, 68, 4.9, 80, 175);

-- BEDS
INSERT INTO Bed (PatientID, DoctorID, NurseID, VitalsID) VALUES
(5, 1, 5, 3), 
(NULL, NULL, NULL, NULL),
(NULL, NULL, NULL, NULL);

-- ADMISSION
INSERT INTO Admission (PatientID, BedID, Date, Time, VitalsID) VALUES
(5, 1, '2026-02-01', '09:00', 3);

-- APPOINTMENTS
INSERT INTO Appointments (DoctorID, PatientID, Date, Time, AdmissionRecommended) VALUES
(1, 1, '2026-02-10', '09:00', 0),
(3, 2, '2026-02-10', '10:00', 0),
(2, 3, '2026-02-11', '11:00', 0),
(1, 4, '2026-02-12', '09:30', 1), 
(3, 1, '2026-02-13', '14:00', 0);

-- PRESCRIPTIONS
INSERT INTO Prescription (DoctorID, PatientID, Dose, MedicineID, Disease, Date, Time, Remarks) VALUES
(1, 1, '1 tablet twice daily', 1, 'Hypertension', '2026-02-10', '09:30', 'Monitor BP weekly'),
(3, 2, '1 capsule thrice daily', 2, 'Throat Infection', '2026-02-10', '10:45', 'Complete the course'),
(2, 3, '1 tablet once daily', 5, 'High Cholesterol', '2026-02-11', '11:30', 'Avoid fatty foods'),
(1, 4, '1 tablet as needed', 3, 'Fever', '2026-02-12', '10:00', 'Rest and fluids');

-- CONSULTATIONS
INSERT INTO Consultation (DoctorID, PatientID, Date, Time, Note, PrescriptionID) VALUES
(1, 1, '2026-02-10', '09:30', 'Patient presents with elevated BP. Prescribed Aspirin.', 1),
(3, 2, '2026-02-10', '10:45', 'Throat inflammation observed. Antibiotics prescribed.', 2),
(2, 3, '2026-02-11', '11:30', 'Lipid panel elevated. Statin therapy initiated.', 3),
(1, 4, '2026-02-12', '10:00', 'Mild fever, no bacterial infection. Symptomatic treatment.', 4);
 SELECT * FROM Employee WHERE Role = 'Admin'; 
-- 1. Delete any existing failed attempts
DELETE FROM Employee WHERE Username = 'viberider';

-- 2. Insert fresh with lowercase username to match your screenshot
INSERT INTO Employee (EmployeeName, Username, Password, Role) 
VALUES ('Abdullah', 'viberider', '$2b$10$cdoB5is/fLF7PY7Z1aln2OF.RlPo188zhWTG0Tdz59kPyktrmFHOW', 'Admin');

-- 3. Verify it's there
SELECT * FROM Employee;