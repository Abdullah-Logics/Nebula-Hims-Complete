"use client"

import { useState } from "react"
import { X, Info, Pill } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface AddMedicineModalProps {
  isOpen: boolean
  onClose: () => void
  onAdd: (medicine: {
    name: string
    formula: string
    unitPrice: number
    initialStock: number
  }) => void
}

export function AddMedicineModal({ isOpen, onClose, onAdd }: AddMedicineModalProps) {
  const [name, setName] = useState("")
  const [formula, setFormula] = useState("")
  const [unitPrice, setUnitPrice] = useState("")
  const [initialStock, setInitialStock] = useState("")

  const handleSubmit = () => {
    if (!name || !formula || !unitPrice) return
    onAdd({
      name,
      formula,
      unitPrice: parseFloat(unitPrice),
      initialStock: parseInt(initialStock) || 0,
    })
    setName("")
    setFormula("")
    setUnitPrice("")
    setInitialStock("")
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className="max-w-[560px] border-white/15 bg-[#0f1e4a] p-9 backdrop-blur-[20px]"
        style={{
          boxShadow: "0 8px 32px rgba(155, 109, 255, 0.20)",
        }}
        showCloseButton={false}
      >
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle className="flex items-center gap-2 text-xl font-bold text-white">
            <Pill className="h-5 w-5 text-[#00ffdd]" />
            Add New Medicine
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
          {/* Row 1 */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-2 block text-sm text-[#c8cce0]">
                Medicine Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Amlodipine"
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
                placeholder="e.g. Calcium Channel Blocker"
                className="h-11 w-full rounded-[10px] border border-white/15 bg-white/[0.08] px-4 text-sm text-white placeholder:text-[#c8cce0]/60 focus:border-[#00ffdd]/50 focus:outline-none focus:ring-2 focus:ring-[#00ffdd]/20"
              />
            </div>
          </div>

          {/* Row 2 */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-2 block text-sm text-[#c8cce0]">
                Unit Price (Rs.)
              </label>
              <input
                type="number"
                value={unitPrice}
                onChange={(e) => setUnitPrice(e.target.value)}
                placeholder="0.00"
                className="h-11 w-full rounded-[10px] border border-white/15 bg-white/[0.08] px-4 text-sm text-white placeholder:text-[#c8cce0]/60 focus:border-[#00ffdd]/50 focus:outline-none focus:ring-2 focus:ring-[#00ffdd]/20"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm text-[#c8cce0]">
                Initial Stock Quantity
              </label>
              <input
                type="number"
                value={initialStock}
                onChange={(e) => setInitialStock(e.target.value)}
                placeholder="Enter units to add to pharmacy"
                className="h-11 w-full rounded-[10px] border border-white/15 bg-white/[0.08] px-4 text-sm text-white placeholder:text-[#c8cce0]/60 focus:border-[#00ffdd]/50 focus:outline-none focus:ring-2 focus:ring-[#00ffdd]/20"
              />
            </div>
          </div>

          {/* Info Notice */}
          <div className="flex items-start gap-3 rounded-[10px] bg-white/[0.04] p-3">
            <Info className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#00ffdd]" />
            <p className="text-sm text-[#c8cce0]">
              Adding a medicine automatically creates a pharmacy inventory record. You can restock anytime from the table.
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
              Add Medicine
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
