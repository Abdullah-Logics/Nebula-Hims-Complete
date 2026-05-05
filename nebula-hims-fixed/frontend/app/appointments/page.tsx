"use client"

import { useEffect, useState } from "react"
import { Plus } from "lucide-react"
import { FloatingParticles } from "@/components/appointments/floating-particles"
import { Navbar } from "@/components/appointments/navbar"
import { StatCards } from "@/components/appointments/stat-cards"
import { Filters } from "@/components/appointments/filters"
import { AppointmentsTable, type Appointment } from "@/components/appointments/appointments-table"
import { Pagination } from "@/components/appointments/pagination"
import { BookAppointmentModal, RescheduleModal, CancelModal, FlagModal } from "@/components/appointments/modals"
import { ECGWave } from "@/components/appointments/ecg-wave"
import { EntertainModal } from "@/components/appointments/entertain-modal"
import { AISummaryModal } from "@/components/appointments/ai-summary-modal"
import api from "@/lib/api"
import { useAuth } from "@/context/auth-context"

// Backend row shape
interface ApiAppointment {
  AppointmentID: number
  PatientID?: number
  PatientName?: string
  DoctorName?: string
  DepartmentName?: string
  AppointmentDate?: string
  AppointmentTime?: string
  Date?: string
  Time?: string
  Status?: string
  IsFlaggedForAdmission?: boolean | number
  AdmissionRecommended?: boolean | number
}

function mapAppointment(a: ApiAppointment): Appointment {
  return {
    id: `APT-${String(a.AppointmentID).padStart(3, "0")}`,
    patientName: a.PatientName ?? "—",
    doctor: a.DoctorName ?? "—",
    department: a.DepartmentName ?? "—",
    date: (a.AppointmentDate || a.Date)
      ? new Date(a.AppointmentDate || a.Date!).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
      : "—",
    time: a.AppointmentTime ?? a.Time ?? "—",
    isFlagged: Boolean(a.IsFlaggedForAdmission || a.AdmissionRecommended),
    status: (a.Status?.toLowerCase() ?? "scheduled") as Appointment["status"],
  }
}

// Extended type that carries raw DB fields needed by the new modals
interface RawAppointment extends Appointment {
  _raw: ApiAppointment
}

const PAGE_SIZE = 8

export default function AppointmentsPage() {
  // Grab authLoading so we know when the app is still checking localStorage
  const { user, isLoading: authLoading } = useAuth()

  const [allAppointments, setAllAppointments] = useState<RawAppointment[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)

  // Filters
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [dateFilter, setDateFilter] = useState("all")
  const [departmentFilter, setDepartmentFilter] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)

  // Existing modals
  const [isBookModalOpen, setIsBookModalOpen] = useState(false)
  const [isRescheduleModalOpen, setIsRescheduleModalOpen] = useState(false)
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false)
  const [isFlagModalOpen, setIsFlagModalOpen] = useState(false)
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null)

  // New modals — store the raw API object
  const [entertainTarget, setEntertainTarget] = useState<ApiAppointment | null>(null)
  const [aiTarget, setAiTarget] = useState<ApiAppointment | null>(null)

  useEffect(() => {
    // SAFETY CHECK: Do not fetch anything until we know who is logged in
    if (authLoading) return
    if (!user) { setLoading(false); return }

    const isDoctor = user.Role === 'Doctor'
    const empId = user.EmployeeID || (user as any).id

    // USE THE CORRECT API: getByDoctor for doctors, getAll for admins
    const fetchPromise = (isDoctor && empId)
      ? api.appointments.getByDoctor(empId)
      : api.appointments.getAll()

    setLoading(true)
    fetchPromise
      .then((data) => {
        const raw = data as ApiAppointment[]
        setAllAppointments(raw.map((a) => ({ ...mapAppointment(a), _raw: a })))
      })
      .catch((err) => console.error("Failed to fetch appointments:", err))
      .finally(() => setLoading(false))

  }, [user, authLoading, refreshKey]) // refreshKey causes re-fetch after entertain closes

  const filtered = allAppointments.filter((a) => {
    if (searchQuery && !a.patientName.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !a.doctor.toLowerCase().includes(searchQuery.toLowerCase())) return false
    if (statusFilter !== "all" && a.status !== statusFilter) return false
    if (departmentFilter !== "all" && a.department !== departmentFilter) return false
    return true
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const resetFilters = () => {
    setSearchQuery(""); setStatusFilter("all"); setDateFilter("all"); setDepartmentFilter("all")
    setCurrentPage(1)
  }

  // Existing handlers — unchanged
  const handleReschedule = (apt: Appointment) => { setSelectedAppointment(apt); setIsRescheduleModalOpen(true) }
  const handleCancel = (apt: Appointment) => { setSelectedAppointment(apt); setIsCancelModalOpen(true) }
  const handleFlag = (apt: Appointment) => { setSelectedAppointment(apt); setIsFlagModalOpen(true) }
  const handleView = (apt: Appointment) => { setSelectedAppointment(apt); setIsRescheduleModalOpen(true) }

  // Helper: find raw appointment from mapped id
  const getRaw = (apt: Appointment): ApiAppointment | null =>
    allAppointments.find((a) => a.id === apt.id)?._raw ?? null

  // New handlers
  const handleEntertain = (apt: Appointment) => {
    const raw = getRaw(apt)
    if (raw) setEntertainTarget(raw)
  }

  const handleAISummary = (apt: Appointment) => {
    const raw = getRaw(apt)
    if (raw) setAiTarget(raw)
  }

  const isDoctor = user?.Role === 'Doctor'

  return (
    <div className="min-h-screen relative" style={{ backgroundColor: "#0f1e4a" }}>
      <FloatingParticles />

      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />

        <div className="px-8 py-6 flex items-center justify-between">
          <div>
            <h1 className="text-white font-bold text-[32px]">Appointments</h1>
            <p className="text-[#c8cce0] text-base mt-1">
              {isDoctor ? "Manage your upcoming patient consultations" : "Schedule, manage and track all patient appointments"}
            </p>
          </div>
          <button
            onClick={() => setIsBookModalOpen(true)}
            className="flex items-center gap-2 px-6 py-3 rounded-[10px] text-white font-bold transition-all hover:scale-[1.02] hover:shadow-lg"
            style={{
              background: "linear-gradient(135deg, #9b6dff, #00ffdd)",
              boxShadow: "0 0 20px rgba(155, 109, 255, 0.3)",
            }}
          >
            <Plus className="w-5 h-5" />
            Book New Appointment
          </button>
        </div>

        <div className="mb-6">
          <StatCards user={user} />
        </div>

        <div className="mb-6">
          <Filters
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            dateFilter={dateFilter}
            setDateFilter={setDateFilter}
            departmentFilter={departmentFilter}
            setDepartmentFilter={setDepartmentFilter}
            onReset={resetFilters}
          />
        </div>

        <div className="flex-1">
          {loading || authLoading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-[#00ffdd] border-t-transparent rounded-full animate-spin"></div>
              <p className="mt-4 text-[#c8cce0]">Loading appointments...</p>
            </div>
          ) : (
            <AppointmentsTable
              appointments={paginated}
              onView={handleView}
              onReschedule={handleReschedule}
              onCancel={handleCancel}
              onFlag={handleFlag}
              onEntertain={handleEntertain}   // ✅ new
              onAISummary={handleAISummary}   // ✅ new
            />
          )}
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filtered.length}
          itemsPerPage={PAGE_SIZE}
          onPageChange={setCurrentPage}
        />

        <ECGWave />
      </div>

      {/* Existing modals — completely unchanged */}
      <BookAppointmentModal isOpen={isBookModalOpen} onClose={() => setIsBookModalOpen(false)} />
      <RescheduleModal isOpen={isRescheduleModalOpen} onClose={() => setIsRescheduleModalOpen(false)} appointment={selectedAppointment} />
      <CancelModal isOpen={isCancelModalOpen} onClose={() => setIsCancelModalOpen(false)} appointment={selectedAppointment} />
      <FlagModal isOpen={isFlagModalOpen} onClose={() => setIsFlagModalOpen(false)} appointment={selectedAppointment} />

      {/* New modals */}
      <EntertainModal
        isOpen={!!entertainTarget}
        onClose={() => setEntertainTarget(null)}
        onSuccess={() => { setRefreshKey((k) => k + 1); setEntertainTarget(null) }}
        appointment={entertainTarget ? {
          AppointmentID: entertainTarget.AppointmentID,
          PatientID: entertainTarget.PatientID ?? 0,
          PatientName: entertainTarget.PatientName ?? "—",
          DoctorName: entertainTarget.DoctorName,
          Date: entertainTarget.AppointmentDate || entertainTarget.Date,
          Time: entertainTarget.AppointmentTime || entertainTarget.Time,
        } : null}
      />

      <AISummaryModal
        isOpen={!!aiTarget}
        onClose={() => setAiTarget(null)}
        appointment={aiTarget ? {
          AppointmentID: aiTarget.AppointmentID,
          PatientID: aiTarget.PatientID ?? 0,
          PatientName: aiTarget.PatientName ?? "—",
        } : null}
      />
    </div>
  )
}