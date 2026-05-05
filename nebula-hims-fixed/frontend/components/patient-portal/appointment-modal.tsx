"use client"

import { useState, useEffect } from "react"
import { X, Calendar as CalendarIcon, Clock, User } from "lucide-react"
import { useAuth } from "@/context/auth-context"
import api from "@/lib/api"

interface AppointmentModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

interface Doctor {
  EmployeeID: number
  EmployeeName: string
  Role?: string
}

export function AppointmentModal({ isOpen, onClose, onSuccess }: AppointmentModalProps) {
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [loadingDoctors, setLoadingDoctors] = useState(false)

  const [formData, setFormData] = useState({
    doctorId: "",
    date: "",
    time: "",
  })

  // Fetch real doctors from DB when modal opens
  useEffect(() => {
    if (!isOpen) return
    setLoadingDoctors(true)
    api.employees
      .getAll()
      .then((data) => {
        const all = data as Doctor[]
        setDoctors(all.filter((e) => e.Role?.toLowerCase() === "doctor"))
      })
      .catch(() => setDoctors([]))
      .finally(() => setLoadingDoctors(false))
  }, [isOpen])

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      await api.appointments.create({
        doctorId: Number(formData.doctorId),
        patientId: user?.PatientID,
        date: formData.date,
        time: formData.time + ":00", // ✅ "13:00" → "13:00:00" for SQL Server
      })

      onSuccess() // triggers refreshKey++ in page.tsx → re-fetches appointments
      onClose()
      setFormData({ doctorId: "", date: "", time: "" })
    } catch (err: any) {
      setError(err?.message || "Failed to book appointment. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-[500px] rounded-[20px] bg-[#0f1e4a] p-8 border border-white/10 shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-[#00ffdd]" />
            Book New Appointment
          </h2>
          <button onClick={onClose} className="text-white/50 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Doctor dropdown — real data from DB */}
          <div>
            <label className="flex items-center gap-2 text-sm text-[#c8cce0] mb-1">
              <User className="w-4 h-4" /> Select Doctor
            </label>
            {loadingDoctors ? (
              <div className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-[#c8cce0] text-sm">
                Loading doctors...
              </div>
            ) : (
              <select
                required
                value={formData.doctorId}
                onChange={(e) => setFormData({ ...formData, doctorId: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white outline-none focus:border-[#00ffdd]/50 appearance-none"
              >
                <option value="" className="bg-[#0f1e4a]">-- Choose a Doctor --</option>
                {doctors.length === 0 ? (
                  <option disabled className="bg-[#0f1e4a]">No doctors found in DB</option>
                ) : (
                  doctors.map((doc) => (
                    <option key={doc.EmployeeID} value={doc.EmployeeID} className="bg-[#0f1e4a]">
                      {doc.EmployeeName}
                    </option>
                  ))
                )}
              </select>
            )}
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-2 text-sm text-[#c8cce0] mb-1">
                <CalendarIcon className="w-4 h-4" /> Date
              </label>
              <input
                required
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white outline-none focus:border-[#00ffdd]/50"
                style={{ colorScheme: "dark" }}
              />
            </div>
            <div>
              <label className="flex items-center gap-2 text-sm text-[#c8cce0] mb-1">
                <Clock className="w-4 h-4" /> Time
              </label>
              <input
                required
                type="time"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white outline-none focus:border-[#00ffdd]/50"
                style={{ colorScheme: "dark" }}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 mt-8">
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
              className="px-5 py-2.5 rounded-lg text-white font-bold transition-all hover:scale-105 disabled:opacity-70"
              style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)" }}
            >
              {loading ? "Scheduling..." : "Confirm Booking"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}