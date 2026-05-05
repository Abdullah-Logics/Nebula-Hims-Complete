export interface Admission {
  id: string
  patientName: string
  patientInitials: string
  assignedDoctor: string
  assignedNurse: string
  bedNo: string
  admissionDate: string
  dischargeDate?: string
  status: "Admitted" | "Discharged"
  department: string
  vitals?: {
    bp: string
    temperature: string
    heartRate: string
    bloodSugar: string
  }
  notes?: string
}

export interface PendingPatient {
  id: string
  patientName: string
  patientInitials: string
  flaggedBy: string
  department: string
  flagDate: string
  status: "Pending"
}

export interface Bed {
  id: string
  bedNo: string
  assignedDoctor: string
  assignedNurse: string
  isOccupied: boolean
}

export interface Doctor {
  id: string
  name: string
}

export interface Nurse {
  id: string
  name: string
}

// Dummy data
export const admissions: Admission[] = [
  {
    id: "ADM-001",
    patientName: "Muhammad Ali",
    patientInitials: "MA",
    assignedDoctor: "Dr. Ayesha Malik",
    assignedNurse: "Nurse Zara",
    bedNo: "Bed #7",
    admissionDate: "28 April 2026",
    status: "Admitted",
    department: "Cardiology",
    vitals: { bp: "120/80", temperature: "98.6°F", heartRate: "72 bpm", bloodSugar: "95 mg/dL" },
  },
  {
    id: "ADM-002",
    patientName: "Sara Khan",
    patientInitials: "SK",
    assignedDoctor: "Dr. Hassan Raza",
    assignedNurse: "Nurse Amna",
    bedNo: "Bed #12",
    admissionDate: "27 April 2026",
    status: "Admitted",
    department: "Neurology",
    vitals: { bp: "118/76", temperature: "98.4°F", heartRate: "68 bpm", bloodSugar: "92 mg/dL" },
  },
  {
    id: "ADM-003",
    patientName: "Fatima Ahmed",
    patientInitials: "FA",
    assignedDoctor: "Dr. Ayesha Malik",
    assignedNurse: "Nurse Zara",
    bedNo: "Bed #3",
    admissionDate: "25 April 2026",
    dischargeDate: "30 April 2026",
    status: "Discharged",
    department: "Orthopedics",
    vitals: { bp: "115/75", temperature: "98.2°F", heartRate: "70 bpm", bloodSugar: "88 mg/dL" },
  },
  {
    id: "ADM-004",
    patientName: "Omar Sheikh",
    patientInitials: "OS",
    assignedDoctor: "Dr. Hassan Raza",
    assignedNurse: "Nurse Amna",
    bedNo: "Bed #21",
    admissionDate: "26 April 2026",
    status: "Admitted",
    department: "General Medicine",
    vitals: { bp: "130/85", temperature: "99.1°F", heartRate: "78 bpm", bloodSugar: "102 mg/dL" },
  },
  {
    id: "ADM-005",
    patientName: "Zara Malik",
    patientInitials: "ZM",
    assignedDoctor: "Dr. Ayesha Malik",
    assignedNurse: "Nurse Zara",
    bedNo: "Bed #15",
    admissionDate: "24 April 2026",
    dischargeDate: "1 May 2026",
    status: "Discharged",
    department: "Pediatrics",
    vitals: { bp: "110/70", temperature: "98.0°F", heartRate: "65 bpm", bloodSugar: "85 mg/dL" },
  },
  {
    id: "ADM-006",
    patientName: "Hassan Raza",
    patientInitials: "HR",
    assignedDoctor: "Dr. Hassan Raza",
    assignedNurse: "Nurse Amna",
    bedNo: "Bed #8",
    admissionDate: "29 April 2026",
    status: "Admitted",
    department: "Cardiology",
    vitals: { bp: "125/82", temperature: "98.8°F", heartRate: "74 bpm", bloodSugar: "98 mg/dL" },
  },
  {
    id: "ADM-007",
    patientName: "Ayesha Bibi",
    patientInitials: "AB",
    assignedDoctor: "Dr. Ayesha Malik",
    assignedNurse: "Nurse Zara",
    bedNo: "Bed #33",
    admissionDate: "30 April 2026",
    status: "Admitted",
    department: "Gynecology",
    vitals: { bp: "112/72", temperature: "98.5°F", heartRate: "69 bpm", bloodSugar: "90 mg/dL" },
  },
  {
    id: "ADM-008",
    patientName: "Usman Tariq",
    patientInitials: "UT",
    assignedDoctor: "Dr. Hassan Raza",
    assignedNurse: "Nurse Amna",
    bedNo: "Bed #45",
    admissionDate: "1 May 2026",
    status: "Admitted",
    department: "ENT",
    vitals: { bp: "122/78", temperature: "98.7°F", heartRate: "71 bpm", bloodSugar: "94 mg/dL" },
  },
]

export const pendingPatients: PendingPatient[] = [
  {
    id: "PAT-101",
    patientName: "Ahmed Khan",
    patientInitials: "AK",
    flaggedBy: "Dr. Ayesha Malik",
    department: "Cardiology",
    flagDate: "1 May 2026",
    status: "Pending",
  },
  {
    id: "PAT-102",
    patientName: "Sana Fatima",
    patientInitials: "SF",
    flaggedBy: "Dr. Hassan Raza",
    department: "Neurology",
    flagDate: "1 May 2026",
    status: "Pending",
  },
  {
    id: "PAT-103",
    patientName: "Bilal Ahmed",
    patientInitials: "BA",
    flaggedBy: "Dr. Ayesha Malik",
    department: "Orthopedics",
    flagDate: "30 April 2026",
    status: "Pending",
  },
  {
    id: "PAT-104",
    patientName: "Maryam Noor",
    patientInitials: "MN",
    flaggedBy: "Dr. Hassan Raza",
    department: "General Medicine",
    flagDate: "30 April 2026",
    status: "Pending",
  },
  {
    id: "PAT-105",
    patientName: "Imran Shah",
    patientInitials: "IS",
    flaggedBy: "Dr. Ayesha Malik",
    department: "Cardiology",
    flagDate: "29 April 2026",
    status: "Pending",
  },
  {
    id: "PAT-106",
    patientName: "Nadia Bibi",
    patientInitials: "NB",
    flaggedBy: "Dr. Hassan Raza",
    department: "Pediatrics",
    flagDate: "29 April 2026",
    status: "Pending",
  },
  {
    id: "PAT-107",
    patientName: "Tariq Mehmood",
    patientInitials: "TM",
    flaggedBy: "Dr. Ayesha Malik",
    department: "ENT",
    flagDate: "28 April 2026",
    status: "Pending",
  },
]

export const availableBeds: Bed[] = [
  { id: "bed-1", bedNo: "Bed #2", assignedDoctor: "Dr. Ayesha Malik", assignedNurse: "Nurse Zara", isOccupied: false },
  { id: "bed-2", bedNo: "Bed #5", assignedDoctor: "Dr. Hassan Raza", assignedNurse: "Nurse Amna", isOccupied: false },
  { id: "bed-3", bedNo: "Bed #9", assignedDoctor: "Dr. Ayesha Malik", assignedNurse: "Nurse Zara", isOccupied: false },
  { id: "bed-4", bedNo: "Bed #14", assignedDoctor: "Dr. Hassan Raza", assignedNurse: "Nurse Amna", isOccupied: false },
  { id: "bed-5", bedNo: "Bed #18", assignedDoctor: "Dr. Ayesha Malik", assignedNurse: "Nurse Zara", isOccupied: false },
  { id: "bed-6", bedNo: "Bed #22", assignedDoctor: "Dr. Hassan Raza", assignedNurse: "Nurse Amna", isOccupied: false },
  { id: "bed-7", bedNo: "Bed #27", assignedDoctor: "Dr. Ayesha Malik", assignedNurse: "Nurse Zara", isOccupied: false },
  { id: "bed-8", bedNo: "Bed #31", assignedDoctor: "Dr. Hassan Raza", assignedNurse: "Nurse Amna", isOccupied: false },
  { id: "bed-9", bedNo: "Bed #38", assignedDoctor: "Dr. Ayesha Malik", assignedNurse: "Nurse Zara", isOccupied: false },
  { id: "bed-10", bedNo: "Bed #42", assignedDoctor: "Dr. Hassan Raza", assignedNurse: "Nurse Amna", isOccupied: false },
  { id: "bed-11", bedNo: "Bed #47", assignedDoctor: "Dr. Ayesha Malik", assignedNurse: "Nurse Zara", isOccupied: false },
  { id: "bed-12", bedNo: "Bed #50", assignedDoctor: "Dr. Hassan Raza", assignedNurse: "Nurse Amna", isOccupied: false },
]

export const doctors: Doctor[] = [
  { id: "doc-1", name: "Dr. Ayesha Malik" },
  { id: "doc-2", name: "Dr. Hassan Raza" },
  { id: "doc-3", name: "Dr. Fatima Noor" },
  { id: "doc-4", name: "Dr. Ahmed Shah" },
]

export const nurses: Nurse[] = [
  { id: "nurse-1", name: "Nurse Zara" },
  { id: "nurse-2", name: "Nurse Amna" },
  { id: "nurse-3", name: "Nurse Fatima" },
  { id: "nurse-4", name: "Nurse Sara" },
]
