"use client"

import { useState, useEffect } from "react"
import { X, Info, Pencil } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { Medicine } from "@/lib/medicine-data"

interface EditMedicineModalProps {
  isOpen: boolean
  onClose: () => void
  medicine: Medicine | null
  onSave: (id: string, updates: { name: string; formula: string; unitPrice: number }) => void
}

export function EditMedicineModal({
  isOpen,
  onClose,
  medicine,
  onSave,
}: EditMedicineModalProps) {
  const [name, setName] = useState("")
  const [formula, setFormula] = useState("")
  const [unitPrice, setUnitPrice] = useState("")

  useEffect(() => {
    if (medicine) {
      setName(medicine.name)
      setFormula(medicine.formula)
      setUnitPrice(medicine.unitPrice.toString())
    }
  }, [medicine])

  const handleSubmit = () => {
    if (!medicine || !name || !formula || !unitPrice) return
    onSave(medicine.id, {
      name,
      formula,
      unitPrice: parseFloat(unitPrice),
    })
    onClose()
  }

  if (!medicine) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className="max-w-[500px] border-white/15 bg-[#0f1e4a] p-9 backdrop-blur-[20px]"
        style={{
          boxShadow: "0 8px 32px rgba(155, 109, 255, 0.20)",
        }}
        showCloseButton={false}
      >
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle className="flex items-center gap-2 text-xl font-bold text-white">
            <Pencil className="h-5 w-5 text-[#ffab40]" />
            Edit Medicine
          </DialogTitle>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-[#c8cce0] transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </DialogHeader>

        <div className="my-4 h-px bg-white/[0.08]" />

        <div className="space-y-5">
          {/* Current Medicine Info */}
          <div className="rounded-[10px] bg-white/[0.06] px-4 py-3">
            <span className="text-sm text-[#c8cce0]">
              {medicine.id} · {medicine.name}
            </span>
          </div>

          {/* Form Fields */}
          <div>
            <label className="mb-2 block text-sm text-[#c8cce0]">
              Medicine Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-11 w-full rounded-[10px] border border-white/15 bg-white/[0.08] px-4 text-sm text-white placeholder:text-[#c8cce0]/60 focus:border-[#00ffdd]/50 focus:outline-none focus:ring-2 focus:ring-[#00ffdd]/20"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-[#c8cce0]">
              Formula / Type
            </label>
            <input
              type="text"
              value={formula}
              onChange={(e) => setFormula(e.target.value)}
              className="h-11 w-full rounded-[10px] border border-white/15 bg-white/[0.08] px-4 text-sm text-white placeholder:text-[#c8cce0]/60 focus:border-[#00ffdd]/50 focus:outline-none focus:ring-2 focus:ring-[#00ffdd]/20"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-[#c8cce0]">
              Unit Price (Rs.)
            </label>
            <input
              type="number"
              value={unitPrice}
              onChange={(e) => setUnitPrice(e.target.value)}
              className="h-11 w-full rounded-[10px] border border-white/15 bg-white/[0.08] px-4 text-sm text-white placeholder:text-[#c8cce0]/60 focus:border-[#00ffdd]/50 focus:outline-none focus:ring-2 focus:ring-[#00ffdd]/20"
            />
          </div>

          {/* Info Notice */}
          <div className="flex items-start gap-3 rounded-[10px] bg-white/[0.04] p-3">
            <Info className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#00ffdd]" />
            <p className="text-sm text-[#c8cce0]">
              Stock quantity is managed separately via Restock. Editing here only updates medicine details.
            </p>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={onClose}
              className="rounded-[10px] border border-white/20 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/[0.06]"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="rounded-[10px] px-5 py-2.5 text-sm font-bold text-white transition-all hover:opacity-90"
              style={{
                background: "linear-gradient(135deg, #9b6dff, #00ffdd)",
                boxShadow: "0 4px 16px rgba(155, 109, 255, 0.3)",
              }}
            >
              Save Changes
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
