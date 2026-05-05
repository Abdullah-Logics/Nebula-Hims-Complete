"use client"

import { useState, useEffect } from "react"
import { X, Info, AlertTriangle, Copy, Pencil } from "lucide-react"
import { Dialog, DialogContent, DialogOverlay, DialogPortal } from "@/components/ui/dialog"
import type { VitalRecord } from "./vitals-table"
import { getBPStatus, getTempStatus, getHRStatus, getBSStatus } from "./vitals-table"
import { Heart, Thermometer, Activity, Droplet, Scale, Ruler } from "lucide-react"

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
    <div className="flex-1">
      <label className="block text-[#c8cce0] text-sm mb-2">{label}</label>
      <div className="relative">
        <input
          type="number"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-4 py-2.5 rounded-lg bg-white/[0.08] border border-white/15 text-white placeholder:text-[#c8cce0]/50 text-sm focus:outline-none focus:border-[#00ffdd]/50 focus:shadow-[0_0_10px_rgba(0,255,221,0.2)]"
        />
        {status && (
          <span
            className="absolute right-3 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded-full text-[10px] font-medium"
            style={{ color: status.color, backgroundColor: status.bg }}
          >
            {status.label}
          </span>
        )}
      </div>
    </div>
  )
}

export function RecordVitalsModal({ isOpen, onClose, onSave }: RecordVitalsModalProps) {
  const [formData, setFormData] = useState({
    patient: "",
    recordedBy: "",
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

  const handleSave = () => {
    onSave({
      patientName: formData.patient,
      bloodPressure: {
        systolic: parseInt(formData.systolic),
        diastolic: parseInt(formData.diastolic),
      },
      heartRate: parseInt(formData.heartRate),
      temperature: parseFloat(formData.temperature),
      bloodSugar: parseInt(formData.bloodSugar),
      weight: parseInt(formData.weight),
      height: parseInt(formData.height),
    })
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogPortal>
        <DialogOverlay className="bg-black/70" />
        <DialogContent
          showCloseButton={false}
          className="max-w-[580px] bg-[#0f1e4a] border border-white/15 rounded-[20px] p-9 backdrop-blur-[20px]"
          style={{ boxShadow: "0 0 40px rgba(0,255,221,0.15)" }}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-bold text-xl">Record New Vitals</h2>
            <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-lg transition-colors">
              <X className="w-5 h-5 text-white" />
            </button>
          </div>
          <div className="h-px bg-white/[0.08] mb-6" />

          {/* Form */}
          <div className="space-y-4">
            {/* Row 1 */}
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="block text-[#c8cce0] text-sm mb-2">Select Patient</label>
                <input
                  type="text"
                  placeholder="Search patient name..."
                  value={formData.patient}
                  onChange={(e) => setFormData({ ...formData, patient: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-white/[0.08] border border-white/15 text-white placeholder:text-[#c8cce0]/50 text-sm focus:outline-none focus:border-[#00ffdd]/50"
                />
              </div>
              <div className="flex-1">
                <label className="block text-[#c8cce0] text-sm mb-2">Recorded By</label>
                <input
                  type="text"
                  placeholder="Select doctor or nurse..."
                  value={formData.recordedBy}
                  onChange={(e) => setFormData({ ...formData, recordedBy: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-white/[0.08] border border-white/15 text-white placeholder:text-[#c8cce0]/50 text-sm focus:outline-none focus:border-[#00ffdd]/50"
                />
              </div>
            </div>

            {/* Row 2 */}
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="block text-[#c8cce0] text-sm mb-2">Recording Date</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-white/[0.08] border border-white/15 text-white text-sm focus:outline-none focus:border-[#00ffdd]/50 [color-scheme:dark]"
                />
              </div>
              <div className="flex-1">
                <label className="block text-[#c8cce0] text-sm mb-2">Recording Time</label>
                <input
                  type="time"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-white/[0.08] border border-white/15 text-white text-sm focus:outline-none focus:border-[#00ffdd]/50 [color-scheme:dark]"
                />
              </div>
            </div>

            {/* Row 3 */}
            <div className="flex gap-4">
              <InputWithStatus
                label="Systolic BP"
                placeholder="e.g. 120"
                value={formData.systolic}
                onChange={(v) => setFormData({ ...formData, systolic: v })}
                type="bp"
              />
              <InputWithStatus
                label="Diastolic BP"
                placeholder="e.g. 80"
                value={formData.diastolic}
                onChange={(v) => setFormData({ ...formData, diastolic: v })}
              />
              <InputWithStatus
                label="Heart Rate"
                placeholder="e.g. 72 bpm"
                value={formData.heartRate}
                onChange={(v) => setFormData({ ...formData, heartRate: v })}
                type="hr"
              />
            </div>

            {/* Row 4 */}
            <div className="flex gap-4">
              <InputWithStatus
                label="Temperature (°C)"
                placeholder="e.g. 37.0"
                value={formData.temperature}
                onChange={(v) => setFormData({ ...formData, temperature: v })}
                type="temp"
              />
              <InputWithStatus
                label="Blood Sugar (mg/dL)"
                placeholder="e.g. 95"
                value={formData.bloodSugar}
                onChange={(v) => setFormData({ ...formData, bloodSugar: v })}
                type="bs"
              />
              <InputWithStatus
                label="Weight (kg)"
                placeholder="e.g. 70"
                value={formData.weight}
                onChange={(v) => setFormData({ ...formData, weight: v })}
              />
            </div>

            {/* Row 5 */}
            <div className="flex gap-4">
              <div className="flex-1 max-w-[50%]">
                <label className="block text-[#c8cce0] text-sm mb-2">Height (cm)</label>
                <input
                  type="number"
                  placeholder="e.g. 170"
                  value={formData.height}
                  onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-white/[0.08] border border-white/15 text-white placeholder:text-[#c8cce0]/50 text-sm focus:outline-none focus:border-[#00ffdd]/50"
                />
              </div>
            </div>
          </div>

          {/* Info Notice */}
          <div className="mt-6 flex items-start gap-3 bg-white/[0.04] rounded-lg p-3">
            <Info className="w-4 h-4 text-[#00ffdd] mt-0.5 shrink-0" />
            <p className="text-[#c8cce0] text-sm">
              The VitalsID generated will be available to link with Admissions and Bed assignments.
            </p>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3 mt-6">
            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-lg border border-white/20 text-white text-sm font-medium hover:bg-white/10 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-6 py-2.5 rounded-lg text-white text-sm font-bold transition-all hover:shadow-[0_0_20px_rgba(0,255,221,0.3)]"
              style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)" }}
            >
              Save Vitals
            </button>
          </div>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  )
}

interface ViewVitalsModalProps {
  isOpen: boolean
  onClose: () => void
  record: VitalRecord | null
  onEdit: () => void
}

function StatusBadge({ label, color, bg }: { label: string; color: string; bg: string }) {
  return (
    <span
      className="px-2 py-0.5 rounded-full text-[10px] font-medium"
      style={{ color, backgroundColor: bg }}
    >
      {label}
    </span>
  )
}

export function ViewVitalsModal({ isOpen, onClose, record, onEdit }: ViewVitalsModalProps) {
  if (!record) return null

  const bpStatus = getBPStatus(record.bloodPressure.systolic)
  const tempStatus = getTempStatus(record.temperature)
  const hrStatus = getHRStatus(record.heartRate)
  const bsStatus = getBSStatus(record.bloodSugar)

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogPortal>
        <DialogOverlay className="bg-black/70" />
        <DialogContent
          showCloseButton={false}
          className="max-w-[560px] bg-[#0f1e4a] border border-white/15 rounded-[20px] p-9 backdrop-blur-[20px]"
          style={{ boxShadow: "0 0 40px rgba(0,255,221,0.15)" }}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-bold text-xl">Vitals Details</h2>
            <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-lg transition-colors">
              <X className="w-5 h-5 text-white" />
            </button>
          </div>

          {/* Patient Info */}
          <div className="bg-white/[0.06] rounded-xl p-4 mb-6">
            <div className="flex justify-between">
              <div>
                <p className="text-white font-bold">{record.patientName}</p>
                <p className="text-[#00ffdd] text-sm">{record.patientId}</p>
              </div>
              <div className="text-right">
                <p className="text-white font-bold">{record.recordedBy}</p>
                <p className="text-[#00ffdd] text-sm">{record.recordedDate}</p>
              </div>
            </div>
          </div>

          {/* Readings Grid */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <div className="bg-white/[0.05] rounded-lg p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Heart className="w-5 h-5 text-[#00ffdd]" />
                <div>
                  <p className="text-[#c8cce0] text-xs">Blood Pressure</p>
                  <p className="text-white font-bold">
                    {record.bloodPressure.systolic}/{record.bloodPressure.diastolic} mmHg
                  </p>
                </div>
              </div>
              <StatusBadge {...bpStatus} />
            </div>

            <div className="bg-white/[0.05] rounded-lg p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Thermometer className="w-5 h-5 text-[#ffab40]" />
                <div>
                  <p className="text-[#c8cce0] text-xs">Temperature</p>
                  <p className="text-white font-bold">{record.temperature.toFixed(1)}°C</p>
                </div>
              </div>
              <StatusBadge {...tempStatus} />
            </div>

            <div className="bg-white/[0.05] rounded-lg p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Activity className="w-5 h-5 text-[#00e676]" />
                <div>
                  <p className="text-[#c8cce0] text-xs">Heart Rate</p>
                  <p className="text-white font-bold">{record.heartRate} bpm</p>
                </div>
              </div>
              <StatusBadge {...hrStatus} />
            </div>

            <div className="bg-white/[0.05] rounded-lg p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Droplet className="w-5 h-5 text-[#b388ff]" />
                <div>
                  <p className="text-[#c8cce0] text-xs">Blood Sugar</p>
                  <p className="text-white font-bold">{record.bloodSugar} mg/dL</p>
                </div>
              </div>
              <StatusBadge {...bsStatus} />
            </div>

            <div className="bg-white/[0.05] rounded-lg p-4 flex items-center gap-3">
              <Scale className="w-5 h-5 text-[#5ab4ff]" />
              <div>
                <p className="text-[#c8cce0] text-xs">Weight</p>
                <p className="text-white font-bold">{record.weight} kg</p>
              </div>
            </div>

            <div className="bg-white/[0.05] rounded-lg p-4 flex items-center gap-3">
              <Ruler className="w-5 h-5 text-[#c8cce0]" />
              <div>
                <p className="text-[#c8cce0] text-xs">Height</p>
                <p className="text-white font-bold">{record.height} cm</p>
              </div>
            </div>
          </div>

          {/* Vitals ID */}
          <div className="mb-6">
            <div className="flex items-center gap-2">
              <span className="text-[#c8cce0] text-sm">Vitals ID:</span>
              <span className="text-white">{record.id}</span>
              <button className="p-1 hover:bg-white/10 rounded transition-colors">
                <Copy className="w-4 h-4 text-[#00ffdd]" />
              </button>
            </div>
            <p className="text-[#c8cce0]/60 text-xs mt-1">
              This ID can be linked to Admission records.
            </p>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-lg border border-white/20 text-white text-sm font-medium hover:bg-white/10 transition-colors"
            >
              Close
            </button>
            <button
              onClick={onEdit}
              className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-white text-sm font-bold transition-all hover:shadow-[0_0_20px_rgba(0,255,221,0.3)]"
              style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)" }}
            >
              <Pencil className="w-4 h-4" />
              Edit Vitals
            </button>
          </div>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  )
}

interface EditVitalsModalProps {
  isOpen: boolean
  onClose: () => void
  record: VitalRecord | null
  onSave: (data: Partial<VitalRecord>) => void
}

export function EditVitalsModal({ isOpen, onClose, record, onSave }: EditVitalsModalProps) {
  const [formData, setFormData] = useState({
    systolic: "",
    diastolic: "",
    heartRate: "",
    temperature: "",
    bloodSugar: "",
    weight: "",
    height: "",
  })

  useEffect(() => {
    if (record) {
      setFormData({
        systolic: record.bloodPressure.systolic.toString(),
        diastolic: record.bloodPressure.diastolic.toString(),
        heartRate: record.heartRate.toString(),
        temperature: record.temperature.toString(),
        bloodSugar: record.bloodSugar.toString(),
        weight: record.weight.toString(),
        height: record.height.toString(),
      })
    }
  }, [record])

  if (!record) return null

  const handleSave = () => {
    onSave({
      bloodPressure: {
        systolic: parseInt(formData.systolic),
        diastolic: parseInt(formData.diastolic),
      },
      heartRate: parseInt(formData.heartRate),
      temperature: parseFloat(formData.temperature),
      bloodSugar: parseInt(formData.bloodSugar),
      weight: parseInt(formData.weight),
      height: parseInt(formData.height),
    })
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogPortal>
        <DialogOverlay className="bg-black/70" />
        <DialogContent
          showCloseButton={false}
          className="max-w-[560px] bg-[#0f1e4a] border border-white/15 rounded-[20px] p-9 backdrop-blur-[20px]"
          style={{ boxShadow: "0 0 40px rgba(155,109,255,0.2)" }}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-bold text-xl">Edit Vitals</h2>
            <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-lg transition-colors">
              <X className="w-5 h-5 text-white" />
            </button>
          </div>

          {/* Patient Info Pill */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.06] mb-6">
            <span className="text-[#c8cce0] text-sm">{record.patientName}</span>
            <span className="text-[#c8cce0]/50">•</span>
            <span className="text-[#c8cce0] text-sm">{record.recordedDate}</span>
          </div>

          {/* Form */}
          <div className="space-y-4">
            <div className="flex gap-4">
              <InputWithStatus
                label="Systolic BP"
                placeholder="e.g. 120"
                value={formData.systolic}
                onChange={(v) => setFormData({ ...formData, systolic: v })}
                type="bp"
              />
              <InputWithStatus
                label="Diastolic BP"
                placeholder="e.g. 80"
                value={formData.diastolic}
                onChange={(v) => setFormData({ ...formData, diastolic: v })}
              />
              <InputWithStatus
                label="Heart Rate"
                placeholder="e.g. 72 bpm"
                value={formData.heartRate}
                onChange={(v) => setFormData({ ...formData, heartRate: v })}
                type="hr"
              />
            </div>

            <div className="flex gap-4">
              <InputWithStatus
                label="Temperature (°C)"
                placeholder="e.g. 37.0"
                value={formData.temperature}
                onChange={(v) => setFormData({ ...formData, temperature: v })}
                type="temp"
              />
              <InputWithStatus
                label="Blood Sugar (mg/dL)"
                placeholder="e.g. 95"
                value={formData.bloodSugar}
                onChange={(v) => setFormData({ ...formData, bloodSugar: v })}
                type="bs"
              />
              <InputWithStatus
                label="Weight (kg)"
                placeholder="e.g. 70"
                value={formData.weight}
                onChange={(v) => setFormData({ ...formData, weight: v })}
              />
            </div>

            <div className="flex gap-4">
              <div className="flex-1 max-w-[33%]">
                <label className="block text-[#c8cce0] text-sm mb-2">Height (cm)</label>
                <input
                  type="number"
                  placeholder="e.g. 170"
                  value={formData.height}
                  onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-white/[0.08] border border-white/15 text-white placeholder:text-[#c8cce0]/50 text-sm focus:outline-none focus:border-[#00ffdd]/50"
                />
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3 mt-6">
            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-lg border border-white/20 text-white text-sm font-medium hover:bg-white/10 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-6 py-2.5 rounded-lg text-white text-sm font-bold transition-all hover:shadow-[0_0_20px_rgba(0,255,221,0.3)]"
              style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)" }}
            >
              Save Changes
            </button>
          </div>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  )
}

interface DeleteVitalsModalProps {
  isOpen: boolean
  onClose: () => void
  record: VitalRecord | null
  onDelete: () => void
}

export function DeleteVitalsModal({ isOpen, onClose, record, onDelete }: DeleteVitalsModalProps) {
  if (!record) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogPortal>
        <DialogOverlay className="bg-black/70" />
        <DialogContent
          showCloseButton={false}
          className="max-w-[420px] bg-[#0f1e4a] border border-white/15 rounded-[20px] p-9 backdrop-blur-[20px]"
          style={{ boxShadow: "0 0 40px rgba(255,107,107,0.2)" }}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-[#ff6b8a] font-bold text-xl">Delete Vitals Record</h2>
            <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-lg transition-colors">
              <X className="w-5 h-5 text-white" />
            </button>
          </div>

          {/* Warning Icon */}
          <div className="flex justify-center mb-4">
            <AlertTriangle className="w-10 h-10 text-[#ff6b8a]" />
          </div>

          {/* Message */}
          <p className="text-white font-bold text-center mb-4">
            This will permanently delete this vitals record.
          </p>

          {/* Patient Info */}
          <div className="flex justify-center mb-4">
            <span className="px-4 py-2 rounded-full bg-white/[0.06] text-[#c8cce0] text-sm">
              {record.patientName} — {record.recordedDate}
            </span>
          </div>

          {/* Warning Notice */}
          <div className="bg-[#ff6b8a]/[0.08] border border-[#ff6b8a]/20 rounded-lg p-3 mb-6">
            <p className="text-[#ff6b8a] text-sm text-center">
              Deleting this vitals record may affect linked Admission and Bed records.
            </p>
          </div>

          {/* Buttons */}
          <div className="space-y-3">
            <button
              onClick={onClose}
              className="w-full px-6 py-2.5 rounded-lg border border-white/20 text-white text-sm font-medium hover:bg-white/10 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                onDelete()
                onClose()
              }}
              className="w-full px-6 py-2.5 rounded-lg bg-[#ff6b8a] text-[#0f1e4a] text-sm font-bold transition-all hover:bg-[#ff8aa0]"
            >
              Yes, Delete Record
            </button>
          </div>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  )
}