"use client"

import { useEffect, useState } from "react"
import { X } from "lucide-react"
import type { Medicine } from "@/lib/medicine-data"
import api from "@/lib/api"

interface MedicineDrawerProps {
  medicine: Medicine | null
  isOpen: boolean
  onClose: () => void
  onRestock: (medicine: Medicine) => void
  onEdit: (medicine: Medicine) => void
  /** Pass the full medicine list so the drawer can compute a real maxStock */
  allMedicines?: Medicine[]
}

interface PrescriptionRecord {
  Disease?: string
  Date?: string
  DoctorName?: string
  ConsultationDate?: string
}

function StockStatusPill({ stock }: { stock: number }) {
  if (stock === 0) {
    return (
      <span className="inline-flex items-center rounded-full border border-[#ff6b8a]/30 bg-[#ff6b8a]/15 px-2.5 py-1 text-xs font-medium text-[#ff6b8a]">
        Out of Stock
      </span>
    )
  }
  if (stock < 50) {
    return (
      <span className="inline-flex items-center rounded-full border border-[#ffab40]/30 bg-[#ffab40]/15 px-2.5 py-1 text-xs font-medium text-[#ffab40]">
        Low Stock
      </span>
    )
  }
  return (
    <span className="inline-flex items-center rounded-full border border-[#00e676]/30 bg-[#00e676]/15 px-2.5 py-1 text-xs font-medium text-[#00e676]">
      In Stock
    </span>
  )
}

export function MedicineDrawer({
  medicine,
  isOpen,
  onClose,
  onRestock,
  onEdit,
  allMedicines = [],
}: MedicineDrawerProps) {
  const [prescriptionHistory, setPrescriptionHistory] = useState<PrescriptionRecord[]>([])

  useEffect(() => {
    if (!isOpen || !medicine) return
    api.prescriptions.getAll().then((data) => {
      const all = data as (PrescriptionRecord & { MedicineName?: string })[]
      const filtered = all
        .filter((p) => p.MedicineName?.toLowerCase() === medicine.name.toLowerCase())
        .slice(0, 3)
      setPrescriptionHistory(filtered)
    }).catch(() => setPrescriptionHistory([]))
  }, [isOpen, medicine])

  if (!medicine) return null

  // ✅ maxStock derived from actual data — highest stock across all medicines.
  //    Falls back to medicine.currentStock if list is empty (never a magic number).
  const maxStock =
    allMedicines.length > 0
      ? Math.max(...allMedicines.map((m) => m.currentStock + m.sales), medicine.currentStock)
      : Math.max(medicine.currentStock + medicine.sales, medicine.currentStock, 1)

  const stockPercentage = Math.min((medicine.currentStock / maxStock) * 100, 100)
  const stockColor =
    medicine.currentStock === 0
      ? "#ff6b8a"
      : medicine.currentStock < 50
        ? "#ffab40"
        : "#00e676"

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        className={`fixed right-0 top-0 z-50 h-full w-[340px] transform border-l border-[rgba(155,109,255,0.25)] bg-[#0d1a3a] transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
        style={{ boxShadow: "-8px 0 32px rgba(155, 109, 255, 0.15)" }}
      >
        <div className="flex h-full flex-col overflow-y-auto">
          {/* Header */}
          <div className="flex items-start justify-between border-b border-white/10 p-6">
            <div>
              <h2 className="text-xl font-bold text-white">{medicine.name}</h2>
              <p className="mt-1 text-sm text-[#00ffdd]">{medicine.formula}</p>
            </div>
            <div className="flex items-center gap-3">
              <StockStatusPill stock={medicine.currentStock} />
              <button
                onClick={onClose}
                className="rounded-lg p-1 text-[#c8cce0] transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="flex-1 space-y-6 p-6">
            {/* Medicine Details */}
            <div>
              <h3 className="mb-3 border-l-[3px] border-[#00ffdd] pl-3 text-xs font-medium uppercase tracking-wider text-[#00ffdd]">
                Medicine Details
              </h3>
              <div className="space-y-3">
                {[
                  { label: "Medicine ID",     value: medicine.id },
                  { label: "Medicine Name",   value: medicine.name },
                  { label: "Formula / Type",  value: medicine.formula },
                  { label: "Unit Price",      value: `Rs. ${medicine.unitPrice}` },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between border-b border-white/[0.05] pb-2"
                  >
                    <span className="text-sm text-[#c8cce0]">{item.label}</span>
                    <span className="text-sm font-medium text-white">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Stock & Sales */}
            <div>
              <h3 className="mb-3 border-l-[3px] border-[#b388ff] pl-3 text-xs font-medium uppercase tracking-wider text-[#b388ff]">
                Stock & Sales
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-white/[0.05] pb-2">
                  <span className="text-sm text-[#c8cce0]">Current Stock</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-white">
                      {medicine.currentStock} units
                    </span>
                    <StockStatusPill stock={medicine.currentStock} />
                  </div>
                </div>
                <div className="flex items-center justify-between border-b border-white/[0.05] pb-2">
                  <span className="text-sm text-[#c8cce0]">Total Units Sold</span>
                  <span className="text-sm font-medium text-white">{medicine.sales}</span>
                </div>
                <div className="flex items-center justify-between border-b border-white/[0.05] pb-2">
                  <span className="text-sm text-[#c8cce0]">Stock Value</span>
                  <span className="text-sm font-medium text-white">
                    Rs. {medicine.stockValue.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Stock Level Bar — scale is relative to real max across all medicines */}
            <div>
              <p className="mb-2 text-xs text-[#c8cce0]">
                Stock Level{" "}
                <span className="text-white/30">(relative to highest in inventory)</span>
              </p>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${stockPercentage}%`, backgroundColor: stockColor }}
                />
              </div>
              <p className="mt-1 text-xs text-[#c8cce0]">
                {medicine.currentStock} / {maxStock} units
              </p>
            </div>

            {/* Quick Actions */}
            <div className="space-y-3">
              <button
                onClick={() => onRestock(medicine)}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#00e676] py-2.5 text-sm font-medium text-[#00e676] transition-colors hover:bg-[#00e676]/10"
              >
                Restock This Medicine
              </button>
              <button
                onClick={() => onEdit(medicine)}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#ffab40] py-2.5 text-sm font-medium text-[#ffab40] transition-colors hover:bg-[#ffab40]/10"
              >
                Edit Medicine Info
              </button>
            </div>

            {/* Prescription History */}
            <div>
              <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-[#c8cce0]">
                Recently Prescribed In
              </h3>
              {prescriptionHistory.length === 0 ? (
                <p className="text-xs italic text-[#c8cce0]/60">No recent prescriptions found.</p>
              ) : (
                <div className="space-y-2">
                  {prescriptionHistory.map((item, index) => (
                    <div key={index} className="rounded-lg bg-white/[0.04] p-3">
                      <p className="text-sm font-medium text-white">{item.Disease || "—"}</p>
                      <p className="mt-1 text-xs text-[#c8cce0]">
                        {item.Date || item.ConsultationDate
                          ? new Date(item.Date || item.ConsultationDate!).toLocaleDateString(
                              "en-PK",
                              { day: "numeric", month: "short", year: "numeric" }
                            )
                          : "—"}
                        {item.DoctorName ? ` • ${item.DoctorName}` : ""}
                      </p>
                    </div>
                  ))}
                </div>
              )}
              <button className="mt-3 text-xs text-[#00ffdd] transition-colors hover:underline">
                View all prescriptions →
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}