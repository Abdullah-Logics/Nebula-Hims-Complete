"use client"

import { useState, useRef } from "react"
import { X, AlertTriangle, Flag } from "lucide-react"
import type { Appointment } from "./appointments-table"
import api from "@/lib/api"

interface ModalWrapperProps {
  isOpen: boolean
  onClose: () => void
  children: React.ReactNode
  width?: string
}

function ModalWrapper({ isOpen, onClose, children, width = "560px" }: ModalWrapperProps) {
  if (!isOpen) return null
  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.7)" }}
      onClick={onClose}
    >
      <div
        className="relative rounded-[20px] p-9"
        style={{
          backgroundColor: "#0f1e4a",
          border: "1px solid rgba(255, 255, 255, 0.15)",
          backdropFilter: "blur(20px)",
          boxShadow: "0 0 40px rgba(155, 109, 255, 0.2)",
          width,
          maxHeight: "90vh",
          overflowY: "auto",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  )
}

const inputStyle = {
  backgroundColor: "rgba(255, 255, 255, 0.08)",
  border: "1px solid rgba(255, 255, 255, 0.15)",
}

// ─── Book Appointment Modal ────────────────────────────────────────────────────

interface BookModalProps {
  isOpen: boolean
  onClose: () => void
}

export function BookAppointmentModal({ isOpen, onClose }: BookModalProps) {
  const [submitting, setSubmitting] = useState(false)
  const patientRef  = useRef<HTMLInputElement>(null)
  const doctorRef   = useRef<HTMLInputElement>(null)
  const dateRef     = useRef<HTMLInputElement>(null)
  const timeRef     = useRef<HTMLInputElement>(null)
  const deptRef     = useRef<HTMLSelectElement>(null)
  const notesRef    = useRef<HTMLTextAreaElement>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await api.appointments.create({
        patientName: patientRef.current?.value,
        doctorName: doctorRef.current?.value,
        appointmentDate: dateRef.current?.value,
        appointmentTime: timeRef.current?.value,
        department: deptRef.current?.value,
        notes: notesRef.current?.value,
      })
      onClose()
    } catch { /* ignore */ }
    setSubmitting(false)
  }

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-white font-bold text-xl">Book New Appointment</h2>
        <button onClick={onClose} className="text-[#c8cce0] hover:text-white transition-colors">
          <X className="w-6 h-6" />
        </button>
      </div>
      <div className="h-px bg-white/[0.08] mb-6" />
      <form className="space-y-5" onSubmit={handleSubmit}>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-[#c8cce0] text-sm mb-2">Select Patient</label>
            <input ref={patientRef} type="text" placeholder="Search patient name..." className="w-full px-4 py-3 rounded-[10px] text-white placeholder-[#c8cce0] outline-none focus:ring-1 focus:ring-[#00ffdd] text-sm" style={inputStyle} />
          </div>
          <div>
            <label className="block text-[#c8cce0] text-sm mb-2">Select Doctor</label>
            <input ref={doctorRef} type="text" placeholder="Search doctor name..." className="w-full px-4 py-3 rounded-[10px] text-white placeholder-[#c8cce0] outline-none focus:ring-1 focus:ring-[#00ffdd] text-sm" style={inputStyle} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-[#c8cce0] text-sm mb-2">Appointment Date</label>
            <input ref={dateRef} type="date" className="w-full px-4 py-3 rounded-[10px] text-white outline-none focus:ring-1 focus:ring-[#00ffdd] text-sm [color-scheme:dark]" style={inputStyle} />
          </div>
          <div>
            <label className="block text-[#c8cce0] text-sm mb-2">Appointment Time</label>
            <input ref={timeRef} type="time" className="w-full px-4 py-3 rounded-[10px] text-white outline-none focus:ring-1 focus:ring-[#00ffdd] text-sm [color-scheme:dark]" style={inputStyle} />
          </div>
        </div>
        <div>
          <label className="block text-[#c8cce0] text-sm mb-2">Department</label>
          <select ref={deptRef} className="w-full px-4 py-3 rounded-[10px] text-white outline-none cursor-pointer focus:ring-1 focus:ring-[#00ffdd] text-sm" style={inputStyle}>
            <option value="">Select department...</option>
            <option value="Cardiology">Cardiology</option>
            <option value="Neurology">Neurology</option>
            <option value="Orthopedics">Orthopedics</option>
            <option value="Oncology">Oncology</option>
            <option value="General">General</option>
            <option value="Pediatrics">Pediatrics</option>
          </select>
        </div>
        <div>
          <label className="block text-[#c8cce0] text-sm mb-2">Notes</label>
          <textarea ref={notesRef} rows={3} placeholder="Any additional notes..." className="w-full px-4 py-3 rounded-[10px] text-white placeholder-[#c8cce0] outline-none focus:ring-1 focus:ring-[#00ffdd] text-sm resize-none" style={inputStyle} />
        </div>
        <div className="flex items-center gap-4 pt-2">
          <button type="button" onClick={onClose} className="flex-1 px-6 py-3 rounded-[10px] text-white border border-white/30 hover:bg-white/10 transition-colors font-medium">
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="flex-1 px-6 py-3 rounded-[10px] text-white font-bold transition-all hover:scale-[1.02] hover:shadow-lg disabled:opacity-60" style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)", boxShadow: "0 0 20px rgba(155, 109, 255, 0.3)" }}>
            {submitting ? "Booking…" : "Book Appointment"}
          </button>
        </div>
      </form>
    </ModalWrapper>
  )
}

// ─── Reschedule Modal ─────────────────────────────────────────────────────────

interface RescheduleModalProps {
  isOpen: boolean
  onClose: () => void
  appointment: Appointment | null
}

export function RescheduleModal({ isOpen, onClose, appointment }: RescheduleModalProps) {
  const [submitting, setSubmitting] = useState(false)
  const dateRef   = useRef<HTMLInputElement>(null)
  const timeRef   = useRef<HTMLInputElement>(null)
  const doctorRef = useRef<HTMLInputElement>(null)
  const reasonRef = useRef<HTMLTextAreaElement>(null)

  if (!appointment) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const numId = parseInt(appointment.id.replace("APT-", ""))
      await api.appointments.update(numId, {
        appointmentDate: dateRef.current?.value,
        appointmentTime: timeRef.current?.value,
        doctorName: doctorRef.current?.value || undefined,
        notes: reasonRef.current?.value,
      })
      onClose()
    } catch { /* ignore */ }
    setSubmitting(false)
  }

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-white font-bold text-xl">Reschedule Appointment</h2>
        <button onClick={onClose} className="text-[#c8cce0] hover:text-white transition-colors"><X className="w-6 h-6" /></button>
      </div>
      <div className="h-px bg-white/[0.08] mb-6" />
      <div className="rounded-[10px] p-4 mb-6" style={{ backgroundColor: "rgba(255, 255, 255, 0.06)" }}>
        <div className="grid grid-cols-2 gap-4">
          <div><p className="text-[#c8cce0] text-xs mb-1">Patient Name</p><p className="text-white font-medium">{appointment.patientName}</p></div>
          <div><p className="text-[#c8cce0] text-xs mb-1">Current Doctor</p><p className="text-white font-medium">{appointment.doctor}</p></div>
          <div><p className="text-[#c8cce0] text-xs mb-1">Current Date</p><p className="text-white font-medium">{appointment.date}</p></div>
          <div><p className="text-[#c8cce0] text-xs mb-1">Current Time</p><p className="text-white font-medium">{appointment.time}</p></div>
        </div>
      </div>
      <form className="space-y-5" onSubmit={handleSubmit}>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-[#c8cce0] text-sm mb-2">New Date</label><input ref={dateRef} type="date" className="w-full px-4 py-3 rounded-[10px] text-white outline-none focus:ring-1 focus:ring-[#00ffdd] text-sm [color-scheme:dark]" style={inputStyle} /></div>
          <div><label className="block text-[#c8cce0] text-sm mb-2">New Time</label><input ref={timeRef} type="time" className="w-full px-4 py-3 rounded-[10px] text-white outline-none focus:ring-1 focus:ring-[#00ffdd] text-sm [color-scheme:dark]" style={inputStyle} /></div>
        </div>
        <div><label className="block text-[#c8cce0] text-sm mb-2">Reassign Doctor (Optional)</label><input ref={doctorRef} type="text" placeholder="Search doctor name..." className="w-full px-4 py-3 rounded-[10px] text-white placeholder-[#c8cce0] outline-none focus:ring-1 focus:ring-[#00ffdd] text-sm" style={inputStyle} /></div>
        <div><label className="block text-[#c8cce0] text-sm mb-2">Reason for Rescheduling</label><textarea ref={reasonRef} rows={2} placeholder="Enter reason..." className="w-full px-4 py-3 rounded-[10px] text-white placeholder-[#c8cce0] outline-none focus:ring-1 focus:ring-[#00ffdd] text-sm resize-none" style={inputStyle} /></div>
        <div className="flex items-center gap-4 pt-2">
          <button type="button" onClick={onClose} className="flex-1 px-6 py-3 rounded-[10px] text-white border border-white/30 hover:bg-white/10 transition-colors font-medium">Cancel</button>
          <button type="submit" disabled={submitting} className="flex-1 px-6 py-3 rounded-[10px] text-white font-bold transition-all hover:scale-[1.02] hover:shadow-lg disabled:opacity-60" style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)", boxShadow: "0 0 20px rgba(155, 109, 255, 0.3)" }}>
            {submitting ? "Saving…" : "Confirm Reschedule"}
          </button>
        </div>
      </form>
    </ModalWrapper>
  )
}

// ─── Cancel Modal ─────────────────────────────────────────────────────────────

interface CancelModalProps {
  isOpen: boolean
  onClose: () => void
  appointment: Appointment | null
}

export function CancelModal({ isOpen, onClose, appointment }: CancelModalProps) {
  const [submitting, setSubmitting] = useState(false)
  const reasonRef = useRef<HTMLTextAreaElement>(null)

  if (!appointment) return null

  const handleCancel = async () => {
    setSubmitting(true)
    try {
      const numId = parseInt(appointment.id.replace("APT-", ""))
      await api.appointments.update(numId, { status: "Cancelled", notes: reasonRef.current?.value })
      onClose()
    } catch { /* ignore */ }
    setSubmitting(false)
  }

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose} width="440px">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-white font-bold text-xl">Cancel Appointment</h2>
        <button onClick={onClose} className="text-[#c8cce0] hover:text-white transition-colors"><X className="w-6 h-6" /></button>
      </div>
      <div className="h-px bg-white/[0.08] mb-6" />
      <div className="text-center mb-6">
        <AlertTriangle className="w-16 h-16 text-[#ffab40] mx-auto mb-4" />
        <p className="text-white font-bold text-lg mb-3">Are you sure you want to cancel this appointment?</p>
        <div className="inline-block px-4 py-2 rounded-full" style={{ backgroundColor: "rgba(255, 255, 255, 0.06)" }}>
          <span className="text-[#c8cce0] text-sm">{appointment.patientName} — {appointment.date} at {appointment.time}</span>
        </div>
      </div>
      <div className="mb-6">
        <label className="block text-[#c8cce0] text-sm mb-2">Reason for Cancellation</label>
        <textarea ref={reasonRef} rows={2} placeholder="Enter reason..." className="w-full px-4 py-3 rounded-[10px] text-white placeholder-[#c8cce0] outline-none focus:ring-1 focus:ring-[#00ffdd] text-sm resize-none" style={inputStyle} />
      </div>
      <div className="flex flex-col gap-3">
        <button type="button" onClick={onClose} className="w-full px-6 py-3 rounded-[10px] text-white border border-white/30 hover:bg-white/10 transition-colors font-medium">Keep Appointment</button>
        <button type="button" onClick={handleCancel} disabled={submitting} className="w-full px-6 py-3 rounded-[10px] text-white font-bold transition-all hover:scale-[1.02] disabled:opacity-60" style={{ backgroundColor: "#ff6b8a" }}>
          {submitting ? "Cancelling…" : "Yes, Cancel"}
        </button>
      </div>
    </ModalWrapper>
  )
}

// ─── Flag for Admission Modal ─────────────────────────────────────────────────

interface FlagModalProps {
  isOpen: boolean
  onClose: () => void
  appointment: Appointment | null
}

export function FlagModal({ isOpen, onClose, appointment }: FlagModalProps) {
  const [confirmed, setConfirmed] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  if (!appointment) return null

  const handleFlag = async () => {
    if (!confirmed) return
    setSubmitting(true)
    try {
      const numId = parseInt(appointment.id.replace("APT-", ""))
      await api.appointments.markForAdmission(numId)
      onClose()
    } catch { /* ignore */ }
    setSubmitting(false)
  }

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
      <div className="rounded-[10px] p-4 mb-6" style={{ backgroundColor: "rgba(255, 255, 255, 0.06)" }}>
        <div className="space-y-3">
          <div className="flex justify-between"><span className="text-[#c8cce0] text-sm">Patient Name</span><span className="text-white font-medium">{appointment.patientName}</span></div>
          <div className="flex justify-between"><span className="text-[#c8cce0] text-sm">Doctor</span><span className="text-white font-medium">{appointment.doctor}</span></div>
          <div className="flex justify-between"><span className="text-[#c8cce0] text-sm">Date</span><span className="text-white font-medium">{appointment.date}</span></div>
        </div>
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
