"use client"

import { useEffect, useState } from "react"
import { HeartPulse, Activity } from "lucide-react"
import { FloatingParticles } from "@/components/vitals/floating-particles"
import { Navbar } from "@/components/vitals/navbar"
import { StatCards } from "@/components/vitals/stat-cards"
import { VitalsTable, type VitalRecord } from "@/components/vitals/vitals-table"
import { TrendPanel } from "@/components/vitals/trend-panel"
import { ECGDecoration } from "@/components/vitals/ecg-decoration"
import {
  RecordVitalsModal,
  ViewVitalsModal,
  EditVitalsModal,
  DeleteVitalsModal,
} from "@/components/vitals/vitals-modals"
import api from "@/lib/api"

interface ApiVital {
  VitalsID: number
  PatientName?: string
  PatientID?: number
  BloodPressureSystolic?: number
  BloodPressureDiastolic?: number
  Temperature?: number
  HeartRate?: number
  BloodSugar?: number
  Weight?: number
  Height?: number
  RecordedDate?: string
  RecordedBy?: string
}

function mapVital(v: ApiVital): VitalRecord {
  return {
    id: `VIT-${String(v.VitalsID).padStart(3, "0")}`,
    patientName: v.PatientName ?? "—",
    patientId: `PAT-${v.PatientID ?? 0}`,
    bloodPressure: { systolic: v.BloodPressureSystolic ?? 0, diastolic: v.BloodPressureDiastolic ?? 0 },
    temperature: v.Temperature ?? 0,
    heartRate: v.HeartRate ?? 0,
    bloodSugar: v.BloodSugar ?? 0,
    weight: v.Weight ?? 0,
    height: v.Height ?? 0,
    recordedDate: v.RecordedDate ? new Date(v.RecordedDate).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—",
    recordedBy: v.RecordedBy ?? "—",
  }
}

export default function VitalsPage() {
  const [vitalsRecords, setVitalsRecords] = useState<VitalRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedRecord, setSelectedRecord] = useState<VitalRecord | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [dateFilter, setDateFilter] = useState("all")

  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false)
  const [viewingRecord, setViewingRecord] = useState<VitalRecord | null>(null)
  const [editingRecord, setEditingRecord] = useState<VitalRecord | null>(null)
  const [deletingRecord, setDeletingRecord] = useState<VitalRecord | null>(null)

  const fetchVitals = () => {
    setLoading(true)
    api.vitals
      .getAll()
      .then((data) => {
        const mapped = (data as ApiVital[]).map(mapVital)
        setVitalsRecords(mapped)
        if (mapped.length > 0 && !selectedRecord) setSelectedRecord(mapped[0])
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchVitals() }, [])

  const filteredRecords = vitalsRecords.filter((r) =>
    r.patientName.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleSaveVitals = async (data: Record<string, unknown>) => {
    await api.vitals.create(data).catch(() => {})
    fetchVitals()
    setIsRecordModalOpen(false)
  }

  const handleUpdateVitals = async (data: Record<string, unknown>) => {
    if (!editingRecord) return
    const numId = parseInt(editingRecord.id.replace("VIT-", ""))
    await api.vitals.update(numId, data).catch(() => {})
    fetchVitals()
    setEditingRecord(null)
  }

  const handleDeleteVitals = async () => {
    if (!deletingRecord) return
    const numId = parseInt(deletingRecord.id.replace("VIT-", ""))
    await api.vitals.delete(numId).catch(() => {})
    fetchVitals()
    setDeletingRecord(null)
    if (selectedRecord?.id === deletingRecord.id) setSelectedRecord(null)
  }

  return (
    <div className="min-h-screen bg-[#0f1e4a] relative overflow-hidden">
      <FloatingParticles />

      <div className="relative z-10">
        <Navbar />

        <div className="flex items-center justify-between px-8 py-6">
          <div>
            <h1 className="text-white font-bold text-[32px]">Patient Vitals</h1>
            <p className="text-[#c8cce0] text-sm mt-1">
              Monitor and track patient health readings — BP, temperature, heart rate, sugar, weight and height
            </p>
          </div>
          <button
            onClick={() => setIsRecordModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-[10px] text-white font-bold text-sm transition-all hover:shadow-[0_0_20px_rgba(0,255,221,0.3)]"
            style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)" }}
          >
            <HeartPulse className="w-5 h-5" />
            Record New Vitals
          </button>
        </div>

        <StatCards />

        {loading ? (
          <div className="py-16 text-center text-[#c8cce0]">Loading vitals…</div>
        ) : (
          <>
            <VitalsTable
              records={filteredRecords}
              selectedId={selectedRecord?.id || null}
              onSelect={setSelectedRecord}
              onView={setViewingRecord}
              onEdit={setEditingRecord}
              onDelete={setDeletingRecord}
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              dateFilter={dateFilter}
              onDateFilterChange={setDateFilter}
            />

            <div className="mx-8 my-5 relative">
              <div className="h-px bg-white/[0.08]" />
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#00ffdd]/10 border border-[#00ffdd]/25">
                  <Activity className="w-4 h-4 text-[#00ffdd]" />
                  <span className="text-[#00ffdd]/90 text-sm">
                    Showing vitals trend for: {selectedRecord?.patientName || "Select a patient"} — Last 5 recordings
                  </span>
                </div>
              </div>
            </div>

            <TrendPanel
              selectedRecord={selectedRecord}
              historicalData={[]} // historical trend requires additional backend query
            />
          </>
        )}

        <div className="h-20" />
      </div>

      <ECGDecoration />

      <RecordVitalsModal
        isOpen={isRecordModalOpen}
        onClose={() => setIsRecordModalOpen(false)}
        onSave={handleSaveVitals}
      />

      <ViewVitalsModal
        isOpen={!!viewingRecord}
        onClose={() => setViewingRecord(null)}
        record={viewingRecord}
        onEdit={() => { setEditingRecord(viewingRecord); setViewingRecord(null) }}
      />

      <EditVitalsModal
        isOpen={!!editingRecord}
        onClose={() => setEditingRecord(null)}
        record={editingRecord}
        onSave={handleUpdateVitals}
      />

      <DeleteVitalsModal
        isOpen={!!deletingRecord}
        onClose={() => setDeletingRecord(null)}
        record={deletingRecord}
        onDelete={handleDeleteVitals}
      />
    </div>
  )
}
