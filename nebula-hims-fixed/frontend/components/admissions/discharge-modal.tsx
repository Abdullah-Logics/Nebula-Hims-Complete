"use client"

import { useState } from "react"
import { X, CheckCircle } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { Admission } from "./data"
import api from "@/lib/api"

interface DischargeModalProps {
  open: boolean
  onClose: () => void
  admission: Admission | null
}

export function DischargeModal({ open, onClose, admission }: DischargeModalProps) {
  const [dischargeDate, setDischargeDate] = useState(
    new Date().toISOString().split("T")[0]
  )
  const [notes, setNotes] = useState("")
  const [submitting, setSubmitting] = useState(false)

  if (!admission) return null

  const handleDischarge = async () => {
    setSubmitting(true)
    try {
      const numId = parseInt(admission.id.replace("ADM-", ""))
      await api.admissions.discharge(numId)
      onClose()
    } catch {
      // silently fail
    } finally {
      setSubmitting(false)
    }
  }

  const inputStyles =
    "w-full rounded-[10px] border border-white/15 bg-white/[0.08] px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#00ffdd]/50 focus:outline-none focus:ring-1 focus:ring-[#00ffdd]/30"

  const labelStyles = "mb-2 block text-sm text-[#c8cce0]"

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        showCloseButton={false}
        className="max-w-[460px] border border-white/15 bg-[#0f1e4a] p-9 backdrop-blur-[20px]"
        style={{
          boxShadow: "0 0 40px rgba(155, 109, 255, 0.2)",
        }}
      >
        <DialogHeader className="flex-row items-center justify-between border-b border-white/[0.08] pb-4">
          <DialogTitle className="text-xl font-bold text-white">
            Discharge Patient
          </DialogTitle>
          <button
            onClick={onClose}
            className="text-gray-400 transition-colors hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </DialogHeader>

        <div className="mt-6 space-y-5">
          {/* Patient Info Card */}
          <div className="rounded-xl border border-white/10 bg-white/[0.06] p-5">
            <div className="flex items-center gap-4">
              <div
                className="flex h-12 w-12 items-center justify-center rounded-full text-lg font-bold text-white"
                style={{
                  background: "linear-gradient(135deg, #9b6dff, #00ffdd)",
                }}
              >
                {admission.patientInitials}
              </div>
              <div>
                <div className="text-lg font-bold text-white">
                  {admission.patientName}
                </div>
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-[#c8cce0]">Bed No:</span>
                <span className="text-white">{admission.bedNo}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#c8cce0]">Admission Date:</span>
                <span className="text-white">{admission.admissionDate}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#c8cce0]">Doctor:</span>
                <span className="text-white">{admission.assignedDoctor}</span>
              </div>
            </div>
          </div>

          {/* Success Notice */}
          <div className="flex items-start gap-3 rounded-xl border border-[#00e676]/20 bg-[#00e676]/[0.08] p-4">
            <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#00e676]" />
            <p className="text-sm text-[#c8cce0]">
              Discharging this patient will automatically free{" "}
              <span className="font-medium text-white">{admission.bedNo}</span>{" "}
              and update patient status to Discharged.
            </p>
          </div>

          {/* Discharge Date */}
          <div>
            <label className={labelStyles}>Discharge Date</label>
            <input
              type="date"
              value={dischargeDate}
              onChange={(e) => setDischargeDate(e.target.value)}
              className={inputStyles}
            />
          </div>

          {/* Notes */}
          <div>
            <label className={labelStyles}>Discharge Notes</label>
            <textarea
              rows={2}
              placeholder="Summary of treatment and discharge instructions..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={`${inputStyles} resize-none`}
            />
          </div>

          {/* Buttons */}
          <div className="space-y-3 pt-2">
            <button
              onClick={handleDischarge}
              disabled={submitting}
              className="w-full rounded-[10px] py-3 text-sm font-bold text-[#0f1e4a] transition-all hover:opacity-90 disabled:opacity-60"
              style={{
                background: "#00e676",
                boxShadow: "0 0 20px rgba(0, 230, 118, 0.3)",
              }}
            >
              {submitting ? "Discharging…" : "Confirm Discharge"}
            </button>
            <button
              onClick={onClose}
              className="w-full rounded-[10px] border border-white/30 py-3 text-sm font-medium text-white transition-colors hover:bg-white/10"
            >
              Cancel
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
