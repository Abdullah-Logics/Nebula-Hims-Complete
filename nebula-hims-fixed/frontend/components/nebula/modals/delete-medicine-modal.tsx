"use client"

import { X, AlertTriangle } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { Medicine } from "@/lib/medicine-data"

interface DeleteMedicineModalProps {
  isOpen: boolean
  onClose: () => void
  medicine: Medicine | null
  onDelete: (id: string) => void
}

export function DeleteMedicineModal({
  isOpen,
  onClose,
  medicine,
  onDelete,
}: DeleteMedicineModalProps) {
  const handleDelete = () => {
    if (!medicine) return
    onDelete(medicine.id)
    onClose()
  }

  if (!medicine) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className="max-w-[440px] border-white/15 bg-[#0f1e4a] p-9 backdrop-blur-[20px]"
        style={{
          boxShadow: "0 8px 32px rgba(255, 107, 138, 0.20)",
        }}
        showCloseButton={false}
      >
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle className="text-xl font-bold text-[#ff6b8a]">
            Delete Medicine
          </DialogTitle>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-[#c8cce0] transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </DialogHeader>

        <div className="space-y-5 pt-4">
          {/* Warning Icon */}
          <div className="flex justify-center">
            <div className="rounded-full bg-[#ff6b8a]/10 p-4">
              <AlertTriangle className="h-12 w-12 text-[#ff6b8a]" />
            </div>
          </div>

          {/* Warning Text */}
          <p className="text-center font-bold text-white">
            This action cannot be undone.
          </p>

          {/* Medicine Info */}
          <div className="flex justify-center">
            <div className="rounded-lg bg-white/[0.06] px-4 py-2">
              <span className="text-sm text-[#c8cce0]">
                {medicine.id} · {medicine.name} · Rs. {medicine.unitPrice}/unit
              </span>
            </div>
          </div>

          {/* Warning Notice */}
          <div className="flex items-start gap-3 rounded-[10px] border border-[#ff6b8a]/20 bg-[#ff6b8a]/[0.08] p-3">
            <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#ff6b8a]" />
            <p className="text-sm text-[#ff6b8a]">
              Deleting this medicine will also remove its pharmacy inventory record. Any prescriptions referencing this medicine may be affected.
            </p>
          </div>

          {/* Buttons */}
          <div className="space-y-3 pt-2">
            <button
              onClick={onClose}
              className="w-full rounded-[10px] border border-white/20 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/[0.06]"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              className="w-full rounded-[10px] bg-[#ff6b8a] px-5 py-2.5 text-sm font-bold text-[#0f1e4a] transition-all hover:bg-[#ff6b8a]/90"
            >
              Yes, Delete Medicine
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
