"use client"

import { X, Activity, Thermometer, Heart, Droplets } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { Admission } from "./data"

interface DetailsModalProps {
  open: boolean
  onClose: () => void
  admission: Admission | null
}

export function DetailsModal({ open, onClose, admission }: DetailsModalProps) {
  if (!admission) return null

  const infoRow = (label: string, value: string | undefined) => (
    <div className="border-b border-white/5 py-3">
      <div className="text-xs text-[#c8cce0]">{label}</div>
      <div className="mt-1 text-sm font-medium text-white">
        {value || "N/A"}
      </div>
    </div>
  )

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        showCloseButton={false}
        className="max-w-[540px] border border-white/15 bg-[#0f1e4a] p-9 backdrop-blur-[20px]"
        style={{
          boxShadow: "0 0 40px rgba(0, 255, 221, 0.15)",
        }}
      >
        <DialogHeader className="flex-row items-center justify-between border-b border-white/[0.08] pb-4">
          <DialogTitle className="text-xl font-bold text-white">
            Admission Details
          </DialogTitle>
          <button
            onClick={onClose}
            className="text-gray-400 transition-colors hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </DialogHeader>

        <div className="mt-6 space-y-6">
          {/* Patient Profile */}
          <div className="flex items-center gap-4">
            <div
              className="flex h-14 w-14 items-center justify-center rounded-full text-xl font-bold text-white"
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
              <span
                className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-medium ${
                  admission.status === "Admitted"
                    ? "border border-[#00e676]/30 bg-[#00e676]/15 text-[#00e676]"
                    : "border border-[#b388ff]/30 bg-[#b388ff]/15 text-[#b388ff]"
                }`}
              >
                {admission.status}
              </span>
            </div>
          </div>

          {/* Info Grid */}
          <div className="grid grid-cols-2 gap-x-6">
            <div>
              {infoRow("Admission ID", admission.id)}
              {infoRow("Patient Name", admission.patientName)}
              {infoRow("Admission Date", admission.admissionDate)}
              {infoRow("Discharge Date", admission.dischargeDate)}
            </div>
            <div>
              {infoRow("Assigned Bed", admission.bedNo)}
              {infoRow("Assigned Doctor", admission.assignedDoctor)}
              {infoRow("Assigned Nurse", admission.assignedNurse)}
              {infoRow("Department", admission.department)}
            </div>
          </div>

          {/* Vitals Section */}
          {admission.vitals && (
            <div>
              <div className="mb-3 text-xs font-medium uppercase tracking-wide text-[#00ffdd]">
                Vitals at Admission
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-3 rounded-[10px] bg-white/[0.06] p-3">
                  <Activity className="h-5 w-5 text-[#00ffdd]" />
                  <div>
                    <div className="text-xs text-[#c8cce0]">Blood Pressure</div>
                    <div className="text-sm font-medium text-white">
                      {admission.vitals.bp}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-[10px] bg-white/[0.06] p-3">
                  <Thermometer className="h-5 w-5 text-[#ffab40]" />
                  <div>
                    <div className="text-xs text-[#c8cce0]">Temperature</div>
                    <div className="text-sm font-medium text-white">
                      {admission.vitals.temperature}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-[10px] bg-white/[0.06] p-3">
                  <Heart className="h-5 w-5 text-[#f06292]" />
                  <div>
                    <div className="text-xs text-[#c8cce0]">Heart Rate</div>
                    <div className="text-sm font-medium text-white">
                      {admission.vitals.heartRate}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-[10px] bg-white/[0.06] p-3">
                  <Droplets className="h-5 w-5 text-[#b388ff]" />
                  <div>
                    <div className="text-xs text-[#c8cce0]">Blood Sugar</div>
                    <div className="text-sm font-medium text-white">
                      {admission.vitals.bloodSugar}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Close Button */}
          <div className="flex justify-center pt-2">
            <button
              onClick={onClose}
              className="rounded-[10px] border border-white/30 px-8 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/10"
            >
              Close
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
