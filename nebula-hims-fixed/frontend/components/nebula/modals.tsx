"use client"

import { useState, useEffect } from "react"
import { X, Info, AlertTriangle } from "lucide-react"
import type { Consultation } from "./consultations-table"
import api from "@/lib/api"

// Import shadcn UI dialog components to fix accessibility errors
import {
  Dialog,
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog"

// ─── Shared styles ────────────────────────────────────────────────────────────

const inputCls =
  "w-full px-4 py-2.5 rounded-lg text-white text-sm placeholder:text-white/40 outline-none focus:ring-2 focus:ring-[#00ffdd]/50"
const inputStyle = {
  backgroundColor: "rgba(255, 255, 255, 0.08)",
  border: "1px solid rgba(255, 255, 255, 0.15)",
}
const labelCls = "text-[#c8cce0] text-sm mb-2 block"

interface ApiPatient { PatientID: number; PatientName: string }
interface ApiEmployee { EmployeeID: number; EmployeeName: string; Role: string }
interface ApiMedicine { MedicineID: number; MedicineName: string; QuantityInStock?: number }

// ============================================
// NEW CONSULTATION MODAL
// ============================================
interface NewConsultationModalProps {
  isOpen: boolean
  onClose: () => void
  onCreated?: () => void
}

export function NewConsultationModal({ isOpen, onClose, onCreated }: NewConsultationModalProps) {
  const [patients, setPatients] = useState<ApiPatient[]>([])
  const [doctors, setDoctors] = useState<ApiEmployee[]>([])
  const [patientId, setPatientId] = useState("")
  const [doctorId, setDoctorId] = useState("")
  const [disease, setDisease] = useState("")
  const [note, setNote] = useState("")
  const [date, setDate] = useState(new Date().toISOString().split("T")[0])
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    setPatientId(""); setDoctorId(""); setDisease(""); setNote("")
    setDate(new Date().toISOString().split("T")[0])
    Promise.allSettled([api.patients.getAll(), api.employees.getAll()]).then(
      ([pRes, eRes]) => {
        if (pRes.status === "fulfilled") setPatients(pRes.value as ApiPatient[])
        if (eRes.status === "fulfilled")
          setDoctors((eRes.value as ApiEmployee[]).filter((e) => e.Role === "Doctor"))
      }
    )
  }, [isOpen])

  const handleSubmit = async () => {
    if (!patientId || !doctorId) return
    setSubmitting(true)
    try {
      await api.consultations.create({
        patientId: parseInt(patientId),
        doctorId: parseInt(doctorId),
        note: disease ? `[${disease}] ${note}` : note || undefined,
        date,
      })
      onCreated?.()
      onClose()
    } catch { /* ignore */ }
    setSubmitting(false)
  }

  if (!isOpen) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogPortal>
        <DialogOverlay className="bg-black/70" />
        <DialogContent
          showCloseButton={false}
          className="w-full max-w-[580px] rounded-[20px] p-9"
          style={{ backgroundColor: "#0f1e4a", border: "1px solid rgba(255, 255, 255, 0.15)", backdropFilter: "blur(20px)", boxShadow: "0 0 60px rgba(155, 109, 255, 0.2)" }}
        >
          <div className="flex items-center justify-between mb-4">
            <DialogTitle className="text-white text-xl font-bold">New Consultation</DialogTitle>
            <button onClick={onClose} className="text-white/60 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="h-px bg-white/10 mb-6" />

          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Select Patient</label>
                <select value={patientId} onChange={(e) => setPatientId(e.target.value)} className={`${inputCls} cursor-pointer`} style={inputStyle}>
                  <option value="">Select patient...</option>
                  {patients.map((p) => <option key={p.PatientID} value={p.PatientID}>{p.PatientName}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls}>Select Doctor</label>
                <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} className={`${inputCls} cursor-pointer`} style={inputStyle}>
                  <option value="">Select doctor...</option>
                  {doctors.map((d) => <option key={d.EmployeeID} value={d.EmployeeID}>{d.EmployeeName}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Consultation Date</label>
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} style={{ ...inputStyle, colorScheme: "dark" } as React.CSSProperties} />
              </div>
              <div>
                <label className={labelCls}>Disease / Diagnosis</label>
                <input type="text" placeholder="Enter primary diagnosis..." value={disease} onChange={(e) => setDisease(e.target.value)} className={inputCls} style={inputStyle} />
              </div>
            </div>

            <div>
              <label className={labelCls}>Consultation Notes</label>
              <textarea rows={4} placeholder="Detailed doctor notes, observations, treatment plan..." value={note} onChange={(e) => setNote(e.target.value)} className={`${inputCls} resize-none`} style={inputStyle} />
            </div>

            <div className="flex items-start gap-3 rounded-lg p-3" style={{ backgroundColor: "rgba(255, 255, 255, 0.04)" }}>
              <Info className="w-4 h-4 text-[#00ffdd] shrink-0 mt-0.5" />
              <p className="text-[#c8cce0] text-sm">You can link a prescription after creating it from the Prescriptions section.</p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 mt-6">
            <button onClick={onClose} className="px-5 py-2.5 rounded-lg text-white text-sm font-medium transition-colors hover:bg-white/10" style={{ border: "1px solid rgba(255, 255, 255, 0.20)" }}>Cancel</button>
            <button onClick={handleSubmit} disabled={!patientId || !doctorId || submitting} className="px-5 py-2.5 rounded-lg text-white text-sm font-bold transition-all hover:scale-105 disabled:opacity-50" style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)", boxShadow: "0 4px 20px rgba(155, 109, 255, 0.3)" }}>
              {submitting ? "Saving…" : "Save Consultation"}
            </button>
          </div>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  )
}

// ============================================
// NEW PRESCRIPTION MODAL
// ============================================
interface NewPrescriptionModalProps {
  isOpen: boolean
  onClose: () => void
  onCreated?: () => void
}

export function NewPrescriptionModal({ isOpen, onClose, onCreated }: NewPrescriptionModalProps) {
  const [patients, setPatients] = useState<ApiPatient[]>([])
  const [doctors, setDoctors] = useState<ApiEmployee[]>([])
  const [medicines, setMedicines] = useState<ApiMedicine[]>([])
  const [patientId, setPatientId] = useState("")
  const [doctorId, setDoctorId] = useState("")
  const [medicineId, setMedicineId] = useState("")
  const [dose, setDose] = useState("")
  const [disease, setDisease] = useState("")
  const [date, setDate] = useState(new Date().toISOString().split("T")[0])
  const [remarks, setRemarks] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const selectedMed = medicines.find((m) => String(m.MedicineID) === medicineId)
  const stock = selectedMed?.QuantityInStock ?? null
  const lowStock = stock !== null && stock > 0 && stock < 20
  const outOfStock = stock !== null && stock === 0

  useEffect(() => {
    if (!isOpen) return
    setPatientId(""); setDoctorId(""); setMedicineId(""); setDose(""); setDisease(""); setRemarks("")
    setDate(new Date().toISOString().split("T")[0])
    Promise.allSettled([api.patients.getAll(), api.employees.getAll(), api.pharmacy.getInventory()]).then(
      ([pRes, eRes, mRes]) => {
        if (pRes.status === "fulfilled") setPatients(pRes.value as ApiPatient[])
        if (eRes.status === "fulfilled") setDoctors((eRes.value as ApiEmployee[]).filter((e) => e.Role === "Doctor"))
        if (mRes.status === "fulfilled") setMedicines(mRes.value as ApiMedicine[])
      }
    )
  }, [isOpen])

  const handleSubmit = async () => {
    if (!patientId || !doctorId || !medicineId || !dose || outOfStock) return
    setSubmitting(true)
    try {
      await api.prescriptions.create({
        patientId: parseInt(patientId),
        doctorId: parseInt(doctorId),
        medicineId: parseInt(medicineId),
        dose,
        disease: disease || undefined,
        date,
        remarks: remarks || undefined,
      })
      onCreated?.()
      onClose()
    } catch { /* ignore */ }
    setSubmitting(false)
  }

  if (!isOpen) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogPortal>
        <DialogOverlay className="bg-black/70" />
        <DialogContent
          showCloseButton={false}
          className="w-full max-w-[560px] rounded-[20px] p-9"
          style={{ backgroundColor: "#0f1e4a", border: "1px solid rgba(255, 255, 255, 0.15)", backdropFilter: "blur(20px)", boxShadow: "0 0 60px rgba(155, 109, 255, 0.2)" }}
        >
          <div className="flex items-center justify-between mb-4">
            <DialogTitle className="text-white text-xl font-bold">New Prescription</DialogTitle>
            <button onClick={onClose} className="text-white/60 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="h-px bg-white/10 mb-6" />

          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Select Patient</label>
                <select value={patientId} onChange={(e) => setPatientId(e.target.value)} className={`${inputCls} cursor-pointer`} style={inputStyle}>
                  <option value="">Select patient...</option>
                  {patients.map((p) => <option key={p.PatientID} value={p.PatientID}>{p.PatientName}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls}>Select Doctor</label>
                <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} className={`${inputCls} cursor-pointer`} style={inputStyle}>
                  <option value="">Select doctor...</option>
                  {doctors.map((d) => <option key={d.EmployeeID} value={d.EmployeeID}>{d.EmployeeName}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Select Medicine</label>
                <select value={medicineId} onChange={(e) => setMedicineId(e.target.value)} className={`${inputCls} cursor-pointer`} style={inputStyle}>
                  <option value="">Search medicine...</option>
                  {medicines.map((m) => (
                    <option key={m.MedicineID} value={m.MedicineID}>
                      {m.MedicineName} — Stock: {m.QuantityInStock ?? 0}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>Dosage Instructions</label>
                <input type="text" placeholder="e.g. 5mg once daily after meals" value={dose} onChange={(e) => setDose(e.target.value)} className={inputCls} style={inputStyle} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Issue Date</label>
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} style={{ ...inputStyle, colorScheme: "dark" } as React.CSSProperties} />
              </div>
              <div>
                <label className={labelCls}>Disease / Diagnosis</label>
                <input type="text" placeholder="Enter diagnosis..." value={disease} onChange={(e) => setDisease(e.target.value)} className={inputCls} style={inputStyle} />
              </div>
            </div>

            <div>
              <label className={labelCls}>Additional Notes</label>
              <textarea rows={3} placeholder="Any additional instructions for patient..." value={remarks} onChange={(e) => setRemarks(e.target.value)} className={`${inputCls} resize-none`} style={inputStyle} />
            </div>

            {lowStock && (
              <div className="flex items-start gap-3 rounded-lg p-3" style={{ backgroundColor: "rgba(255, 171, 64, 0.10)", border: "1px solid rgba(255, 171, 64, 0.20)" }}>
                <AlertTriangle className="w-4 h-4 text-[#ffab40] shrink-0 mt-0.5" />
                <p className="text-[#ffab40] text-sm">Stock is running low for this medicine. Check pharmacy before issuing.</p>
              </div>
            )}
            {outOfStock && (
              <div className="flex items-start gap-3 rounded-lg p-3" style={{ backgroundColor: "rgba(255, 107, 107, 0.10)", border: "1px solid rgba(255, 107, 107, 0.20)" }}>
                <AlertTriangle className="w-4 h-4 text-[#ff6b8a] shrink-0 mt-0.5" />
                <p className="text-[#ff6b8a] text-sm">This medicine is out of stock and cannot be prescribed.</p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 mt-6">
            <button onClick={onClose} className="px-5 py-2.5 rounded-lg text-white text-sm font-medium transition-colors hover:bg-white/10" style={{ border: "1px solid rgba(255, 255, 255, 0.20)" }}>Cancel</button>
            <button
              onClick={handleSubmit}
              disabled={!patientId || !doctorId || !medicineId || !dose || !!outOfStock || submitting}
              className="px-5 py-2.5 rounded-lg text-sm font-bold transition-all text-white hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)", boxShadow: "0 4px 20px rgba(155, 109, 255, 0.3)" }}
            >
              {submitting ? "Saving…" : "Issue Prescription"}
            </button>
          </div>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  )
}

// ============================================
// VIEW CONSULTATION MODAL
// ============================================
interface ViewConsultationModalProps {
  isOpen: boolean
  onClose: () => void
  consultation: Consultation | null
}

export function ViewConsultationModal({ isOpen, onClose, consultation }: ViewConsultationModalProps) {
  if (!isOpen || !consultation) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogPortal>
        <DialogOverlay className="bg-black/70" />
        <DialogContent
          showCloseButton={false}
          className="w-full max-w-[580px] rounded-[20px] p-9"
          style={{ backgroundColor: "#0f1e4a", border: "1px solid rgba(255, 255, 255, 0.15)", backdropFilter: "blur(20px)", boxShadow: "0 0 60px rgba(0, 255, 221, 0.15)" }}
        >
          <div className="flex items-center justify-between mb-4">
            <DialogTitle className="text-white text-xl font-bold">Consultation Details</DialogTitle>
            <button onClick={onClose} className="text-white/60 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="h-px bg-white/10 mb-6" />

          <div className="rounded-xl p-4 mb-5 grid grid-cols-2 gap-4" style={{ backgroundColor: "rgba(255, 255, 255, 0.06)" }}>
            <div>
              <p className="text-white font-bold">{consultation.patientName}</p>
              <p className="text-[#00ffdd] text-sm">Patient</p>
            </div>
            <div>
              <p className="text-white font-bold">{consultation.doctorName}</p>
              <p className="text-[#00ffdd] text-sm">Doctor</p>
            </div>
          </div>

          <div className="space-y-3 mb-5">
            {[
              { label: "Consultation ID", value: consultation.id },
              { label: "Date", value: consultation.date },
              { label: "Disease/Diagnosis", value: consultation.disease },
            ].map((item) => (
              <div key={item.label} className="flex justify-between py-2 border-b border-white/5">
                <span className="text-[#c8cce0] text-sm">{item.label}</span>
                <span className="text-white text-sm font-medium">{item.value}</span>
              </div>
            ))}
          </div>

          <div className="mb-6">
            <p className="text-[#c8cce0] text-xs uppercase tracking-wider mb-2">Linked Prescription</p>
            {consultation.prescriptionId ? (
              <div className="rounded-lg p-4 flex items-center justify-between" style={{ backgroundColor: "rgba(255, 255, 255, 0.04)" }}>
                <p className="text-white font-medium">Prescription #{consultation.prescriptionId}</p>
                <span className="px-2.5 py-1 rounded-full text-xs font-medium" style={{ backgroundColor: "rgba(155, 109, 255, 0.15)", color: "#b388ff" }}>Linked</span>
              </div>
            ) : (
              <p className="text-white/40 text-sm">No prescription linked</p>
            )}
          </div>

          <div className="flex items-center justify-end">
            <button onClick={onClose} className="px-5 py-2.5 rounded-lg text-white text-sm font-medium transition-colors hover:bg-white/10" style={{ border: "1px solid rgba(255, 255, 255, 0.20)" }}>Close</button>
          </div>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  )
}

// ============================================
// EDIT CONSULTATION MODAL
// ============================================
interface EditConsultationModalProps {
  isOpen: boolean
  onClose: () => void
  consultation: Consultation | null
  onUpdated?: () => void
}

export function EditConsultationModal({ isOpen, onClose, consultation, onUpdated }: EditConsultationModalProps) {
  const [note, setNote] = useState("")
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (isOpen && consultation) setNote("")
  }, [isOpen, consultation])

  const handleSave = async () => {
    if (!consultation || !note.trim()) return
    setSubmitting(true)
    try {
      const numId = parseInt(consultation.id.replace("C", ""))
      await api.consultations.update(numId, note)
      onUpdated?.()
      onClose()
    } catch { /* ignore */ }
    setSubmitting(false)
  }

  if (!isOpen || !consultation) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogPortal>
        <DialogOverlay className="bg-black/70" />
        <DialogContent
          showCloseButton={false}
          className="w-full max-w-[520px] rounded-[20px] p-9"
          style={{ backgroundColor: "#0f1e4a", border: "1px solid rgba(255, 255, 255, 0.15)", backdropFilter: "blur(20px)", boxShadow: "0 0 60px rgba(155, 109, 255, 0.2)" }}
        >
          <div className="flex items-center justify-between mb-4">
            <DialogTitle className="text-white text-xl font-bold">Edit Consultation</DialogTitle>
            <button onClick={onClose} className="text-white/60 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="h-px bg-white/10 mb-6" />

          <div className="flex items-center gap-3 mb-6">
            <span className="px-3 py-1.5 rounded-full text-sm" style={{ backgroundColor: "rgba(255, 255, 255, 0.08)" }}>
              <span className="text-[#c8cce0]">Patient: </span><span className="text-white">{consultation.patientName}</span>
            </span>
            <span className="px-3 py-1.5 rounded-full text-sm" style={{ backgroundColor: "rgba(255, 255, 255, 0.08)" }}>
              <span className="text-[#c8cce0]">Doctor: </span><span className="text-white">{consultation.doctorName}</span>
            </span>
          </div>

          <div className="space-y-5">
            <div>
              <label className={labelCls}>Disease / Diagnosis</label>
              <input type="text" readOnly value={consultation.disease} className={`${inputCls} opacity-60 cursor-not-allowed`} style={inputStyle} />
            </div>
            <div>
              <label className={labelCls}>Update Consultation Notes</label>
              <textarea rows={4} placeholder="Enter updated notes..." value={note} onChange={(e) => setNote(e.target.value)} className={`${inputCls} resize-none`} style={inputStyle} />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 mt-6">
            <button onClick={onClose} className="px-5 py-2.5 rounded-lg text-white text-sm font-medium transition-colors hover:bg-white/10" style={{ border: "1px solid rgba(255, 255, 255, 0.20)" }}>Cancel</button>
            <button onClick={handleSave} disabled={!note.trim() || submitting} className="px-5 py-2.5 rounded-lg text-white text-sm font-bold transition-all hover:scale-105 disabled:opacity-50" style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)", boxShadow: "0 4px 20px rgba(155, 109, 255, 0.3)" }}>
              {submitting ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  )
}

// ============================================
// DELETE CONSULTATION MODAL
// ============================================
interface DeleteConsultationModalProps {
  isOpen: boolean
  onClose: () => void
  consultation: Consultation | null
  onDeleted?: () => void
}

export function DeleteConsultationModal({ isOpen, onClose, consultation, onDeleted }: DeleteConsultationModalProps) {
  const [submitting, setSubmitting] = useState(false)

  const handleDelete = async () => {
    if (!consultation) return
    setSubmitting(true)
    try {
      const numId = parseInt(consultation.id.replace("C", ""))
      await api.consultations.delete(numId)
      onDeleted?.()
      onClose()
    } catch { /* ignore */ }
    setSubmitting(false)
  }

  if (!isOpen || !consultation) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogPortal>
        <DialogOverlay className="bg-black/70" />
        <DialogContent
          showCloseButton={false}
          className="w-full max-w-[420px] rounded-[20px] p-9 text-center"
          style={{ backgroundColor: "#0f1e4a", border: "1px solid rgba(255, 255, 255, 0.15)", backdropFilter: "blur(20px)", boxShadow: "0 0 60px rgba(255, 107, 138, 0.20)" }}
        >
          <div className="flex items-center justify-between mb-4">
            <DialogTitle className="text-[#ff6b8a] text-xl font-bold">Delete Consultation</DialogTitle>
            <button onClick={onClose} className="text-white/60 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="h-px bg-white/10 mb-6" />

          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ backgroundColor: "rgba(255, 107, 138, 0.15)" }}>
              <AlertTriangle className="w-8 h-8 text-[#ff6b8a]" />
            </div>
          </div>

          <p className="text-white font-bold mb-4">This will permanently delete this consultation record.</p>

          <div className="inline-flex px-4 py-2 rounded-full text-sm mb-4" style={{ backgroundColor: "rgba(255, 255, 255, 0.08)" }}>
            <span className="text-[#c8cce0]">{consultation.patientName} — {consultation.doctorName} — {consultation.date}</span>
          </div>

          <div className="rounded-lg p-3 mb-6" style={{ backgroundColor: "rgba(255, 107, 107, 0.08)", border: "1px solid rgba(255, 107, 107, 0.20)" }}>
            <p className="text-[#ff6b8a] text-sm">Deleting this consultation will NOT delete the linked prescription.</p>
          </div>

          <div className="flex flex-col gap-3">
            <button onClick={handleDelete} disabled={submitting} className="w-full py-2.5 rounded-lg text-[#0f1e4a] text-sm font-bold transition-all hover:opacity-90 disabled:opacity-60" style={{ backgroundColor: "#ff6b8a" }}>
              {submitting ? "Deleting…" : "Yes, Delete"}
            </button>
            <button onClick={onClose} className="w-full py-2.5 rounded-lg text-white text-sm font-medium transition-colors hover:bg-white/10" style={{ border: "1px solid rgba(255, 255, 255, 0.20)" }}>Cancel</button>
          </div>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  )
}
