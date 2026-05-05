"use client"

import { useEffect, useState } from "react"
import { X, ChevronRight } from "lucide-react"
import { useAuth } from "@/context/auth-context"
import api from "@/lib/api"

interface PrescriptionModalProps {
  isOpen: boolean
  onClose: () => void
}

interface Prescription {
  PrescriptionID?: number
  ConsultationID?: number
  Disease?: string
  MedicineName?: string
  Dose?: string
  Remarks?: string
  DoctorName?: string
  DepartmentName?: string
  Date?: string
}

export function PrescriptionModal({ isOpen, onClose }: PrescriptionModalProps) {
  const { user } = useAuth()
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<number | null>(null)

  useEffect(() => {
    const patientId = user?.PatientID as number | undefined
    if (!isOpen || !patientId) {
      setLoading(false)
      return
    }
    setLoading(true)
    api.queries
      .getPatientConsultations(patientId)
      .then((data) => setPrescriptions(data as Prescription[]))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [isOpen, user])

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    if (isOpen) {
      document.addEventListener("keydown", handleEsc)
      document.body.style.overflow = "hidden"
    }
    return () => {
      document.removeEventListener("keydown", handleEsc)
      document.body.style.overflow = ""
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  // Group by ConsultationID
  const grouped = prescriptions.reduce<Record<string, Prescription[]>>((acc, p) => {
    const key = String(p.ConsultationID ?? p.PrescriptionID ?? "misc")
    if (!acc[key]) acc[key] = []
    acc[key].push(p)
    return acc
  }, {})

  const groups = Object.entries(grouped)

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

      <div
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-[600px] p-8 max-h-[85vh] flex flex-col animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <X className="w-5 h-5 text-gray-500" />
        </button>

        <h2 className="text-2xl font-bold text-[#0f1e4a] mb-2">My Prescriptions</h2>
        <p className="text-gray-500 text-sm mb-6">Your consultation and prescription history</p>

        <div className="overflow-y-auto flex-1">
          {loading ? (
            <p className="text-center text-gray-400 py-8">Loading prescriptions…</p>
          ) : groups.length === 0 ? (
            <p className="text-center text-gray-400 py-8">No prescriptions found.</p>
          ) : (
            <div className="space-y-4">
              {groups.map(([key, items], idx) => {
                const first = items[0]
                const isOpen = selected === idx
                return (
                  <div
                    key={key}
                    className="border border-gray-100 rounded-xl overflow-hidden"
                  >
                    <button
                      className="w-full flex items-center justify-between p-5 text-left hover:bg-gray-50 transition-colors"
                      onClick={() => setSelected(isOpen ? null : idx)}
                    >
                      <div>
                        <p className="font-semibold text-[#0f1e4a] text-sm">
                          {first.DoctorName || "Unknown Doctor"}
                          {first.DepartmentName ? ` — ${first.DepartmentName}` : ""}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {first.Disease || "Consultation"}
                          {first.Date ? ` · ${new Date(first.Date).toLocaleDateString("en-PK")}` : ""}
                        </p>
                      </div>
                      <ChevronRight
                        className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? "rotate-90" : ""}`}
                      />
                    </button>

                    {isOpen && (
                      <div className="px-5 pb-5 bg-gray-50 border-t border-gray-100">
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mt-4 mb-3">
                          Medicines
                        </p>
                        <div className="space-y-2">
                          {items.map((item, i) => (
                            <div
                              key={i}
                              className="flex items-start justify-between p-3 bg-white rounded-lg"
                            >
                              <div>
                                <p className="text-sm font-medium text-[#0f1e4a]">
                                  {item.MedicineName || "—"}
                                </p>
                                {item.Dose && (
                                  <p className="text-xs text-gray-500">{item.Dose}</p>
                                )}
                              </div>
                              {item.Remarks && (
                                <span className="text-xs text-[#9b6dff] ml-4">{item.Remarks}</span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <div className="flex justify-end mt-6">
          <button
            onClick={onClose}
            className="px-6 py-3 rounded-lg border border-gray-200 text-gray-600 font-medium hover:bg-gray-50 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
