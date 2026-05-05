export interface Medicine {
  id: string
  name: string
  formula: string
  category: string
  unitPrice: number
  currentStock: number
  sales: number
  stockValue: number
  supplier: string
  expiryDate: string
}

export const initialMedicines: Medicine[] = [
  { id: "MED001", name: "Amlodipine", formula: "C20H25ClN2O5", category: "Cardiovascular", unitPrice: 45, currentStock: 234, sales: 1200, stockValue: 10530, supplier: "PharmaCo", expiryDate: "2027-06-01" },
  { id: "MED002", name: "Metformin", formula: "C4H11N5", category: "Diabetes", unitPrice: 30, currentStock: 156, sales: 980, stockValue: 4680, supplier: "MediSupply", expiryDate: "2026-12-15" },
  { id: "MED003", name: "Paracetamol", formula: "C8H9NO2", category: "Analgesic", unitPrice: 15, currentStock: 45, sales: 3400, stockValue: 675, supplier: "GenericPharma", expiryDate: "2026-08-20" },
  { id: "MED004", name: "Omeprazole", formula: "C17H19N3O3S", category: "Gastric", unitPrice: 55, currentStock: 0, sales: 760, stockValue: 0, supplier: "PharmaCo", expiryDate: "2027-03-10" },
  { id: "MED005", name: "Atorvastatin", formula: "C33H35FN2O5", category: "Cardiovascular", unitPrice: 80, currentStock: 198, sales: 640, stockValue: 15840, supplier: "HeartMeds", expiryDate: "2027-09-01" },
  { id: "MED006", name: "Lisinopril", formula: "C21H31N3O5", category: "Cardiovascular", unitPrice: 60, currentStock: 32, sales: 540, stockValue: 1920, supplier: "PharmaCo", expiryDate: "2026-11-30" },
  { id: "MED007", name: "Cetirizine", formula: "C21H25ClN2O3", category: "Antihistamine", unitPrice: 25, currentStock: 310, sales: 2100, stockValue: 7750, supplier: "AllergyMeds", expiryDate: "2027-05-15" },
  { id: "MED008", name: "Amoxicillin", formula: "C16H19N3O5S", category: "Antibiotic", unitPrice: 40, currentStock: 88, sales: 1560, stockValue: 3520, supplier: "AntibioticCo", expiryDate: "2026-10-01" },
  { id: "MED009", name: "Ibuprofen", formula: "C13H18O2", category: "Analgesic", unitPrice: 20, currentStock: 0, sales: 2800, stockValue: 0, supplier: "GenericPharma", expiryDate: "2027-01-20" },
  { id: "MED010", name: "Metoprolol", formula: "C15H25NO3", category: "Cardiovascular", unitPrice: 70, currentStock: 145, sales: 430, stockValue: 10150, supplier: "HeartMeds", expiryDate: "2027-07-15" },
]

export function calculateRevenue(medicine: Medicine): number {
  return medicine.unitPrice * medicine.sales
}

export function getTopRevenuesMedicines(medicines: Medicine[], count = 5): { name: string; revenue: number }[] {
  return [...medicines]
    .sort((a, b) => (b.unitPrice * b.sales) - (a.unitPrice * a.sales))
    .slice(0, count)
    .map((m) => ({ name: m.name, revenue: m.unitPrice * m.sales }))
}
