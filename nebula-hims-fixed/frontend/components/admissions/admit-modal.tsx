"use client"

import { useEffect, useState } from "react"
import { X, Search } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import api from "@/lib/api"

interface AdmitModalProps {
  open: boolean
  onClose: () => void
  preselectedPatient?: string
}

interface ApiPatient { PatientID: number; PatientName: string; DepartmentName?: string }
interface ApiBed    { BedID: number; BedNumber: number; Status?: string; WardName?: string }
interface ApiEmployee { EmployeeID: number; EmployeeName: string; Role: string }

export function AdmitModal({ open, onClose, preselectedPatient }: AdmitModalProps) {
  const [pendingPatients, setPendingPatients] = useState<ApiPatient[]>([])
  const [availableBeds,   setAvailableBeds]   = useState<ApiBed[]>([])
  const [doctors,         setDoctors]         = useState<ApiEmployee[]>([])
  const [nurses,          setNurses]          = useState<ApiEmployee[]>([])

  const [selectedPatient, setSelectedPatient] = useState(preselectedPatient || "")
  const [selectedBed,     setSelectedBed]     = useState("")
  const [admissionDate,   setAdmissionDate]   = useState(new Date().toISOString().split("T")[0])
  const [vitals, setVitals] = useState({ bp: "", temperature: "", heartRate: "", bloodSugar: "" })
  const [notes,           setNotes]           = useState("")
  const [submitting,      setSubmitting]      = useState(false)

  useEffect(() => {
    if (!open) return
    setSelectedPatient(preselectedPatient || "")
    Promise.allSettled([
      api.admissions.getPending(),
      api.beds.getAll(),
      api.employees.getAll(),
    ]).then(([pendRes, bedRes, empRes]) => {
      if (pendRes.status === "fulfilled") setPendingPatients(pendRes.value as ApiPatient[])
      if (bedRes.status === "fulfilled") {
        const all = bedRes.value as ApiBed[]
        setAvailableBeds(all.filter((b) => b.Status?.toLowerCase() === "available" || !b.Status))
      }
      if (empRes.status === "fulfilled") {
        const all = empRes.value as ApiEmployee[]
        setDoctors(all.filter((e) => e.Role === "Doctor"))
        setNurses(all.filter((e) => e.Role === "Nurse"))
      }
    })
  }, [open, preselectedPatient])

  const handleSubmit = async () => {
    if (!selectedPatient || !selectedBed) return
    setSubmitting(true)
    try {
      // Extract numeric IDs
      const patientId = parseInt(selectedPatient.replace("PAT-", ""))
      const bedId     = parseInt(selectedBed)

      // Optionally record vitals first
      let vitalsId: number | undefined
      if (vitals.bp || vitals.temperature || vitals.heartRate || vitals.bloodSugar) {
        const vitalsRes = await api.vitals.create({
          patientId,
          bloodPressure: vitals.bp,
          temperature:   vitals.temperature ? parseFloat(vitals.temperature) : undefined,
          heartRate:     vitals.heartRate   ? parseInt(vitals.heartRate)    : undefined,
          bloodSugar:    vitals.bloodSugar  ? parseFloat(vitals.bloodSugar)  : undefined,
        }) as { vitalsId?: number }
        vitalsId = vitalsRes?.vitalsId
      }

      await api.admissions.admit({ patientId, bedId, vitalsId })
      onClose()
    } catch { /* ignore */ }
    setSubmitting(false)
  }

  const inputStyles =
    "w-full rounded-[10px] border border-white/15 bg-white/[0.08] px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#00ffdd]/50 focus:outline-none focus:ring-1 focus:ring-[#00ffdd]/30"
  const labelStyles = "mb-2 block text-sm text-[#c8cce0]"

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        showCloseButton={false}
        className="max-w-[580px] border border-white/15 bg-[#0f1e4a] p-9 backdrop-blur-[20px]"
        style={{ boxShadow: "0 0 40px rgba(155, 109, 255, 0.2)" }}
      >
        <DialogHeader className="flex-row items-center justify-between border-b border-white/[0.08] pb-4">
          <DialogTitle className="text-xl font-bold text-white">Admit Patient</DialogTitle>
          <button onClick={onClose} className="text-gray-400 transition-colors hover:text-white"><X className="h-5 w-5" /></button>
        </DialogHeader>

        <div className="mt-6 space-y-5">
          {/* Select Patient */}
          <div>
            <label className={labelStyles}>Select Patient</label>
            <Select value={selectedPatient} onValueChange={setSelectedPatient}>
              <SelectTrigger className={inputStyles}>
                <div className="flex items-center gap-2">
                  <Search className="h-4 w-4 text-white/40" />
                  <SelectValue placeholder="Search and select patient..." />
                </div>
              </SelectTrigger>
              <SelectContent className="border-white/15 bg-[#162040]">
                {pendingPatients.map((p) => (
                  <SelectItem key={p.PatientID} value={String(p.PatientID)} className="text-white hover:bg-white/10 focus:bg-white/10 focus:text-white">
                    {p.PatientName}{p.DepartmentName ? ` — ${p.DepartmentName}` : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Bed and Date Row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelStyles}>Assign Bed</label>
              <Select value={selectedBed} onValueChange={setSelectedBed}>
                <SelectTrigger className={inputStyles}>
                  <SelectValue placeholder="Select available bed..." />
                </SelectTrigger>
                <SelectContent className="border-white/15 bg-[#162040]">
                  {availableBeds.map((bed) => (
                    <SelectItem key={bed.BedID} value={String(bed.BedID)} className="text-white hover:bg-white/10 focus:bg-white/10 focus:text-white">
                      Bed #{bed.BedNumber}{bed.WardName ? ` — ${bed.WardName}` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className={labelStyles}>Admission Date</label>
              <input type="date" value={admissionDate} onChange={(e) => setAdmissionDate(e.target.value)} className={inputStyles} />
            </div>
          </div>

          {/* Vitals (optional) */}
          <div className="rounded-xl bg-white/[0.04] p-4">
            <label className="mb-3 block text-sm text-[#00ffdd]">Record Initial Vitals (Optional)</label>
            <div className="grid grid-cols-2 gap-3">
              <input type="text" placeholder="BP e.g. 120/80"      value={vitals.bp}          onChange={(e) => setVitals({ ...vitals, bp: e.target.value })}          className={`${inputStyles} py-2.5 text-xs`} />
              <input type="text" placeholder="Temp e.g. 37.2"      value={vitals.temperature} onChange={(e) => setVitals({ ...vitals, temperature: e.target.value })} className={`${inputStyles} py-2.5 text-xs`} />
              <input type="text" placeholder="Heart Rate e.g. 72"  value={vitals.heartRate}   onChange={(e) => setVitals({ ...vitals, heartRate: e.target.value })}   className={`${inputStyles} py-2.5 text-xs`} />
              <input type="text" placeholder="Sugar e.g. 95 mg/dL" value={vitals.bloodSugar}  onChange={(e) => setVitals({ ...vitals, bloodSugar: e.target.value })}  className={`${inputStyles} py-2.5 text-xs`} />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className={labelStyles}>Notes</label>
            <textarea rows={2} placeholder="Any notes for this admission..." value={notes} onChange={(e) => setNotes(e.target.value)} className={`${inputStyles} resize-none`} />
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={onClose} className="rounded-[10px] border border-white/30 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/10">Cancel</button>
            <button
              onClick={handleSubmit}
              disabled={!selectedPatient || !selectedBed || submitting}
              className="rounded-[10px] px-6 py-2.5 text-sm font-bold text-white transition-all hover:opacity-90 disabled:opacity-50"
              style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)", boxShadow: "0 0 20px rgba(155, 109, 255, 0.3)" }}
            >
              {submitting ? "Admitting…" : "Confirm Admission"}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
