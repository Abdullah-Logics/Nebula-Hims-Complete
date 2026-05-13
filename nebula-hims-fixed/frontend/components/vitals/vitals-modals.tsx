"use client"

import { useState, useEffect } from "react"
import { X, Info, AlertTriangle, Copy, Pencil } from "lucide-react"
import { Dialog, DialogContent, DialogOverlay, DialogPortal, DialogTitle } from "@/components/ui/dialog"
import type { VitalRecord } from "./vitals-table"
import { getBPStatus, getTempStatus, getHRStatus, getBSStatus } from "./vitals-table"
import { Heart, Thermometer, Activity, Droplet, Scale, Ruler } from "lucide-react"
import { useAuth } from "@/context/auth-context"
import api from "@/lib/api"

interface RecordVitalsModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (data: Partial<VitalRecord>) => void
}

function getInputStatus(type: "bp" | "temp" | "hr" | "bs", value: number): { label: string; color: string; bg: string } | null {
  if (!value || isNaN(value)) return null
  switch (type) {
    case "bp": return getBPStatus(value)
    case "temp": return getTempStatus(value)
    case "hr": return getHRStatus(value)
    case "bs": return getBSStatus(value)
  }
}

// 🐛 PREVENTS THE "OBJECT AS REACT CHILD" CRASH
function InputWithStatus({
  label,
  placeholder,
  value,
  onChange,
  type,
}: {
  label: string
  placeholder: string
  value: string
  onChange: (v: string) => void
  type?: "bp" | "temp" | "hr" | "bs"
}) {
  const status = type && value ? getInputStatus(type, parseFloat(value)) : null

  return (
    <div className="flex-1 w-full">
      <label className="block text-[#c8cce0] text-sm mb-2">{label}</label>
      <div className="relative">
        <input
          type="number"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-4 py-2.5 rounded-lg bg-white/[0.08] border border-white/15 text-white placeholder:text-[#c8cce0]/50 text-sm focus:outline-none focus:border-[#00ffdd]/50"
        />
        {status && (
          <span
            className="absolute right-3 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded-full text-[10px] font-medium"
            style={{ color: status.color, backgroundColor: status.bg }}
          >
            {/* Explicitly passing just the string label */}
            {String(status.label)} 
          </span>
        )}
      </div>
    </div>
  )
}

export function RecordVitalsModal({ isOpen, onClose, onSave }: RecordVitalsModalProps) {
  const { user } = useAuth();
  
  const [patients, setPatients] = useState<any[]>([])
  const [medicalStaff, setMedicalStaff] = useState<any[]>([])

  const [formData, setFormData] = useState({
    patientId: "",
    recordedBy: user?.EmployeeName || "",
    date: new Date().toISOString().split("T")[0],
    time: new Date().toTimeString().slice(0, 5),
    systolic: "",
    diastolic: "",
    heartRate: "",
    temperature: "",
    bloodSugar: "",
    weight: "",
    height: "",
  })

  useEffect(() => {
    if (isOpen) {
      Promise.allSettled([api.patients.getAll(), api.employees.getAll()]).then(([pRes, eRes]) => {
        if (pRes.status === "fulfilled") setPatients(pRes.value as any[])
        if (eRes.status === "fulfilled") {
          const allStaff = eRes.value as any[]
          setMedicalStaff(allStaff.filter(s => s.Role === "Doctor" || s.Role === "Nurse"))
        }
      })
    }
  }, [isOpen])

  const handleSave = () => {
    const selectedPatient = patients.find(p => p.PatientID.toString() === formData.patientId)

    onSave({
      patientId: formData.patientId,
      patientName: selectedPatient ? selectedPatient.PatientName : "Unknown Patient",
      recordedBy: formData.recordedBy,
      bloodPressure: {
        systolic: parseInt(formData.systolic) || 0,
        diastolic: parseInt(formData.diastolic) || 0,
      },
      heartRate: parseInt(formData.heartRate) || 0,
      temperature: parseFloat(formData.temperature) || 0,
      bloodSugar: parseInt(formData.bloodSugar) || 0,
      weight: parseInt(formData.weight) || 0,
      height: parseInt(formData.height) || 0,
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogPortal>
        <DialogOverlay className="bg-black/70 backdrop-blur-sm" />
        <DialogContent
          showCloseButton={false}
          className="w-[95vw] max-w-[580px] max-h-[90vh] overflow-y-auto bg-[#0f1e4a] border border-white/15 rounded-[20px] p-5 sm:p-9"
          style={{ boxShadow: "0 0 40px rgba(0,255,221,0.15)" }}
        >
          {/* 🐛 PREVENTS THE DIALOGTITLE CRASH */}
          <div className="flex items-center justify-between mb-4">
            <DialogTitle className="text-white font-bold text-xl">Record New Vitals</DialogTitle>
            <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-lg transition-colors shrink-0">
              <X className="w-5 h-5 text-white" />
            </button>
          </div>
          <div className="h-px bg-white/[0.08] mb-6" />

          {/* Form */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 w-full">
                <label className="block text-[#c8cce0] text-sm mb-2">Select Patient <span className="text-red-400">*</span></label>
                <select
                  required
                  value={formData.patientId}
                  onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-white/[0.08] border border-white/15 text-white text-sm focus:outline-none focus:border-[#00ffdd]/50 appearance-none"
                >
                  <option value="" className="bg-[#0f1e4a]">-- Select a Patient --</option>
                  {patients.map((p) => (
                    <option key={p.PatientID} value={p.PatientID} className="bg-[#0f1e4a]">
                      {p.PatientName} (ID: P-{p.PatientID})
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex-1 w-full">
                <label className="block text-[#c8cce0] text-sm mb-2">Recorded By (Staff)</label>
                <select
                  value={formData.recordedBy}
                  onChange={(e) => setFormData({ ...formData, recordedBy: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-white/[0.08] border border-white/15 text-white text-sm focus:outline-none focus:border-[#00ffdd]/50 appearance-none"
                >
                  <option value="" className="bg-[#0f1e4a]">-- Select Medical Staff --</option>
                  {medicalStaff.map((staff) => (
                    <option key={staff.EmployeeID} value={staff.EmployeeName} className="bg-[#0f1e4a]">
                      {staff.EmployeeName} ({staff.Role})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 w-full">
                <label className="block text-[#c8cce0] text-sm mb-2">Recording Date</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-white/[0.08] border border-white/15 text-white text-sm focus:outline-none focus:border-[#00ffdd]/50 [color-scheme:dark]"
                />
              </div>
              <div className="flex-1 w-full">
                <label className="block text-[#c8cce0] text-sm mb-2">Recording Time</label>
                <input
                  type="time"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-white/[0.08] border border-white/15 text-white text-sm focus:outline-none focus:border-[#00ffdd]/50 [color-scheme:dark]"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <InputWithStatus label="Systolic BP" placeholder="e.g. 120" value={formData.systolic} onChange={(v) => setFormData({ ...formData, systolic: v })} type="bp" />
              <InputWithStatus label="Diastolic BP" placeholder="e.g. 80" value={formData.diastolic} onChange={(v) => setFormData({ ...formData, diastolic: v })} />
              <InputWithStatus label="Heart Rate" placeholder="e.g. 72" value={formData.heartRate} onChange={(v) => setFormData({ ...formData, heartRate: v })} type="hr" />
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <InputWithStatus label="Temperature (°C)" placeholder="e.g. 37.0" value={formData.temperature} onChange={(v) => setFormData({ ...formData, temperature: v })} type="temp" />
              <InputWithStatus label="Blood Sugar (mg/dL)" placeholder="e.g. 95" value={formData.bloodSugar} onChange={(v) => setFormData({ ...formData, bloodSugar: v })} type="bs" />
              <InputWithStatus label="Weight (kg)" placeholder="e.g. 70" value={formData.weight} onChange={(v) => setFormData({ ...formData, weight: v })} />
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 w-full sm:max-w-[33%]">
                <label className="block text-[#c8cce0] text-sm mb-2">Height (cm)</label>
                <input
                  type="number"
                  placeholder="e.g. 170"
                  value={formData.height}
                  onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-white/[0.08] border border-white/15 text-white text-sm focus:outline-none focus:border-[#00ffdd]/50"
                />
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-start gap-3 bg-white/[0.04] rounded-lg p-3">
            <Info className="w-4 h-4 text-[#00ffdd] mt-0.5 shrink-0" />
            <p className="text-[#c8cce0] text-sm">The VitalsID generated will be available to link with Admissions and Bed assignments.</p>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button onClick={onClose} className="px-5 py-2.5 rounded-lg border border-white/20 text-white text-sm hover:bg-white/10">Cancel</button>
            <button onClick={handleSave} className="px-5 py-2.5 rounded-lg text-white text-sm font-bold" style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)" }}>Save Vitals</button>
          </div>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  )
}

function StatusBadge({ label, color, bg }: { label: string; color: string; bg: string }) {
  return (
    <span className="px-2 py-0.5 rounded-full text-[10px] font-medium" style={{ color, backgroundColor: bg }}>
      {String(label)}
    </span>
  )
}

export function ViewVitalsModal({ isOpen, onClose, record, onEdit }: { isOpen: boolean; onClose: () => void; record: VitalRecord | null; onEdit: () => void }) {
  if (!record) return null

  const bpStatus = getBPStatus(record.bloodPressure.systolic)
  const tempStatus = getTempStatus(record.temperature)
  const hrStatus = getHRStatus(record.heartRate)
  const bsStatus = getBSStatus(record.bloodSugar)

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogPortal>
        <DialogOverlay className="bg-black/70 backdrop-blur-sm" />
        <DialogContent
          showCloseButton={false}
          className="w-[95vw] max-w-[560px] max-h-[90vh] overflow-y-auto bg-[#0f1e4a] border border-white/15 rounded-[20px] p-5 sm:p-9"
        >
          <div className="flex items-center justify-between mb-4">
            <DialogTitle className="text-white font-bold text-xl">Vitals Details</DialogTitle>
            <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-lg transition-colors shrink-0">
              <X className="w-5 h-5 text-white" />
            </button>
          </div>

          <div className="bg-white/[0.06] rounded-xl p-4 mb-6">
            <div className="flex justify-between items-center gap-4">
              <div>
                <p className="text-white font-bold text-sm sm:text-base">{record.patientName}</p>
                <p className="text-[#00ffdd] text-xs sm:text-sm">{record.patientId}</p>
              </div>
              <div className="text-right">
                <p className="text-white font-bold text-sm sm:text-base">{record.recordedBy}</p>
                <p className="text-[#00ffdd] text-xs sm:text-sm">{record.recordedDate}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            <div className="bg-white/[0.05] rounded-lg p-4 flex items-center justify-between">
              <div className="flex items-center gap-3"><Heart className="w-5 h-5 text-[#00ffdd]" /><div><p className="text-[#c8cce0] text-xs">Blood Pressure</p><p className="text-white font-bold text-sm sm:text-base">{record.bloodPressure.systolic}/{record.bloodPressure.diastolic} mmHg</p></div></div><StatusBadge {...bpStatus} />
            </div>
            <div className="bg-white/[0.05] rounded-lg p-4 flex items-center justify-between">
              <div className="flex items-center gap-3"><Thermometer className="w-5 h-5 text-[#ffab40]" /><div><p className="text-[#c8cce0] text-xs">Temperature</p><p className="text-white font-bold text-sm sm:text-base">{record.temperature.toFixed(1)}°C</p></div></div><StatusBadge {...tempStatus} />
            </div>
            <div className="bg-white/[0.05] rounded-lg p-4 flex items-center justify-between">
              <div className="flex items-center gap-3"><Activity className="w-5 h-5 text-[#00e676]" /><div><p className="text-[#c8cce0] text-xs">Heart Rate</p><p className="text-white font-bold text-sm sm:text-base">{record.heartRate} bpm</p></div></div><StatusBadge {...hrStatus} />
            </div>
            <div className="bg-white/[0.05] rounded-lg p-4 flex items-center justify-between">
              <div className="flex items-center gap-3"><Droplet className="w-5 h-5 text-[#b388ff]" /><div><p className="text-[#c8cce0] text-xs">Blood Sugar</p><p className="text-white font-bold text-sm sm:text-base">{record.bloodSugar} mg/dL</p></div></div><StatusBadge {...bsStatus} />
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button onClick={onClose} className="px-5 py-2.5 rounded-lg border border-white/20 text-white text-sm hover:bg-white/10">Close</button>
            <button onClick={onEdit} className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-white text-sm font-bold" style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)" }}><Pencil className="w-4 h-4" />Edit Vitals</button>
          </div>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  )
}

export function EditVitalsModal({ isOpen, onClose, record, onSave }: { isOpen: boolean; onClose: () => void; record: VitalRecord | null; onSave: (data: Partial<VitalRecord>) => void }) {
  const [formData, setFormData] = useState({ systolic: "", diastolic: "", heartRate: "", temperature: "", bloodSugar: "", weight: "", height: "" })

  useEffect(() => {
    if (record) {
      setFormData({
        systolic: record.bloodPressure.systolic.toString(), diastolic: record.bloodPressure.diastolic.toString(), heartRate: record.heartRate.toString(), temperature: record.temperature.toString(), bloodSugar: record.bloodSugar.toString(), weight: record.weight.toString(), height: record.height.toString()
      })
    }
  }, [record])

  if (!record) return null

  const handleSave = () => {
    onSave({
      bloodPressure: { systolic: parseInt(formData.systolic) || 0, diastolic: parseInt(formData.diastolic) || 0 }, heartRate: parseInt(formData.heartRate) || 0, temperature: parseFloat(formData.temperature) || 0, bloodSugar: parseInt(formData.bloodSugar) || 0, weight: parseInt(formData.weight) || 0, height: parseInt(formData.height) || 0,
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogPortal>
        <DialogOverlay className="bg-black/70 backdrop-blur-sm" />
        <DialogContent showCloseButton={false} className="w-[95vw] max-w-[560px] max-h-[90vh] overflow-y-auto bg-[#0f1e4a] border border-white/15 rounded-[20px] p-5 sm:p-9">
          <div className="flex items-center justify-between mb-4">
            <DialogTitle className="text-white font-bold text-xl">Edit Vitals</DialogTitle>
            <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-lg"><X className="w-5 h-5 text-white" /></button>
          </div>
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <InputWithStatus label="Systolic BP" placeholder="e.g. 120" value={formData.systolic} onChange={(v) => setFormData({ ...formData, systolic: v })} type="bp" />
              <InputWithStatus label="Diastolic BP" placeholder="e.g. 80" value={formData.diastolic} onChange={(v) => setFormData({ ...formData, diastolic: v })} />
              <InputWithStatus label="Heart Rate" placeholder="e.g. 72" value={formData.heartRate} onChange={(v) => setFormData({ ...formData, heartRate: v })} type="hr" />
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <InputWithStatus label="Temperature (°C)" placeholder="e.g. 37.0" value={formData.temperature} onChange={(v) => setFormData({ ...formData, temperature: v })} type="temp" />
              <InputWithStatus label="Blood Sugar" placeholder="e.g. 95" value={formData.bloodSugar} onChange={(v) => setFormData({ ...formData, bloodSugar: v })} type="bs" />
              <InputWithStatus label="Weight (kg)" placeholder="e.g. 70" value={formData.weight} onChange={(v) => setFormData({ ...formData, weight: v })} />
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <button onClick={onClose} className="px-5 py-2.5 rounded-lg border border-white/20 text-white text-sm hover:bg-white/10">Cancel</button>
            <button onClick={handleSave} className="px-5 py-2.5 rounded-lg text-white text-sm font-bold" style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)" }}>Save Changes</button>
          </div>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  )
}

export function DeleteVitalsModal({ isOpen, onClose, record, onDelete }: { isOpen: boolean; onClose: () => void; record: VitalRecord | null; onDelete: () => void }) {
  if (!record) return null
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogPortal>
        <DialogOverlay className="bg-black/70 backdrop-blur-sm" />
        <DialogContent showCloseButton={false} className="w-[95vw] max-w-[420px] max-h-[90vh] overflow-y-auto bg-[#0f1e4a] border border-white/15 rounded-[20px] p-5 sm:p-9">
          <div className="flex items-center justify-between mb-6">
            <DialogTitle className="text-[#ff6b8a] font-bold text-xl">Delete Vitals Record</DialogTitle>
            <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-lg"><X className="w-5 h-5 text-white" /></button>
          </div>
          <p className="text-white font-bold text-center mb-4">This will permanently delete this vitals record.</p>
          <div className="space-y-3">
            <button onClick={onClose} className="w-full px-6 py-2.5 rounded-lg border border-white/20 text-white text-sm font-medium hover:bg-white/10 transition-colors">Cancel</button>
            <button onClick={() => { onDelete(); onClose(); }} className="w-full px-6 py-2.5 rounded-lg bg-[#ff6b8a] text-[#0f1e4a] text-sm font-bold transition-all hover:bg-[#ff8aa0]">Yes, Delete Record</button>
          </div>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  )
}