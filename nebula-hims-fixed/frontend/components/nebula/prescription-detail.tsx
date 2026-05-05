"use client"

import Link from "next/link"
import { Stethoscope, Pill, Plus, Link2 } from "lucide-react"

export interface Prescription {
  id: string
  patientName: string
  doctorName: string
  issueDate: string
  diagnosis: string
  medicineName: string
  formula: string
  dosage: string
  pricePerUnit: string
  currentStock: number
  doctorNotes: string
}

interface PrescriptionDetailProps {
  prescription: Prescription | null
  hasLinkedPrescription: boolean
  selectedConsultation: {
    patientName: string
    doctorName: string
    date: string
  } | null
  onAddPrescription: () => void
  onLinkPrescription: () => void
}

export function PrescriptionDetail({
  prescription,
  hasLinkedPrescription,
  selectedConsultation,
  onAddPrescription,
  onLinkPrescription,
}: PrescriptionDetailProps) {
  // Empty state - no consultation selected
  if (!selectedConsultation) {
    return (
      <div
        className="rounded-2xl p-12 flex flex-col items-center justify-center min-h-[300px]"
        style={{
          backgroundColor: "rgba(255, 255, 255, 0.05)",
          border: "1px solid rgba(255, 255, 255, 0.10)",
        }}
      >
        <Stethoscope className="w-16 h-16 text-[#9b6dff]/30 mb-4" />
        <h3 className="text-white font-bold text-lg mb-2">Select a consultation above</h3>
        <p className="text-[#c8cce0] text-sm">
          Click any row to view its linked prescription details
        </p>
      </div>
    )
  }

  // No prescription linked state
  if (!hasLinkedPrescription || !prescription) {
    return (
      <div
        className="rounded-2xl p-12 flex flex-col items-center justify-center min-h-[300px]"
        style={{
          backgroundColor: "rgba(255, 255, 255, 0.05)",
          border: "1px solid rgba(155, 109, 255, 0.20)",
        }}
      >
        <Pill className="w-16 h-16 text-white/20 mb-4" />
        <h3 className="text-white font-bold text-lg mb-2">No prescription linked</h3>
        <p className="text-[#c8cce0] text-sm mb-6">
          This consultation has no prescription yet.
        </p>
        <button
          onClick={onLinkPrescription}
          className="px-6 py-2.5 rounded-xl text-white font-bold flex items-center gap-2 transition-all hover:scale-105"
          style={{
            background: "linear-gradient(135deg, #9b6dff, #00ffdd)",
            boxShadow: "0 4px 20px rgba(155, 109, 255, 0.3)",
          }}
        >
          <Link2 className="w-4 h-4" />
          Link Prescription
        </button>
      </div>
    )
  }

  // Prescription detail view
  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{
        backgroundColor: "rgba(255, 255, 255, 0.05)",
        border: "1px solid rgba(155, 109, 255, 0.20)",
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <h3 className="text-white font-bold text-base">Linked Prescription</h3>
          <span
            className="px-2.5 py-1 rounded-full text-xs font-medium"
            style={{
              backgroundColor: "rgba(155, 109, 255, 0.15)",
              color: "#b388ff",
            }}
          >
            Prescription #{prescription.id}
          </span>
        </div>
        <button
          onClick={onAddPrescription}
          className="px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors hover:bg-white/5"
          style={{
            border: "1px solid rgba(155, 109, 255, 0.5)",
            color: "#b388ff",
          }}
        >
          <Plus className="w-4 h-4" />
          Add New Prescription
        </button>
      </div>

      {/* Content */}
      <div className="p-4 grid grid-cols-2 gap-4">
        {/* Left Column - Prescription Information */}
        <div
          className="rounded-xl p-5"
          style={{ backgroundColor: "rgba(255, 255, 255, 0.03)" }}
        >
          <div className="flex items-center gap-2 mb-4">
            <div className="w-[3px] h-5 rounded-full bg-[#00ffdd]" />
            <h4 className="text-[#00ffdd] text-xs font-semibold uppercase tracking-wider">
              Prescription Information
            </h4>
          </div>
          <div className="space-y-3">
            {[
              { label: "Prescription ID", value: `#${prescription.id}` },
              { label: "Patient", value: prescription.patientName },
              { label: "Issued By", value: prescription.doctorName },
              { label: "Issue Date", value: prescription.issueDate },
              { label: "Diagnosis", value: prescription.diagnosis },
            ].map((item) => (
              <div
                key={item.label}
                className="flex justify-between py-2 border-b border-white/5"
              >
                <span className="text-[#c8cce0] text-sm">{item.label}</span>
                <span className="text-white text-sm font-medium">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column - Medicine Details */}
        <div
          className="rounded-xl p-5"
          style={{ backgroundColor: "rgba(255, 255, 255, 0.03)" }}
        >
          <div className="flex items-center gap-2 mb-4">
            <div className="w-[3px] h-5 rounded-full bg-[#b388ff]" />
            <h4 className="text-[#b388ff] text-xs font-semibold uppercase tracking-wider">
              Medicine Details
            </h4>
          </div>
          <div className="space-y-3">
            {[
              { label: "Medicine Name", value: prescription.medicineName },
              { label: "Formula", value: prescription.formula },
              { label: "Dosage", value: prescription.dosage },
              { label: "Price per unit", value: prescription.pricePerUnit },
            ].map((item) => (
              <div
                key={item.label}
                className="flex justify-between py-2 border-b border-white/5"
              >
                <span className="text-[#c8cce0] text-sm">{item.label}</span>
                <span className="text-white text-sm font-medium">{item.value}</span>
              </div>
            ))}
            <div className="flex justify-between py-2 border-b border-white/5">
              <span className="text-[#c8cce0] text-sm">Current Stock</span>
              <div className="flex items-center gap-2">
                <span className="text-white text-sm font-medium">
                  {prescription.currentStock} units
                </span>
                <span
                  className="px-2 py-0.5 rounded-full text-xs font-medium"
                  style={{
                    backgroundColor:
                      prescription.currentStock > 50
                        ? "rgba(0, 230, 118, 0.15)"
                        : prescription.currentStock > 0
                          ? "rgba(255, 171, 64, 0.15)"
                          : "rgba(255, 107, 138, 0.15)",
                    color:
                      prescription.currentStock > 50
                        ? "#00e676"
                        : prescription.currentStock > 0
                          ? "#ffab40"
                          : "#ff6b8a",
                  }}
                >
                  {prescription.currentStock > 50
                    ? "In Stock"
                    : prescription.currentStock > 0
                      ? "Low Stock"
                      : "Out of Stock"}
                </span>
              </div>
            </div>
          </div>

          {/* Doctor's Notes */}
          <div className="mt-4">
            <p className="text-[#c8cce0] text-xs uppercase tracking-wider mb-2">
              {"Doctor's Notes"}
            </p>
            <div
              className="rounded-lg p-3"
              style={{ backgroundColor: "rgba(255, 255, 255, 0.04)" }}
            >
              <p className="text-white text-sm italic">{prescription.doctorNotes}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
