export interface Medicine {
  id: string
  name: string
  formula: string
  category?: string
  unitPrice: number
  currentStock: number
  sales: number
  stockValue: number
  supplier?: string
  expiryDate?: string
}