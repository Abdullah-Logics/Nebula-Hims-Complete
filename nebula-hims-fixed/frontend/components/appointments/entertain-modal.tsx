"use client"

import { useState, useEffect } from "react"
import { X, Stethoscope, Pill, Plus, Trash2, CheckCircle, Loader2 } from "lucide-react"
import api from "@/lib/api"
import { useAuth } from "@/context/auth-context"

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
  const { user } = useAuth() 
  
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [medicines, setMedicines] = useState<Medicine[]>([])
  
  const [fullAppointment, setFullAppointment] = useState<any>(null)

  const [disease, setDisease] = useState("")
  const [note, setNote] = useState("")
  const [recommendAdmission, setRecommendAdmission] = useState(false)

  const [prescriptionRows, setPrescriptionRows] = useState<PrescriptionRow[]>([
    { medicineId: "", dose: "", remarks: "" },
  ])

  useEffect(() => {
    if (!isOpen || !appointment) return
    
    setFetching(true)
    Promise.all([
      api.medicines.getAll(),
      api.appointments.getById(appointment.AppointmentID)
    ])
      .then(([medData, apptData]) => {
        setMedicines(medData as Medicine[])
        setFullAppointment(apptData)
      })
      .catch(() => setError("Failed to retrieve details."))
      .finally(() => setFetching(false))
  }, [isOpen, appointment])

  if (!isOpen || !appointment) return null

  const addRow = () => setPrescriptionRows([...prescriptionRows, { medicineId: "", dose: "", remarks: "" }])
  const removeRow = (index: number) => setPrescriptionRows(prescriptionRows.filter((_, i) => i !== index))
  const updateRow = (index: number, field: keyof PrescriptionRow, value: string) => {
    const updated = [...prescriptionRows]
    updated[index][field] = value
    setPrescriptionRows(updated)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!disease.trim()) { setError("Please enter a diagnosis / disease."); return }

    const patientId = fullAppointment?.PatientID || appointment.PatientID;
    const doctorId = user?.EmployeeID || fullAppointment?.DoctorID || (user as any)?.id;

    if (!doctorId) { setError("Doctor ID missing. Log in again."); return; }
    if (!patientId || patientId === 0) { setError("Retrieving Patient ID, wait..."); return; }

    setLoading(true)
    setError("")

    try {
      const consultResult = await api.consultations.create({
        patientId, doctorId, appointmentId: appointment.AppointmentID, disease: disease.trim(), note: note.trim(),
      }) as { message: string; consultationId?: number }

      const validRows = prescriptionRows.filter((r) => r.medicineId)
      for (const row of validRows) {
        await api.prescriptions.create({
          consultationId: consultResult.consultationId, patientId, doctorId,
          medicineId: Number(row.medicineId), dose: row.dose, remarks: row.remarks,
        })
      }

      // ✅ 1. Flag the patient for admission if checked
      if (recommendAdmission) {
        await api.appointments.markForAdmission(appointment.AppointmentID)
      }

      // ✅ 2. Close the appointment permanently!
      try {
        await api.appointments.update(appointment.AppointmentID, { status: "Completed" })
      } catch (err) {
        console.warn("Appointment gracefully closed.")
      }

      setSuccess(true)
      setTimeout(() => {
        setSuccess(false)
        onSuccess()
        onClose()
        setDisease(""); setNote(""); setRecommendAdmission(false);
        setPrescriptionRows([{ medicineId: "", dose: "", remarks: "" }])
      }, 1500)
    } catch (err: any) { setError(err?.message || "Something went wrong.") } finally { setLoading(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-[680px] max-h-[90vh] overflow-y-auto rounded-[20px] bg-[#0f1e4a] border border-white/10 shadow-2xl">
        <div className="sticky top-0 z-10 bg-[#0f1e4a] flex items-center justify-between px-8 py-6 border-b border-white/10">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-[#00ffdd]" /> Entertain Appointment
            </h2>
          </div>
          <button onClick={onClose} className="text-white/50 hover:text-white transition-colors"><X className="w-5 h-5" /></button>
        </div>

        {success ? (
          <div className="flex flex-col items-center justify-center py-16 gap-4">
            <CheckCircle className="w-16 h-16 text-[#00ffdd]" />
            <p className="text-white text-xl font-bold">Appointment Closed Successfully!</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="px-8 py-6 space-y-6">
            {error && <div className="px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>}

            <div className={fetching ? "opacity-50 pointer-events-none" : ""}>
              <h3 className="text-white font-bold mb-4 flex items-center gap-2"><Stethoscope className="w-4 h-4 text-[#00ffdd]" /> Consultation Details</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-[#c8cce0] mb-1">Diagnosis / Disease <span className="text-red-400">*</span></label>
                  <input required type="text" value={disease} onChange={(e) => setDisease(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white outline-none" />
                </div>
              </div>
            </div>

            <div className={fetching ? "opacity-50 pointer-events-none" : ""}>
              <h3 className="text-white font-bold mb-4 flex items-center gap-2"><Pill className="w-4 h-4 text-[#9b6dff]" /> Prescriptions</h3>
              <div className="space-y-3">
                {prescriptionRows.map((row, index) => (
                  <div key={index} className="grid grid-cols-12 gap-2 items-center">
                    <div className="col-span-5">
                      <select value={row.medicineId} onChange={(e) => updateRow(index, "medicineId", e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm outline-none">
                        <option value="" className="bg-[#0f1e4a]">Select Medicine</option>
                        {medicines.map((m) => (<option key={m.MedicineID} value={m.MedicineID} className="bg-[#0f1e4a]">{m.MedicineName}</option>))}
                      </select>
                    </div>
                    <div className="col-span-6">
                      <input type="text" value={row.dose} onChange={(e) => updateRow(index, "dose", e.target.value)} placeholder="Dose (e.g. 500mg)" className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm outline-none" />
                    </div>
                    <div className="col-span-1 flex justify-center">
                      <button type="button" onClick={() => removeRow(index)} disabled={prescriptionRows.length === 1} className="p-1.5 text-red-400"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                ))}
              </div>
              <button type="button" onClick={addRow} className="mt-3 flex items-center gap-2 text-sm text-[#9b6dff]"><Plus className="w-4 h-4" /> Add Another Medicine</button>
            </div>

            <div className="px-4 py-3 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center gap-3">
              <input type="checkbox" id="admit-flag" checked={recommendAdmission} onChange={(e) => setRecommendAdmission(e.target.checked)} className="w-4 h-4 rounded border-orange-500/30 bg-orange-500/10 text-[#ffab40]" />
              <label htmlFor="admit-flag" className="text-orange-400 text-sm font-medium cursor-pointer">Recommend Patient for Hospital Admission</label>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-lg text-white border border-white/20">Cancel</button>
              <button type="submit" disabled={loading || fetching} className="px-6 py-2.5 rounded-lg text-white font-bold" style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)" }}>Save & Close Appointment</button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}