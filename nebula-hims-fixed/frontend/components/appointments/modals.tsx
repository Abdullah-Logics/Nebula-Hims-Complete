"use client"

import { useState, useRef, useEffect } from "react"
import { X, AlertTriangle, Flag } from "lucide-react"
import type { Appointment } from "./appointments-table"
import api from "@/lib/api"
import { useAuth } from "@/context/auth-context"

interface ModalWrapperProps { isOpen: boolean; onClose: () => void; children: React.ReactNode; width?: string }

function ModalWrapper({ isOpen, onClose, children, width = "560px" }: ModalWrapperProps) {
  if (!isOpen) return null
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/70" onClick={onClose}>
      <div className="relative rounded-[20px] p-9 bg-[#0f1e4a] border border-white/15 shadow-[0_0_40px_rgba(155,109,255,0.2)] backdrop-blur-[20px] overflow-y-auto max-h-[90vh]" style={{ width }} onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  )
}

const inputStyle = { backgroundColor: "rgba(255, 255, 255, 0.08)", border: "1px solid rgba(255, 255, 255, 0.15)" }

// ─── Book Appointment Modal ───────────────────────────────

interface BookModalProps { isOpen: boolean; onClose: () => void }

export function BookAppointmentModal({ isOpen, onClose }: BookModalProps) {
  const { user } = useAuth()
  const isDoctor = user?.Role === "Doctor" || (user as any)?.JobTitle === "Doctor"
  const doctorId = user?.EmployeeID || (user as any)?.id
  const doctorName = user?.EmployeeName || (user as any)?.name

  const [submitting, setSubmitting] = useState(false)
  const [patients, setPatients] = useState<any[]>([])
  const [doctors, setDoctors] = useState<any[]>([])

  const [selectedPatient, setSelectedPatient] = useState("")
  const [selectedDoctor, setSelectedDoctor] = useState("")
  const [selectedDept, setSelectedDept] = useState("")
  
  const dateRef = useRef<HTMLInputElement>(null)
  const timeRef = useRef<HTMLInputElement>(null)
  const notesRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (isOpen) {
      Promise.all([api.patients.getAll().catch(()=>[]), api.employees.getAll().catch(()=>[])]).then(([pats, emps]) => {
        setPatients(pats as any[])
        const docs = (emps as any[]).filter(e => e.Role === "Doctor" || e.JobTitle === "Doctor")
        setDoctors(docs)

        if (isDoctor && doctorId) {
          setSelectedDoctor(String(doctorId))
          setSelectedDept((user as any)?.Department || "General")
        }
      })
    }
  }, [isOpen, isDoctor, doctorId, user])

  const handleDoctorChange = (val: string) => {
    setSelectedDoctor(val)
    const doc = doctors.find(d => String(d.EmployeeID) === val)
    if (doc?.Department) setSelectedDept(doc.Department)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    
    const finalDoctorId = isDoctor ? doctorId : selectedDoctor;
    if (!selectedPatient || !finalDoctorId) {
      alert("Please select both a Patient and a Doctor.");
      setSubmitting(false); return;
    }

    try {
      // 🔥 EXACT API MATCH: date and time instead of appointmentDate / appointmentTime
      await api.appointments.create({
        patientId: Number(selectedPatient),
        doctorId: Number(finalDoctorId),
        date: dateRef.current?.value, 
        time: timeRef.current?.value, 
        department: selectedDept || "General",
        notes: notesRef.current?.value,
      })
      onClose()
    } catch (err: any) { alert("Booking failed: " + err.message) }
    setSubmitting(false)
  }

  const filteredDoctors = selectedDept && !isDoctor 
    ? doctors.filter(d => d.Department === selectedDept || !d.Department)
    : doctors;

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-white font-bold text-xl">Book New Appointment</h2>
        <button onClick={onClose} className="text-[#c8cce0] hover:text-white"><X className="w-6 h-6" /></button>
      </div>
      <div className="h-px bg-white/[0.08] mb-6" />
      <form className="space-y-5" onSubmit={handleSubmit}>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-[#c8cce0] text-sm mb-2">Select Patient</label>
            <select required value={selectedPatient} onChange={(e) => setSelectedPatient(e.target.value)} className="w-full px-4 py-3 rounded-[10px] text-white outline-none text-sm bg-[#162040]" style={inputStyle}>
              <option value="" disabled>Select a patient...</option>
              {patients.map(p => (<option key={p.PatientID} value={p.PatientID}>{p.PatientName}</option>))}
            </select>
          </div>
          <div>
            <label className="block text-[#c8cce0] text-sm mb-2">Department</label>
            <select required value={selectedDept} onChange={(e) => { setSelectedDept(e.target.value); setSelectedDoctor(""); }} disabled={isDoctor} className={`w-full px-4 py-3 rounded-[10px] text-white text-sm bg-[#162040] ${isDoctor ? "opacity-60 cursor-not-allowed" : "outline-none"}`} style={inputStyle}>
              <option value="" disabled>Select department...</option>
              <option value="Cardiology">Cardiology</option>
              <option value="Neurology">Neurology</option>
              <option value="Orthopedics">Orthopedics</option>
              <option value="General">General</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-[#c8cce0] text-sm mb-2">Assign Doctor</label>
          {isDoctor ? (
            <div className="w-full px-4 py-3 rounded-[10px] text-[#00ffdd] bg-white/5 border border-[#00ffdd]/30 text-sm font-medium cursor-not-allowed">
              Dr. {doctorName} (Locked)
            </div>
          ) : (
            <select required value={selectedDoctor} onChange={(e) => handleDoctorChange(e.target.value)} className="w-full px-4 py-3 rounded-[10px] text-white outline-none text-sm bg-[#162040]" style={inputStyle}>
              <option value="" disabled>Select a doctor...</option>
              {filteredDoctors.map(d => (<option key={d.EmployeeID} value={d.EmployeeID}>Dr. {d.EmployeeName}</option>))}
            </select>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-[#c8cce0] text-sm mb-2">Date</label><input required ref={dateRef} type="date" className="w-full px-4 py-3 rounded-[10px] text-white text-sm [color-scheme:dark]" style={inputStyle} /></div>
          <div><label className="block text-[#c8cce0] text-sm mb-2">Time</label><input required ref={timeRef} type="time" className="w-full px-4 py-3 rounded-[10px] text-white text-sm [color-scheme:dark]" style={inputStyle} /></div>
        </div>

        <div><label className="block text-[#c8cce0] text-sm mb-2">Notes</label><textarea ref={notesRef} rows={2} className="w-full px-4 py-3 rounded-[10px] text-white text-sm resize-none bg-transparent" style={inputStyle} /></div>
        <div className="flex items-center gap-4 pt-2">
          <button type="button" onClick={onClose} className="flex-1 px-6 py-3 rounded-[10px] text-white border border-white/30 hover:bg-white/10 font-medium">Cancel</button>
          <button type="submit" disabled={submitting} className="flex-1 px-6 py-3 rounded-[10px] text-white font-bold disabled:opacity-60" style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)" }}>
            {submitting ? "Booking…" : "Book Appointment"}
          </button>
        </div>
      </form>
    </ModalWrapper>
  )
}

// ─── Reschedule, Cancel & Flag Modals ──────────────────────────────────────

interface ActionModalProps { isOpen: boolean; onClose: () => void; appointment: Appointment | null }

export function RescheduleModal({ isOpen, onClose, appointment }: ActionModalProps) {
  const [submitting, setSubmitting] = useState(false)
  const dateRef = useRef<HTMLInputElement>(null); const timeRef = useRef<HTMLInputElement>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSubmitting(true)
    try {
      const numId = parseInt(appointment!.id.replace(/\D/g, ""))
      if (!isNaN(numId)) await api.appointments.update(numId, { date: dateRef.current?.value, time: timeRef.current?.value })
      onClose()
    } catch { /* ignore */ }
    setSubmitting(false)
  }

  if (!appointment) return null
  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose}>
      <h2 className="text-white font-bold text-xl mb-6">Reschedule Appointment</h2>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <input required ref={dateRef} type="date" className="w-full px-4 py-3 rounded-[10px] text-white [color-scheme:dark]" style={inputStyle} />
        <input required ref={timeRef} type="time" className="w-full px-4 py-3 rounded-[10px] text-white [color-scheme:dark]" style={inputStyle} />
        <div className="flex gap-4 pt-2">
          <button type="button" onClick={onClose} className="flex-1 py-3 text-white border border-white/30 rounded-[10px]">Cancel</button>
          <button type="submit" disabled={submitting} className="flex-1 py-3 text-white font-bold rounded-[10px]" style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)" }}>Save</button>
        </div>
      </form>
    </ModalWrapper>
  )
}

export function CancelModal({ isOpen, onClose, appointment }: ActionModalProps) {
  const [submitting, setSubmitting] = useState(false)
  
  const handleCancel = async () => {
    setSubmitting(true)
    try { 
      const numId = parseInt(appointment!.id.replace(/\D/g, ""))
      if (!isNaN(numId)) {
        // 🔥 ACTUAL DELETE: Wipes the appointment completely from the database!
        await api.appointments.delete(numId)
      }
      onClose()
      window.location.reload()
    } catch {}
    setSubmitting(false)
  }

  if (!appointment) return null
  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose} width="440px">
      <div className="text-center mb-6"><AlertTriangle className="w-16 h-16 text-[#ff6b8a] mx-auto mb-4" /><p className="text-white font-bold text-lg">Cancel this appointment?</p></div>
      <div className="flex flex-col gap-3">
        <button onClick={onClose} className="w-full py-3 text-white border border-white/30 rounded-[10px]">Keep It</button>
        <button onClick={handleCancel} disabled={submitting} className="w-full py-3 text-white font-bold rounded-[10px] bg-[#ff6b8a]">{submitting ? "..." : "Yes, Cancel"}</button>
      </div>
    </ModalWrapper>
  )
}

export function FlagModal({ isOpen, onClose, appointment }: ActionModalProps) {
  const [confirmed, setConfirmed] = useState(false); const [submitting, setSubmitting] = useState(false)
  const handleFlag = async () => {
    if (!confirmed) return; setSubmitting(true)
    try { 
      const numId = parseInt(appointment!.id.replace(/\D/g, ""))
      if (!isNaN(numId)) {
        await api.appointments.markForAdmission(numId) 
        // Also physically set to Pending to align with the Entertain Modal!
        await api.appointments.update(numId, { status: "Pending" })
      }
      onClose() 
    } catch {}
    setSubmitting(false)
  }
  if (!appointment) return null
  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose} width="460px">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[#ffab40] font-bold text-xl">Flag for Admission</h2>
        <button onClick={onClose} className="text-[#c8cce0] hover:text-white transition-colors"><X className="w-6 h-6" /></button>
      </div>
      <div className="h-px bg-white/[0.08] mb-6" />
      <div className="rounded-[12px] p-4 mb-6 flex items-start gap-3" style={{ backgroundColor: "rgba(255, 171, 64, 0.10)", border: "1px solid rgba(255, 171, 64, 0.20)" }}>
        <Flag className="w-5 h-5 text-[#ffab40] flex-shrink-0 mt-0.5" />
        <p className="text-[#c8cce0] text-sm">This will mark the patient as Pending Admission. The system will automatically update their status.</p>
      </div>
      <label className="flex items-start gap-3 mb-6 cursor-pointer">
        <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} className="mt-1 w-4 h-4 rounded border-white/30 bg-white/10 text-[#ffab40] focus:ring-[#ffab40]" />
        <span className="text-white text-sm">I confirm that admission is recommended for this patient</span>
      </label>
      <div className="flex items-center gap-4">
        <button type="button" onClick={onClose} className="flex-1 px-6 py-3 rounded-[10px] text-white border border-white/30 hover:bg-white/10 transition-colors font-medium">Cancel</button>
        <button type="button" onClick={handleFlag} disabled={!confirmed || submitting} className="flex-1 px-6 py-3 rounded-[10px] font-bold transition-all hover:scale-[1.02] disabled:opacity-50" style={{ backgroundColor: "#ffab40", color: "#0f1e4a", boxShadow: "0 0 20px rgba(255, 171, 64, 0.3)" }}>
          {submitting ? "Flagging…" : "Confirm Flag"}
        </button>
      </div>
    </ModalWrapper>
  )
}