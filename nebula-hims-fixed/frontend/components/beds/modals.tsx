"use client"

import { useState, useEffect } from "react"
import {
  X,
  Info,
  AlertTriangle,
  BedDouble,
  Heart,
  Thermometer,
  Activity,
  Droplets,
} from "lucide-react"
import type { Bed } from "./types"
import api from "@/lib/api"

// Add New Bed Modal
interface AddBedModalProps {
  isOpen: boolean
  onClose: () => void
  onAdd: (data: { doctor?: string; nurse?: string; ward: string; notes?: string }) => void
}

export function AddBedModal({ isOpen, onClose, onAdd }: AddBedModalProps) {
  const [doctor, setDoctor] = useState("")
  const [nurse, setNurse] = useState("")
  const [ward, setWard] = useState("General")
  const [notes, setNotes] = useState("")

  if (!isOpen) return null

  const handleSubmit = () => {
    onAdd({
      doctor: doctor || undefined,
      nurse: nurse || undefined,
      ward,
      notes: notes || undefined,
    })
    setDoctor("")
    setNurse("")
    setWard("General")
    setNotes("")
    onClose()
  }

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.7)" }}
    >
      <div
        className="w-[500px] max-w-[90vw] rounded-[20px] p-9"
        style={{
          backgroundColor: "#0f1e4a",
          border: "1px solid rgba(255, 255, 255, 0.15)",
          backdropFilter: "blur(20px)",
          boxShadow: "0 0 40px rgba(155, 109, 255, 0.2)",
        }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white font-bold text-xl">Add New Bed</h2>
          <button
            onClick={onClose}
            className="text-[#c8cce0] hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div
          className="h-px mb-6"
          style={{ backgroundColor: "rgba(255, 255, 255, 0.08)" }}
        />

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[#c8cce0] text-sm mb-2">
                Assign Doctor (Optional)
              </label>
              <select
                value={doctor}
                onChange={(e) => setDoctor(e.target.value)}
                className="w-full px-4 py-3 rounded-[10px] text-white text-sm outline-none transition-all"
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.08)",
                  border: "1px solid rgba(255, 255, 255, 0.15)",
                }}
              >
                <option value="">Select doctor...</option>
                <option value="Dr. Ayesha">Dr. Ayesha</option>
                <option value="Dr. Ahmed">Dr. Ahmed</option>
                <option value="Dr. Fatima">Dr. Fatima</option>
                <option value="Dr. Hassan">Dr. Hassan</option>
              </select>
            </div>
            <div>
              <label className="block text-[#c8cce0] text-sm mb-2">
                Assign Nurse (Optional)
              </label>
              <select
                value={nurse}
                onChange={(e) => setNurse(e.target.value)}
                className="w-full px-4 py-3 rounded-[10px] text-white text-sm outline-none transition-all"
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.08)",
                  border: "1px solid rgba(255, 255, 255, 0.15)",
                }}
              >
                <option value="">Select nurse...</option>
                <option value="Nurse Zara">Nurse Zara</option>
                <option value="Nurse Hina">Nurse Hina</option>
                <option value="Nurse Sana">Nurse Sana</option>
                <option value="Nurse Amna">Nurse Amna</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[#c8cce0] text-sm mb-2">Ward</label>
            <select
              value={ward}
              onChange={(e) => setWard(e.target.value)}
              className="w-full px-4 py-3 rounded-[10px] text-white text-sm outline-none transition-all"
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.08)",
                border: "1px solid rgba(255, 255, 255, 0.15)",
              }}
            >
              <option value="General">General</option>
              <option value="ICU">ICU</option>
              <option value="Pediatrics">Pediatrics</option>
              <option value="Cardiology">Cardiology</option>
              <option value="Emergency">Emergency</option>
            </select>
          </div>

          <div>
            <label className="block text-[#c8cce0] text-sm mb-2">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any notes about this bed..."
              rows={2}
              className="w-full px-4 py-3 rounded-[10px] text-white text-sm outline-none resize-none transition-all placeholder:text-[#c8cce0]/50"
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.08)",
                border: "1px solid rgba(255, 255, 255, 0.15)",
              }}
            />
          </div>
        </div>

        <div
          className="mt-6 p-3 rounded-[10px] flex items-start gap-3"
          style={{ backgroundColor: "rgba(255, 255, 255, 0.04)" }}
        >
          <Info className="w-4 h-4 text-[#00ffdd] mt-0.5 flex-shrink-0" />
          <p className="text-[#c8cce0] text-xs">
            A new bed will be added as Available. You can assign a patient from
            the Admissions screen.
          </p>
        </div>

        <div className="flex items-center gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-[10px] text-white font-medium transition-colors hover:bg-white/10"
            style={{ border: "1px solid rgba(255, 255, 255, 0.2)" }}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="flex-1 py-3 rounded-[10px] text-white font-bold transition-all hover:opacity-90"
            style={{
              background: "linear-gradient(135deg, #9b6dff, #00ffdd)",
              boxShadow: "0 0 20px rgba(155, 109, 255, 0.3)",
            }}
          >
            Add Bed
          </button>
        </div>
      </div>
    </div>
  )
}

// View Bed Details Modal
interface ViewDetailsModalProps {
  isOpen: boolean
  bed: Bed | null
  onClose: () => void
  onEditAssignment: () => void
}

export function ViewDetailsModal({
  isOpen,
  bed,
  onClose,
  onEditAssignment,
}: ViewDetailsModalProps) {
  if (!isOpen || !bed) return null

  const statusStyles = {
    occupied: {
      bg: "rgba(255, 107, 138, 0.15)",
      border: "rgba(255, 107, 138, 0.30)",
      color: "#ff6b8a",
      text: "Occupied",
    },
    available: {
      bg: "rgba(0, 230, 118, 0.15)",
      border: "rgba(0, 230, 118, 0.30)",
      color: "#00e676",
      text: "Available",
    },
    maintenance: {
      bg: "rgba(255, 171, 64, 0.15)",
      border: "rgba(255, 171, 64, 0.30)",
      color: "#ffab40",
      text: "Under Maintenance",
    },
  }

  const style = statusStyles[bed.status]

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.7)" }}
    >
      <div
        className="w-[560px] max-w-[90vw] max-h-[90vh] overflow-y-auto rounded-[20px] p-9"
        style={{
          backgroundColor: "#0f1e4a",
          border: "1px solid rgba(255, 255, 255, 0.15)",
          backdropFilter: "blur(20px)",
          boxShadow: "0 0 40px rgba(0, 255, 221, 0.15)",
        }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white font-bold text-xl">Bed Details</h2>
          <button
            onClick={onClose}
            className="text-[#c8cce0] hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status Banner */}
        <div
          className="p-4 rounded-xl flex items-center gap-3 mb-6"
          style={{
            backgroundColor: style.bg,
            border: `1px solid ${style.border}`,
          }}
        >
          <BedDouble className="w-5 h-5" style={{ color: style.color }} />
          <span className="font-bold" style={{ color: style.color }}>
            Bed #{bed.bedNumber} — {style.text}
          </span>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-2 gap-x-8 gap-y-4 mb-6">
          <InfoRow label="Bed Number" value={`#${bed.bedNumber}`} />
          <InfoRow label="Assigned Doctor" value={bed.doctor || "—"} />
          <InfoRow label="Ward" value={bed.ward} />
          <InfoRow label="Assigned Nurse" value={bed.nurse || "—"} />
          <InfoRow label="Status" value={style.text} />
          <InfoRow label="Last Updated" value={bed.lastUpdated} />
          <InfoRow label="Patient Name" value={bed.patientName || "—"} />
          <InfoRow label="Admission Date" value={bed.admissionDate || "—"} />
        </div>

        {/* Vitals Section - Only for occupied beds */}
        {bed.status === "occupied" && (
          <>
            <p className="text-[#00ffdd] text-xs uppercase font-semibold tracking-wider mb-3">
              Current Patient Vitals
            </p>
            <div className="grid grid-cols-2 gap-3 mb-6">
              <VitalCard
                icon={<Heart className="w-4 h-4" />}
                iconColor="#ff6b8a"
                label="Blood Pressure"
                value={bed.bp || "—"}
              />
              <VitalCard
                icon={<Thermometer className="w-4 h-4" />}
                iconColor="#ffab40"
                label="Temperature"
                value={bed.temp || "—"}
              />
              <VitalCard
                icon={<Activity className="w-4 h-4" />}
                iconColor="#00ffdd"
                label="Heart Rate"
                value={bed.heartRate || "72 bpm"}
              />
              <VitalCard
                icon={<Droplets className="w-4 h-4" />}
                iconColor="#b388ff"
                label="Blood Sugar"
                value={bed.bloodSugar || "95 mg/dL"}
              />
            </div>
          </>
        )}

        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-[10px] text-white font-medium transition-colors hover:bg-white/10"
            style={{ border: "1px solid rgba(255, 255, 255, 0.2)" }}
          >
            Close
          </button>
          <button
            onClick={() => {
              onClose()
              onEditAssignment()
            }}
            className="flex-1 py-3 rounded-[10px] text-white font-bold transition-all hover:opacity-90"
            style={{
              background: "linear-gradient(135deg, #9b6dff, #00ffdd)",
              boxShadow: "0 0 20px rgba(155, 109, 255, 0.3)",
            }}
          >
            Edit Assignment
          </button>
        </div>
      </div>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div
      className="pb-2"
      style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.05)" }}
    >
      <p className="text-[#c8cce0] text-xs mb-1">{label}</p>
      <p className="text-white text-sm font-medium">{value}</p>
    </div>
  )
}

function VitalCard({
  icon,
  iconColor,
  label,
  value,
}: {
  icon: React.ReactNode
  iconColor: string
  label: string
  value: string
}) {
  return (
    <div
      className="p-3 rounded-[10px]"
      style={{ backgroundColor: "rgba(255, 255, 255, 0.06)" }}
    >
      <div className="flex items-center gap-2 mb-1">
        <span style={{ color: iconColor }}>{icon}</span>
        <span className="text-[#c8cce0] text-xs">{label}</span>
      </div>
      <p className="text-white font-bold">{value}</p>
    </div>
  )
}

// Edit Assignment Modal
interface EditAssignmentModalProps {
  isOpen: boolean
  bed: Bed | null
  onClose: () => void
  onSave: (data: {
    doctor?: string
    nurse?: string
    status: Bed["status"]
    notes?: string
  }) => void
}

export function EditAssignmentModal({
  isOpen,
  bed,
  onClose,
  onSave,
}: EditAssignmentModalProps) {
  const [doctor, setDoctor] = useState(bed?.doctor || "")
  const [nurse, setNurse] = useState(bed?.nurse || "")
  const [status, setStatus] = useState<Bed["status"]>(bed?.status || "available")
  const [notes, setNotes] = useState("")

  if (!isOpen || !bed) return null

  const showWarning = bed.status === "occupied" && status === "available"

  const handleSubmit = () => {
    onSave({
      doctor: doctor || undefined,
      nurse: nurse || undefined,
      status,
      notes: notes || undefined,
    })
    onClose()
  }

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.7)" }}
    >
      <div
        className="w-[520px] max-w-[90vw] rounded-[20px] p-9"
        style={{
          backgroundColor: "#0f1e4a",
          border: "1px solid rgba(255, 255, 255, 0.15)",
          backdropFilter: "blur(20px)",
          boxShadow: "0 0 40px rgba(155, 109, 255, 0.2)",
        }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white font-bold text-xl">Edit Bed Assignment</h2>
          <button
            onClick={onClose}
            className="text-[#c8cce0] hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Readonly Bed Info */}
        <div
          className="p-4 rounded-xl mb-6"
          style={{ backgroundColor: "rgba(255, 255, 255, 0.06)" }}
        >
          <div className="flex items-center justify-between">
            <span className="text-[#c8cce0] text-sm">Bed Number</span>
            <span className="text-white font-medium">#{bed.bedNumber}</span>
          </div>
          <div className="flex items-center justify-between mt-2">
            <span className="text-[#c8cce0] text-sm">Current Status</span>
            <span className="text-white font-medium capitalize">
              {bed.status}
            </span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[#c8cce0] text-sm mb-2">
                Reassign Doctor
              </label>
              <select
                value={doctor}
                onChange={(e) => setDoctor(e.target.value)}
                className="w-full px-4 py-3 rounded-[10px] text-white text-sm outline-none"
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.08)",
                  border: "1px solid rgba(255, 255, 255, 0.15)",
                }}
              >
                <option value="">Select new doctor...</option>
                <option value="Dr. Ayesha">Dr. Ayesha</option>
                <option value="Dr. Ahmed">Dr. Ahmed</option>
                <option value="Dr. Fatima">Dr. Fatima</option>
                <option value="Dr. Hassan">Dr. Hassan</option>
              </select>
            </div>
            <div>
              <label className="block text-[#c8cce0] text-sm mb-2">
                Reassign Nurse
              </label>
              <select
                value={nurse}
                onChange={(e) => setNurse(e.target.value)}
                className="w-full px-4 py-3 rounded-[10px] text-white text-sm outline-none"
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.08)",
                  border: "1px solid rgba(255, 255, 255, 0.15)",
                }}
              >
                <option value="">Select new nurse...</option>
                <option value="Nurse Zara">Nurse Zara</option>
                <option value="Nurse Hina">Nurse Hina</option>
                <option value="Nurse Sana">Nurse Sana</option>
                <option value="Nurse Amna">Nurse Amna</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[#c8cce0] text-sm mb-2">
              Bed Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as Bed["status"])}
              className="w-full px-4 py-3 rounded-[10px] text-white text-sm outline-none"
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.08)",
                border: "1px solid rgba(255, 255, 255, 0.15)",
              }}
            >
              <option value="available">Available</option>
              <option value="occupied">Occupied</option>
              <option value="maintenance">Under Maintenance</option>
            </select>
          </div>

          {status === "maintenance" && (
            <div>
              <label className="block text-[#c8cce0] text-sm mb-2">
                Maintenance Notes
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Describe maintenance work needed..."
                rows={2}
                className="w-full px-4 py-3 rounded-[10px] text-white text-sm outline-none resize-none placeholder:text-[#c8cce0]/50"
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.08)",
                  border: "1px solid rgba(255, 255, 255, 0.15)",
                }}
              />
            </div>
          )}
        </div>

        {showWarning && (
          <div
            className="mt-4 p-3 rounded-[10px] flex items-start gap-3"
            style={{
              backgroundColor: "rgba(255, 171, 64, 0.10)",
              border: "1px solid rgba(255, 171, 64, 0.20)",
            }}
          >
            <AlertTriangle className="w-4 h-4 text-[#ffab40] mt-0.5 flex-shrink-0" />
            <p className="text-[#ffab40] text-xs">
              Changing status to Available will unlink the current patient. Use
              Discharge from Admissions screen instead.
            </p>
          </div>
        )}

        <div className="flex items-center gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-[10px] text-white font-medium transition-colors hover:bg-white/10"
            style={{ border: "1px solid rgba(255, 255, 255, 0.2)" }}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="flex-1 py-3 rounded-[10px] text-white font-bold transition-all hover:opacity-90"
            style={{
              background: "linear-gradient(135deg, #9b6dff, #00ffdd)",
              boxShadow: "0 0 20px rgba(155, 109, 255, 0.3)",
            }}
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  )
}

// Delete Confirmation Modal
interface DeleteModalProps {
  isOpen: boolean
  bed: Bed | null
  onClose: () => void
  onDelete: () => void
}

export function DeleteModal({ isOpen, bed, onClose, onDelete }: DeleteModalProps) {
  if (!isOpen || !bed) return null

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.7)" }}
    >
      <div
        className="w-[420px] max-w-[90vw] rounded-[20px] p-9"
        style={{
          backgroundColor: "#0f1e4a",
          border: "1px solid rgba(255, 255, 255, 0.15)",
          backdropFilter: "blur(20px)",
          boxShadow: "0 0 40px rgba(255, 107, 138, 0.20)",
        }}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-[#ff6b8a] font-bold text-xl">Remove Bed</h2>
          <button
            onClick={onClose}
            className="text-[#c8cce0] hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col items-center mb-6">
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center mb-4"
            style={{ backgroundColor: "rgba(255, 107, 138, 0.15)" }}
          >
            <AlertTriangle className="w-6 h-6 text-[#ff6b8a]" />
          </div>
          <p className="text-white font-bold text-center mb-3">
            Are you sure you want to remove this bed?
          </p>
          <div
            className="px-4 py-2 rounded-full"
            style={{ backgroundColor: "rgba(255, 255, 255, 0.06)" }}
          >
            <span className="text-[#c8cce0] text-sm">
              Bed #{bed.bedNumber} —{" "}
              {bed.status === "maintenance"
                ? "Under Maintenance"
                : bed.status.charAt(0).toUpperCase() + bed.status.slice(1)}
            </span>
          </div>
        </div>

        <div
          className="p-3.5 rounded-[10px] mb-6"
          style={{
            backgroundColor: "rgba(255, 107, 138, 0.08)",
            border: "1px solid rgba(255, 107, 138, 0.20)",
          }}
        >
          <p className="text-[#ff6b8a] text-xs text-center">
            This action cannot be undone. Only beds with no assigned patients
            can be deleted.
          </p>
        </div>

        <div className="space-y-3">
          <button
            onClick={onClose}
            className="w-full py-3 rounded-[10px] text-white font-medium transition-colors hover:bg-white/10"
            style={{ border: "1px solid rgba(255, 255, 255, 0.2)" }}
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onDelete()
              onClose()
            }}
            className="w-full py-3 rounded-[10px] font-bold transition-all hover:opacity-90"
            style={{
              backgroundColor: "#ff6b8a",
              color: "#0f1e4a",
              boxShadow: "0 0 20px rgba(255, 107, 138, 0.3)",
            }}
          >
            Yes, Remove Bed
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Assign Patient Modal (Dynamic) ──────────────────────────────────────────
interface AssignPatientModalProps {
  isOpen: boolean
  bed: Bed | null
  onClose: () => void
  onAssign: (patientId: string | number, patientName: string) => void 
}

export function AssignPatientModal({
  isOpen,
  bed,
  onClose,
  onAssign,
}: AssignPatientModalProps) {
  const [selectedPatientId, setSelectedPatientId] = useState("")
  const [pendingPatients, setPendingPatients] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(false)

  // Fetch flagged patients when modal opens
  useEffect(() => {
    if (isOpen) {
      setIsLoading(true)
      api.admissions.getPending()
        .then((data: any) => setPendingPatients(data || []))
        .catch((err) => console.error("Failed to fetch:", err))
        .finally(() => setIsLoading(false))
    } else {
      setSelectedPatientId("")
    }
  }, [isOpen])

  if (!isOpen || !bed) return null

  const handleSubmit = () => {
    if (selectedPatientId) {
      const patient = pendingPatients.find((p) => String(p.PatientID) === selectedPatientId)
      onAssign(selectedPatientId, patient?.PatientName || "Unknown Patient")
      setSelectedPatientId("")
      onClose()
    }
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50" style={{ backgroundColor: "rgba(0, 0, 0, 0.7)" }}>
      <div className="w-[480px] max-w-[90vw] rounded-[20px] p-9" style={{ backgroundColor: "#0f1e4a", border: "1px solid rgba(255, 255, 255, 0.15)", backdropFilter: "blur(20px)", boxShadow: "0 0 40px rgba(0, 230, 118, 0.15)" }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white font-bold text-xl">Assign Patient</h2>
          <button onClick={onClose} className="text-[#c8cce0] hover:text-white transition-colors"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-4 rounded-xl mb-6" style={{ backgroundColor: "rgba(0, 230, 118, 0.10)" }}>
          <span className="text-[#00e676] font-medium">Assigning to Bed #{bed.bedNumber}</span>
        </div>

        <div className="mb-6">
          <label className="block text-[#c8cce0] text-sm mb-2">Select Flagged Patient</label>
          <select
            value={selectedPatientId}
            onChange={(e) => setSelectedPatientId(e.target.value)}
            disabled={isLoading}
            className="w-full px-4 py-3 rounded-[10px] text-white text-sm outline-none transition-all disabled:opacity-50"
            style={{ backgroundColor: "rgba(255, 255, 255, 0.08)", border: "1px solid rgba(255, 255, 255, 0.15)" }}
          >
            <option value="" disabled className="text-black">
              {isLoading ? "Loading patients..." : "Select a patient to admit..."}
            </option>
            {pendingPatients.map((patient, index) => (
              <option key={`${patient.PatientID}-${index}`} value={patient.PatientID} className="bg-[#162040] text-white">
                {patient.PatientName} {patient.DoctorName ? `(Flagged by: Dr. ${patient.DoctorName})` : ""}
              </option>
            ))}
          </select>
          
          {!isLoading && pendingPatients.length === 0 && (
            <p className="mt-3 text-xs text-[#ffab40] flex items-center gap-1.5">
              <AlertTriangle className="w-3 h-3" /> No pending patients flagged for admission.
            </p>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button onClick={onClose} className="flex-1 py-3 rounded-[10px] text-white font-medium transition-colors hover:bg-white/10" style={{ border: "1px solid rgba(255, 255, 255, 0.2)" }}>Cancel</button>
          <button onClick={handleSubmit} disabled={!selectedPatientId} className="flex-1 py-3 rounded-[10px] text-white font-bold transition-all hover:opacity-90 disabled:opacity-50" style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)", boxShadow: "0 0 20px rgba(155, 109, 255, 0.3)" }}>
            Assign Patient
          </button>
        </div>
      </div>
    </div>
  )
}