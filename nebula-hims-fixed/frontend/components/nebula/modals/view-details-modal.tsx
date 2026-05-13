"use client"

import { useEffect, useState } from "react"
import { X } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { Medicine } from "@/lib/medicine-data"
import api from "@/lib/api"

interface ViewDetailsModalProps {
  isOpen: boolean
  onClose: () => void
  medicine: Medicine | null
  onRestock: (medicine: Medicine) => void
  /** Pass the full list to compute a meaningful stock-level scale */
  allMedicines?: Medicine[]
}

interface PrescriptionRecord {
  Disease?: string
  Date?: string
  DoctorName?: string
  PatientName?: string
  Dose?: string
  MedicineName?: string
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

export function ViewDetailsModal({
  isOpen,
  onClose,
  medicine,
  onRestock,
  allMedicines = [],
}: ViewDetailsModalProps) {
  const [prescriptionData, setPrescriptionData] = useState<PrescriptionRecord[]>([])

  useEffect(() => {
    if (!isOpen || !medicine) return
    api.prescriptions.getAll().then((data) => {
      const all = data as PrescriptionRecord[]
      const filtered = all
        .filter((p) => p.MedicineName?.toLowerCase() === medicine.name.toLowerCase())
        .slice(0, 5)
      setPrescriptionData(filtered)
    }).catch(() => setPrescriptionData([]))
  }, [isOpen, medicine])

  if (!medicine) return null

  // ✅ maxStock = highest (currentStock + sales) across all medicines — no magic number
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
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className="max-w-[600px] border-white/15 bg-[#0f1e4a] p-9 backdrop-blur-[20px]"
        style={{ boxShadow: "0 8px 32px rgba(0, 255, 221, 0.15)" }}
        showCloseButton={false}
      >
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle className="text-xl font-bold text-white">Medicine Profile</DialogTitle>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-[#c8cce0] transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </DialogHeader>

        <div className="my-4 h-px bg-white/[0.08]" />

        <div className="space-y-6">
          {/* Medicine Header */}
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-xl font-bold text-white">{medicine.name}</h3>
              <p className="mt-1 text-sm text-[#00ffdd]">{medicine.formula}</p>
            </div>
            <StockStatusPill stock={medicine.currentStock} />
          </div>

          {/* Two Columns */}
          <div className="grid grid-cols-2 gap-4">
            {/* Medicine Details */}
            <div className="rounded-xl bg-white/[0.03] p-5">
              <h4 className="mb-4 border-l-[3px] border-[#00ffdd] pl-3 text-xs font-medium uppercase tracking-wider text-[#00ffdd]">
                Medicine Details
              </h4>
              <div className="space-y-3">
                {[
                  { label: "Medicine ID",   value: medicine.id },
                  { label: "Medicine Name", value: medicine.name },
                  { label: "Formula",       value: medicine.formula },
                  { label: "Unit Price",    value: `Rs. ${medicine.unitPrice}` },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between border-b border-white/[0.05] pb-2"
                  >
                    <span className="text-xs text-[#c8cce0]">{item.label}</span>
                    <span className="text-xs font-medium text-white">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Pharmacy & Stock */}
            <div className="rounded-xl bg-white/[0.03] p-5">
              <h4 className="mb-4 border-l-[3px] border-[#b388ff] pl-3 text-xs font-medium uppercase tracking-wider text-[#b388ff]">
                Pharmacy & Stock
              </h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-white/[0.05] pb-2">
                  <span className="text-xs text-[#c8cce0]">Current Stock</span>
                  <span className="text-xs font-medium text-white">
                    {medicine.currentStock} units
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-white/[0.05] pb-2">
                  <span className="text-xs text-[#c8cce0]">Total Sales</span>
                  <span className="text-xs font-medium text-white">{medicine.sales}</span>
                </div>
                <div className="flex items-center justify-between border-b border-white/[0.05] pb-2">
                  <span className="text-xs text-[#c8cce0]">Stock Value</span>
                  <span className="text-xs font-medium text-white">
                    Rs. {medicine.stockValue.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between pb-2">
                  <span className="text-xs text-[#c8cce0]">Stock Status</span>
                  <StockStatusPill stock={medicine.currentStock} />
                </div>
              </div>
            </div>
          </div>

          {/* Stock Level Bar */}
          <div>
            <p className="mb-2 text-xs text-[#c8cce0]">
              Stock Level{" "}
              <span className="text-white/30">(relative to inventory maximum)</span>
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

          {/* Prescription Usage */}
          <div>
            <h4 className="mb-3 text-xs font-medium uppercase tracking-wider text-[#c8cce0]">
              Prescription Usage
            </h4>
            {prescriptionData.length === 0 ? (
              <p className="text-xs italic text-[#c8cce0]/60">
                No prescriptions found for this medicine.
              </p>
            ) : (
              <div className="grid grid-cols-3 gap-3">
                {prescriptionData.map((item, index) => (
                  <div key={index} className="rounded-[10px] bg-white/[0.04] p-3">
                    <p className="text-sm font-medium text-white">{item.PatientName || "—"}</p>
                    <p className="mt-1 text-xs text-[#00ffdd]">{item.DoctorName || "—"}</p>
                    <p className="mt-2 text-xs text-[#c8cce0]">
                      {item.Date
                        ? new Date(item.Date).toLocaleDateString("en-PK", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })
                        : "—"}
                    </p>
                    <p className="text-xs text-[#c8cce0]">{item.Disease || "—"}</p>
                    <p className="text-xs text-[#c8cce0]">{item.Dose || "—"}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={onClose}
              className="rounded-[10px] border border-white/20 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/[0.06]"
            >
              Close
            </button>
            <button
              onClick={() => { onRestock(medicine); onClose() }}
              className="rounded-[10px] bg-[#00e676] px-5 py-2.5 text-sm font-bold text-[#0f1e4a] transition-all hover:bg-[#00e676]/90"
            >
              Restock Now
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}