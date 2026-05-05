"use client"

import { useState, useEffect } from "react"
import { X, Stethoscope, Pill, Plus, Trash2, CheckCircle } from "lucide-react"
import api from "@/lib/api"

interface Appointment {
  AppointmentID: number
  PatientID: number
  PatientName: string
  DoctorName?: string
  Date?: string
  Time?: string
}

interface Medicine {
  MedicineID: number
  MedicineName: string
}

interface PrescriptionRow {
  medicineId: string
  dose: string
  remarks: string
}

interface EntertainModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  appointment: Appointment | null
}

export function EntertainModal({ isOpen, onClose, onSuccess, appointment }: EntertainModalProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [medicines, setMedicines] = useState<Medicine[]>([])

  // Consultation fields
  const [disease, setDisease] = useState("")
  const [note, setNote] = useState("")

  // Prescription rows
  const [prescriptionRows, setPrescriptionRows] = useState<PrescriptionRow[]>([
    { medicineId: "", dose: "", remarks: "" },
  ])

  // Fetch medicines when modal opens
  useEffect(() => {
    if (!isOpen) return
    api.medicines.getAll()
      .then((data) => setMedicines(data as Medicine[]))
      .catch(() => {})
  }, [isOpen])

  if (!isOpen || !appointment) return null

  const addRow = () =>
    setPrescriptionRows([...prescriptionRows, { medicineId: "", dose: "", remarks: "" }])

  const removeRow = (index: number) =>
    setPrescriptionRows(prescriptionRows.filter((_, i) => i !== index))

  const updateRow = (index: number, field: keyof PrescriptionRow, value: string) => {
    const updated = [...prescriptionRows]
    updated[index][field] = value
    setPrescriptionRows(updated)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!disease.trim()) {
      setError("Please enter a diagnosis / disease.")
      return
    }
    setLoading(true)
    setError("")

    try {
      // Step 1: Create consultation
      // Pass appointmentId — backend will look up DoctorID from it automatically
      const consultResult = await api.consultations.create({
        patientId: appointment.PatientID,
        appointmentId: appointment.AppointmentID,  // ✅ backend uses this to find DoctorID
        disease: disease.trim(),
        note: note.trim(),
      }) as { message: string; consultationId?: number }

      const consultationId = consultResult.consultationId

      // Step 2: Create prescriptions for each valid row
      const validRows = prescriptionRows.filter((r) => r.medicineId)
      for (const row of validRows) {
        await api.prescriptions.create({
          consultationId,
          patientId: appointment.PatientID,
          medicineId: Number(row.medicineId),
          dose: row.dose,
          remarks: row.remarks,
        })
      }

      // Step 3: Delete (close) the appointment
      await api.appointments.delete(appointment.AppointmentID)

      setSuccess(true)
      setTimeout(() => {
        setSuccess(false)
        onSuccess()
        onClose()
        setDisease("")
        setNote("")
        setPrescriptionRows([{ medicineId: "", dose: "", remarks: "" }])
      }, 1500)
    } catch (err: any) {
      setError(err?.message || "Something went wrong. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-[680px] max-h-[90vh] overflow-y-auto rounded-[20px] bg-[#0f1e4a] border border-white/10 shadow-2xl">

        {/* Header */}
        <div className="sticky top-0 z-10 bg-[#0f1e4a] flex items-center justify-between px-8 py-6 border-b border-white/10">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-[#00ffdd]" />
              Entertain Appointment
            </h2>
            <p className="text-sm text-[#c8cce0] mt-1">
              Patient: <span className="text-white font-semibold">{appointment.PatientName}</span>
              &nbsp;·&nbsp;
              {appointment.DoctorName && <>Dr: <span className="text-white font-semibold">{appointment.DoctorName}</span>&nbsp;·&nbsp;</>}
              Appt #{appointment.AppointmentID}
            </p>
          </div>
          <button onClick={onClose} className="text-white/50 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {success ? (
          <div className="flex flex-col items-center justify-center py-16 gap-4">
            <CheckCircle className="w-16 h-16 text-[#00ffdd]" />
            <p className="text-white text-xl font-bold">Appointment Closed Successfully!</p>
            <p className="text-[#c8cce0] text-sm">Consultation and prescriptions saved.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="px-8 py-6 space-y-6">

            {error && (
              <div className="px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                {error}
              </div>
            )}

            {/* Consultation */}
            <div>
              <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                <Stethoscope className="w-4 h-4 text-[#00ffdd]" />
                Consultation Details
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-[#c8cce0] mb-1">
                    Diagnosis / Disease <span className="text-red-400">*</span>
                  </label>
                  <input
                    required
                    type="text"
                    value={disease}
                    onChange={(e) => setDisease(e.target.value)}
                    placeholder="e.g. Hypertension, Diabetes Type 2..."
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white outline-none focus:border-[#00ffdd]/50 placeholder:text-white/30"
                  />
                </div>
                <div>
                  <label className="block text-sm text-[#c8cce0] mb-1">Consultation Notes</label>
                  <textarea
                    rows={3}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Detailed notes, observations, recommendations..."
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white outline-none focus:border-[#00ffdd]/50 resize-none placeholder:text-white/30"
                  />
                </div>
              </div>
            </div>

            {/* Prescriptions */}
            <div>
              <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                <Pill className="w-4 h-4 text-[#9b6dff]" />
                Prescriptions
              </h3>
              <div className="space-y-3">
                {prescriptionRows.map((row, index) => (
                  <div key={index} className="grid grid-cols-12 gap-2 items-center">
                    <div className="col-span-4">
                      <select
                        value={row.medicineId}
                        onChange={(e) => updateRow(index, "medicineId", e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm outline-none focus:border-[#9b6dff]/50 appearance-none"
                      >
                        <option value="" className="bg-[#0f1e4a]">Select Medicine</option>
                        {medicines.map((m) => (
                          <option key={m.MedicineID} value={m.MedicineID} className="bg-[#0f1e4a]">
                            {m.MedicineName}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-span-3">
                      <input
                        type="text"
                        value={row.dose}
                        onChange={(e) => updateRow(index, "dose", e.target.value)}
                        placeholder="Dose (e.g. 500mg)"
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm outline-none focus:border-[#9b6dff]/50 placeholder:text-white/30"
                      />
                    </div>
                    <div className="col-span-4">
                      <input
                        type="text"
                        value={row.remarks}
                        onChange={(e) => updateRow(index, "remarks", e.target.value)}
                        placeholder="e.g. After meals"
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm outline-none focus:border-[#9b6dff]/50 placeholder:text-white/30"
                      />
                    </div>
                    <div className="col-span-1 flex justify-center">
                      <button
                        type="button"
                        onClick={() => removeRow(index)}
                        disabled={prescriptionRows.length === 1}
                        className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10 disabled:opacity-30 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={addRow}
                className="mt-3 flex items-center gap-2 text-sm text-[#9b6dff] hover:text-white transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Another Medicine
              </button>
            </div>

            {/* Warning */}
            <div className="px-4 py-3 rounded-lg bg-orange-500/10 border border-orange-500/20 text-orange-400 text-sm">
              ⚠️ Submitting will <strong>close this appointment</strong> and save the consultation + prescriptions permanently.
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-lg text-white border border-white/20 hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 rounded-lg text-white font-bold transition-all hover:scale-105 disabled:opacity-70 flex items-center gap-2"
                style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)" }}
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    Save & Close Appointment
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}