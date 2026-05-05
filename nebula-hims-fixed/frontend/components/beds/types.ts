export interface Bed {
  id: string
  bedNumber: number
  status: "occupied" | "available" | "maintenance"
  patientName?: string
  doctor?: string
  nurse?: string
  ward: string
  bp?: string
  temp?: string
  heartRate?: string
  bloodSugar?: string
  admissionDate?: string
  lastUpdated: string
  notes?: string
}

export type ViewMode = "grid" | "list"
export type StatusFilter = "all" | "occupied" | "available" | "maintenance"
export type WardFilter = "all" | "General" | "ICU" | "Pediatrics" | "Cardiology" | "Emergency"
