"use client"

import { useState, useEffect } from "react"
import { X, XCircle, AlertTriangle, Package } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { Medicine } from "@/lib/medicine-data"

interface RestockModalProps {
  isOpen: boolean
  onClose: () => void
  medicine: Medicine | null
  onRestock: (id: string, quantity: number) => void
}

export function RestockModal({
  isOpen,
  onClose,
  medicine,
  onRestock,
}: RestockModalProps) {
  const [quantity, setQuantity] = useState("")

  useEffect(() => {
    if (isOpen) {
      setQuantity("")
    }
  }, [isOpen])

  const handleSubmit = () => {
    if (!medicine || !quantity) return
    onRestock(medicine.id, parseInt(quantity))
    onClose()
  }

  if (!medicine) return null

  const isOutOfStock = medicine.currentStock === 0
  const isLowStock = medicine.currentStock > 0 && medicine.currentStock < 50
  const newTotal = medicine.currentStock + (parseInt(quantity) || 0)

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className="max-w-[480px] border-white/15 bg-[#0f1e4a] p-9 backdrop-blur-[20px]"
        style={{
          boxShadow: "0 8px 32px rgba(0, 230, 118, 0.15)",
        }}
        showCloseButton={false}
      >
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle className="flex items-center gap-2 text-xl font-bold text-white">
            <Package className="h-5 w-5 text-[#00e676]" />
            Restock Medicine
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
          {/* Medicine Info Card */}
          <div className="rounded-xl bg-white/[0.06] p-4">
            <p className="font-bold text-white">{medicine.name}</p>
            <p className="mt-1 text-sm text-[#00ffdd]">{medicine.formula}</p>
            <div className="mt-4 flex gap-6">
              <div>
                <p className="text-xs text-[#c8cce0]">Current Stock</p>
                <p
                  className="mt-1 text-lg font-bold"
                  style={{
                    color: isOutOfStock ? "#ff6b8a" : isLowStock ? "#ffab40" : "#00e676",
                  }}
                >
                  {medicine.currentStock} units
                </p>
              </div>
              <div>
                <p className="text-xs text-[#c8cce0]">Unit Price</p>
                <p className="mt-1 text-lg font-bold text-white">
                  Rs. {medicine.unitPrice}
                </p>
              </div>
            </div>
          </div>

          {/* Stock Warning */}
          {isOutOfStock && (
            <div className="flex items-start gap-3 rounded-[10px] border border-[#ff6b8a]/25 bg-[#ff6b8a]/10 p-3">
              <XCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#ff6b8a]" />
              <p className="text-sm text-[#ff6b8a]">
                This medicine is completely out of stock. Immediate restock required.
              </p>
            </div>
          )}

          {isLowStock && (
            <div className="flex items-start gap-3 rounded-[10px] border border-[#ffab40]/25 bg-[#ffab40]/10 p-3">
              <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#ffab40]" />
              <p className="text-sm text-[#ffab40]">
                Stock is running low. Consider restocking before it runs out.
              </p>
            </div>
          )}

          {/* Quantity Input */}
          <div>
            <label className="mb-2 block text-sm text-[#c8cce0]">
              Quantity to Add
            </label>
            <input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="Enter units to add..."
              className="h-12 w-full rounded-[10px] border border-[#00e676]/30 bg-white/[0.08] px-4 text-base text-white placeholder:text-[#c8cce0]/60 focus:border-[#00e676]/50 focus:outline-none focus:ring-2 focus:ring-[#00e676]/20"
            />
            {quantity && (
              <p className="mt-2 text-sm text-[#00e676]">
                After restock: {medicine.currentStock} + {quantity} = {newTotal} units
              </p>
            )}
            {!quantity && (
              <p className="mt-2 text-sm text-[#c8cce0]">
                Current stock: {medicine.currentStock} units
              </p>
            )}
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
              disabled={!quantity || parseInt(quantity) <= 0}
              className="rounded-[10px] bg-[#00e676] px-5 py-2.5 text-sm font-bold text-[#0f1e4a] transition-all hover:bg-[#00e676]/90 disabled:opacity-50"
            >
              Confirm Restock
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
