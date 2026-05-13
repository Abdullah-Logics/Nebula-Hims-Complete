"use client"

import { useEffect, useState } from "react"
import { Plus } from "lucide-react"
import { Navbar } from "@/components/vitals/navbar"
import { StatCards } from "@/components/stat-cards"
import { VitalsTable, type VitalRecord } from "@/components/vitals/vitals-table"
import { TrendPanel } from "@/components/vitals/trend-panel"
import { 
  RecordVitalsModal, 
  ViewVitalsModal, 
  EditVitalsModal, 
  DeleteVitalsModal 
} from "@/components/vitals/vitals-modals"
import api from "@/lib/api"

interface ApiVital {
  VitalsID: number
  PatientID?: number
  PatientName?: string
  BP?: string
  Temperature?: number
  HeartRate?: number
  Sugar?: number
  Weight?: number
  Height?: number
  Date?: string
  Time?: string
  EmployeeName?: string
}

export default function VitalsPage() {
  const [records, setRecords] = useState<VitalRecord[]>([])
  const [loading, setLoading] = useState(true)

  // Filters
  const [searchTerm, setSearchTerm] = useState("")
  const [dateFilter, setDateFilter] = useState("all")

  // Selection & Trends
  const [selectedRecord, setSelectedRecord] = useState<VitalRecord | null>(null)
  const [historicalData, setHistoricalData] = useState<any[]>([])

  // ✅ All 4 Modal States
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false)
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [actionRecord, setActionRecord] = useState<VitalRecord | null>(null)

  const fetchVitals = async () => {
    try {
      const data = await api.vitals.getAll()
      const mapped: VitalRecord[] = (data as ApiVital[]).map(v => {
        const [sys, dia] = (v.BP || "0/0").split("/")
        return {
          id: `VIT-${v.VitalsID}`,
          patientName: v.PatientName || `Unknown Patient`,
          patientId: `P-${v.PatientID || "0"}`,
          bloodPressure: { systolic: parseInt(sys) || 0, diastolic: parseInt(dia) || 0 },
          temperature: v.Temperature || 0,
          heartRate: v.HeartRate || 0,
          bloodSugar: v.Sugar || 0,
          weight: v.Weight || 0,
          height: v.Height || 0,
          recordedDate: v.Date ? `${v.Date.split("T")[0]}T${v.Time || "00:00:00"}` : new Date().toISOString(),
          recordedBy: v.EmployeeName || "Staff"
        }
      })
      setRecords(mapped)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchVitals()
  }, [])

  const handleSelectRecord = (record: VitalRecord) => {
    setSelectedRecord(record)
    const patientHistory = records
      .filter(r => r.patientId === record.patientId)
      .sort((a, b) => new Date(a.recordedDate).getTime() - new Date(b.recordedDate).getTime())
      .map(r => ({
        date: r.recordedDate.split("T")[0], // Just the date part for the chart
        systolic: r.bloodPressure.systolic,
        diastolic: r.bloodPressure.diastolic,
        heartRate: r.heartRate
      }))
    setHistoricalData(patientHistory)
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden" style={{ backgroundColor: "#0f1e4a" }}>
      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar />

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between px-4 sm:px-8 py-6 gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Patient Vitals</h1>
            <p className="mt-1 text-sm sm:text-base text-[#c8cce0]">Monitor and track patient health metrics over time</p>
          </div>
          <button
            onClick={() => setIsRecordModalOpen(true)}
            className="flex items-center justify-center gap-2 rounded-[10px] px-5 py-2.5 text-sm font-bold text-white transition-all hover:scale-105 w-full sm:w-auto shrink-0"
            style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)", boxShadow: "0 4px 15px rgba(155, 109, 255, 0.3)" }}
          >
            <Plus className="h-4 w-4 shrink-0" /> 
            <span>Record New Vitals</span>
          </button>
        </div>

        <div className="mb-6 px-4 sm:px-0">
          <StatCards />
        </div>

        {loading ? (
           <div className="flex flex-1 items-center justify-center text-[#00ffdd]">
             <div className="animate-spin w-6 h-6 border-2 border-[#00ffdd] border-t-transparent rounded-full mr-3" /> 
             Loading vitals data...
           </div>
        ) : (
          <div className="flex flex-col lg:flex-row flex-1 gap-5 px-4 sm:px-8 pb-8">
            <div className="w-full lg:w-[65%] flex flex-col min-h-[500px]">
              <VitalsTable
                records={records}
                selectedId={selectedRecord?.id || null}
                onSelect={handleSelectRecord}
                
                // ✅ WIRED UP TABLE BUTTONS TO OPEN MODALS
                onView={(r) => { setActionRecord(r); setIsViewModalOpen(true); handleSelectRecord(r); }}
                onEdit={(r) => { setActionRecord(r); setIsEditModalOpen(true); handleSelectRecord(r); }}
                onDelete={(r) => { setActionRecord(r); setIsDeleteModalOpen(true); handleSelectRecord(r); }}
                
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
                dateFilter={dateFilter}
                onDateFilterChange={setDateFilter}
              />
            </div>
            
            <div className="w-full lg:w-[35%] flex flex-col min-h-[500px]">
              <TrendPanel
                selectedRecord={selectedRecord}
                historicalData={historicalData}
              />
            </div>
          </div>
        )}
      </div>

      {/* ──────────────── MODALS ──────────────── */}
      
      <RecordVitalsModal
        isOpen={isRecordModalOpen}
        onClose={() => setIsRecordModalOpen(false)}
        onSave={async (data) => {
          const payload = {
             patientId: parseInt(data.patientId?.replace(/\D/g, "") || "0"),
             bp: data.bloodPressure ? `${data.bloodPressure.systolic}/${data.bloodPressure.diastolic}` : null,
             temperature: data.temperature,
             heartRate: data.heartRate,
             sugar: data.bloodSugar,
             weight: data.weight,
             height: data.height
          };
          try {
            await api.vitals.create(payload);
            setIsRecordModalOpen(false);
            fetchVitals();
          } catch (err) { console.error(err); }
        }}
      />

      <ViewVitalsModal 
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        record={actionRecord}
        onEdit={() => {
           setIsViewModalOpen(false);
           setIsEditModalOpen(true);
        }}
      />

      <EditVitalsModal 
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        record={actionRecord}
        onSave={async (data) => {
          if (!actionRecord) return;
          const payload = {
             bp: data.bloodPressure ? `${data.bloodPressure.systolic}/${data.bloodPressure.diastolic}` : null,
             temperature: data.temperature,
             heartRate: data.heartRate,
             sugar: data.bloodSugar,
             weight: data.weight,
             height: data.height
          };
          try {
            const numId = parseInt(actionRecord.id.replace(/\D/g, ""));
            await api.vitals.update(numId, payload);
            setIsEditModalOpen(false);
            fetchVitals(); // Refresh table with updated data
          } catch (err) { console.error(err); }
        }}
      />

      <DeleteVitalsModal 
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        record={actionRecord}
        onDelete={async () => {
          if (!actionRecord) return;
          try {
            const numId = parseInt(actionRecord.id.replace(/\D/g, ""));
            await api.vitals.delete(numId);
            setIsDeleteModalOpen(false);
            fetchVitals(); // Refresh table to remove deleted record
          } catch (err) { console.error(err); }
        }}
      />

    </div>
  )
}