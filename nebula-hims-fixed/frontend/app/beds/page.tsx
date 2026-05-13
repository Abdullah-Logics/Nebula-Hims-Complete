"use client"

import { useEffect, useState, useMemo } from "react"
import { Plus, LayoutGrid, List, RotateCcw } from "lucide-react"
import { FloatingParticles } from "@/components/beds/floating-particles"
import { Navbar } from "@/components/beds/navbar"
import { StatCards } from "@/components/beds/stat-cards"
import { BedGrid } from "@/components/beds/bed-grid"
import { BedList } from "@/components/beds/bed-list"
import { ECGDecoration } from "@/components/beds/ecg-decoration"
import {
  AddBedModal,
  ViewDetailsModal,
  EditAssignmentModal,
  DeleteModal,
  AssignPatientModal,
} from "@/components/beds/modals"
import type { Bed, ViewMode, StatusFilter, WardFilter } from "@/components/beds/types"
import api from "@/lib/api"

interface ApiBed {
  BedID: number
  BedNumber?: number
  Status?: string
  WardName?: string
  PatientName?: string
  DoctorName?: string
  NurseName?: string
  BP?: string
  Temperature?: string
  HeartRate?: string
  BloodSugar?: string
  AdmissionDate?: string
}

function mapBed(b: ApiBed): Bed {
  // 1. Handle case-mismatch just in case your API returns lowercase 'status'
  const rawStatus = b.Status || (b as any).status || "available"
  let status = rawStatus.toLowerCase() as Bed["status"]

  // 2. 🚨 AUTO-HEAL DIRTY DATA: If a patient name exists, the bed MUST be occupied!
  // This completely ignores the broken SQL Trigger statuses.
  if (b.PatientName && status === "available") {
    status = "occupied"
  }

  return {
    id: `bed-${b.BedID}`,
    bedNumber: b.BedNumber ?? b.BedID,
    status, // ✅ Now strictly enforced
    ward: (b.WardName ?? "General") as Bed["ward"],
    lastUpdated: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    patientName: b.PatientName,
    doctor: b.DoctorName,
    nurse: b.NurseName,
    bp: b.BP,
    temp: b.Temperature,
    heartRate: b.HeartRate,
    bloodSugar: b.BloodSugar,
    admissionDate: b.AdmissionDate 
      ? new Date(b.AdmissionDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) 
      : undefined,
  }
}

export default function BedsManagementPage() {
  const [beds, setBeds] = useState<Bed[]>([])
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState<ViewMode>("grid")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [wardFilter, setWardFilter] = useState<WardFilter>("all")

  const [showAddModal, setShowAddModal] = useState(false)
  const [viewDetailsBed, setViewDetailsBed] = useState<Bed | null>(null)
  const [editAssignmentBed, setEditAssignmentBed] = useState<Bed | null>(null)
  const [deleteBed, setDeleteBed] = useState<Bed | null>(null)
  const [assignPatientBed, setAssignPatientBed] = useState<Bed | null>(null)

  const fetchBeds = () => {
    setLoading(true)
    api.beds
      .getAll()
      .then((data) => setBeds((data as ApiBed[]).map(mapBed)))
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchBeds() }, [])

  const filteredBeds = useMemo(() => beds.filter((bed) => {
    if (statusFilter !== "all" && bed.status !== statusFilter) return false
    if (wardFilter !== "all" && bed.ward !== wardFilter) return false
    return true
  }), [beds, statusFilter, wardFilter])

  const stats = useMemo(() => ({
    total: beds.length,
    occupied: beds.filter((b) => b.status === "occupied").length,
    available: beds.filter((b) => b.status === "available").length,
    maintenance: beds.filter((b) => b.status === "maintenance").length,
  }), [beds])

  const handleAddBed = async (data: { doctor?: string; nurse?: string; ward: string; notes?: string }) => {
    await api.beds.create({ ward: data.ward, assignedDoctor: data.doctor, assignedNurse: data.nurse }).catch(() => {})
    fetchBeds()
  }

  const handleEditAssignment = async (data: { doctor?: string; nurse?: string; status: Bed["status"]; notes?: string }) => {
    if (!editAssignmentBed) return
    const numId = parseInt(editAssignmentBed.id.replace("bed-", ""))
    await api.beds.update(numId, { status: data.status, assignedDoctor: data.doctor, assignedNurse: data.nurse }).catch(() => {})
    fetchBeds()
  }

  const handleDeleteBed = async () => {
    if (!deleteBed) return
    const numId = parseInt(deleteBed.id.replace("bed-", ""))
    await api.beds.delete(numId).catch(() => {})
    fetchBeds()
  }

  // ✅ This now actually saves the admission to the SQL Database!
  const handleAssignPatient = async (patientId: string | number, patientName: string) => {
    if (!assignPatientBed) return
    
    const numBedId = parseInt(assignPatientBed.id.replace("bed-", ""))
    
    try {
      // Send the request to the backend
      await api.admissions.admit({
        patientId: Number(patientId),
        bedId: numBedId
      });
      
      // Update UI instantly
      setBeds(beds.map((bed) =>
        bed.id === assignPatientBed?.id
          ? { ...bed, status: "occupied" as const, patientName }
          : bed
      ));

      // Fetch fresh data from DB to confirm
      fetchBeds();
    } catch (err: any) {
      alert("Failed to admit patient: " + (err.message || "Check terminal"));
    }
  }

  return (
    <div className="min-h-screen relative" style={{ backgroundColor: "#0f1e4a" }}>
      <FloatingParticles />

      <div className="relative z-10">
        <Navbar />

        <div className="px-8 py-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-white text-3xl font-bold">Bed Management</h1>
            <p className="text-[#c8cce0] mt-1">Monitor bed occupancy, assign staff and manage the hospital floor in real time</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-5 py-3 rounded-[10px] text-white font-bold transition-all hover:opacity-90 self-start"
            style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)", boxShadow: "0 0 20px rgba(155, 109, 255, 0.3)" }}
          >
            <Plus className="w-5 h-5" />
            Add New Bed
          </button>
        </div>

        <StatCards
          totalBeds={stats.total}
          occupiedBeds={stats.occupied}
          availableBeds={stats.available}
          maintenanceBeds={stats.maintenance}
        />

        <div className="px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-2">
            {(["grid", "list"] as ViewMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all ${viewMode === mode ? "text-white" : "text-[#c8cce0]"}`}
                style={{ background: viewMode === mode ? "linear-gradient(135deg, #9b6dff, #00ffdd)" : "rgba(255, 255, 255, 0.08)" }}
              >
                {mode === "grid" ? <LayoutGrid className="w-4 h-4" /> : <List className="w-4 h-4" />}
                {mode.charAt(0).toUpperCase() + mode.slice(1)} View
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="px-4 py-2 rounded-lg text-white text-sm outline-none cursor-pointer"
              style={{ backgroundColor: "rgba(255, 255, 255, 0.08)", border: "1px solid rgba(255, 255, 255, 0.15)" }}
            >
              <option value="all">All Status</option>
              <option value="occupied">Occupied</option>
              <option value="available">Available</option>
              <option value="maintenance">Under Maintenance</option>
            </select>

            <select
              value={wardFilter}
              onChange={(e) => setWardFilter(e.target.value as WardFilter)}
              className="px-4 py-2 rounded-lg text-white text-sm outline-none cursor-pointer"
              style={{ backgroundColor: "rgba(255, 255, 255, 0.08)", border: "1px solid rgba(255, 255, 255, 0.15)" }}
            >
              <option value="all">All Wards</option>
              <option value="General">General</option>
              <option value="ICU">ICU</option>
              <option value="Pediatrics">Pediatrics</option>
              <option value="Cardiology">Cardiology</option>
              <option value="Emergency">Emergency</option>
            </select>

            <button
              onClick={() => { setStatusFilter("all"); setWardFilter("all") }}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-[#00ffdd] text-sm font-medium transition-colors hover:bg-white/5"
              style={{ border: "1px solid #00ffdd" }}
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
          </div>
        </div>

        {loading ? (
          <p className="text-center py-16 text-[#c8cce0]">Loading beds…</p>
        ) : viewMode === "grid" ? (
          <BedGrid
            beds={filteredBeds}
            onViewDetails={(bed) => setViewDetailsBed(bed)}
            onEditAssignment={(bed) => setEditAssignmentBed(bed)}
            onAssignPatient={(bed) => setAssignPatientBed(bed)}
          />
        ) : (
          <BedList
            beds={filteredBeds}
            onViewDetails={(bed) => setViewDetailsBed(bed)}
            onEditAssignment={(bed) => setEditAssignmentBed(bed)}
            onDelete={(bed) => setDeleteBed(bed)}
          />
        )}

        <div className="mt-8"><ECGDecoration /></div>
      </div>

      <AddBedModal isOpen={showAddModal} onClose={() => setShowAddModal(false)} onAdd={handleAddBed} />

      <ViewDetailsModal
        isOpen={!!viewDetailsBed}
        bed={viewDetailsBed}
        onClose={() => setViewDetailsBed(null)}
        onEditAssignment={() => { setEditAssignmentBed(viewDetailsBed) }}
      />

      <EditAssignmentModal
        isOpen={!!editAssignmentBed}
        bed={editAssignmentBed}
        onClose={() => setEditAssignmentBed(null)}
        onSave={handleEditAssignment}
      />

      <DeleteModal
        isOpen={!!deleteBed}
        bed={deleteBed}
        onClose={() => setDeleteBed(null)}
        onDelete={handleDeleteBed}
      />

      <AssignPatientModal
        isOpen={!!assignPatientBed}
        bed={assignPatientBed}
        onClose={() => setAssignPatientBed(null)}
        onAssign={handleAssignPatient}
      />
    </div>
  )
}