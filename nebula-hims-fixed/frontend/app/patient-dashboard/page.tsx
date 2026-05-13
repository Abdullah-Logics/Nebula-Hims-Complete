"use client"

import { useEffect, useState, useCallback, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"

import { useAuth } from "@/context/auth-context"
import api from "@/lib/api"

import { Sidebar } from "@/components/patient-portal/sidebar"
import { WelcomeBanner } from "@/components/patient-portal/welcome-banner"
import { StatCards } from "@/components/patient-portal/stat-cards"
import { AppointmentsTable } from "@/components/patient-portal/appointments-table"
import { QuickActions } from "@/components/patient-portal/quick-actions"
import { Navbar } from "@/components/patient-portal/navbar"
import { VitalsCard } from "@/components/patient-portal/vitals-card"
import { AppointmentModal } from "@/components/patient-portal/appointment-modal"

// ✅ ADDED: Particles and ECG Decoration for a beautiful glassmorphism background!
import { FloatingParticles } from "@/components/nebula/floating-particles"
import { EcgDecoration as ECGDecoration } from "@/components/nebula/ecg-decoration"

function PatientDashboardContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const tab = searchParams.get("tab") || "overview"

  const { user, userType, isLoading: authLoading } = useAuth()
  const isAuthenticated = !!user

  // Appointment data state
  const [appointments, setAppointments] = useState<any[]>([])
  const [loadingApts, setLoadingApts] = useState(false)

  // Modal state
  const [isAppointmentModalOpen, setIsAppointmentModalOpen] = useState(false)

  // Refresh counter — increment to re-fetch appointments
  const [refreshKey, setRefreshKey] = useState(0)

  // Route Protection
  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) {
        router.push("/login")
      } else {
        const currentType = String(userType).toLowerCase()
        if (currentType !== "patient") {
          router.push("/dashboard")
        }
      }
    }
  }, [isAuthenticated, authLoading, userType, router])

  // Fetch appointments for this patient
  const fetchAppointments = useCallback(async () => {
    const patientId = user?.PatientID as number | undefined
    if (!patientId) return
    setLoadingApts(true)
    try {
      const data = await api.appointments.getByPatient(patientId)
      setAppointments(data as any[])
    } catch (err) {
      console.error("Failed to fetch appointments:", err)
    } finally {
      setLoadingApts(false)
    }
  }, [user, refreshKey]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    fetchAppointments()
  }, [fetchAppointments])

  const currentTypeStr = String(userType).toLowerCase()
  if (authLoading || !isAuthenticated || currentTypeStr !== "patient") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0f1e4a]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#00ffdd] border-t-transparent"></div>
      </div>
    )
  }

  return (
    <div className="relative flex h-screen bg-[#0f1e4a] overflow-hidden">
      
      {/* ✅ The Background Particles - Covering the entire screen behind everything! */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <FloatingParticles />
      </div>

      {/* Sidebar */}
      <div className="w-[260px] flex-shrink-0 z-20">
        <Sidebar />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col relative z-10 overflow-y-auto">
        <Navbar />

        <main className="flex-1 p-6 lg:p-8">
          <div className="mx-auto max-w-[1400px] space-y-8 relative z-10 pb-12">

            <WelcomeBanner user={user} />

            {/* TAB: OVERVIEW */}
            {tab === "overview" && (
              <>
                <StatCards refreshKey={refreshKey} />
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                  <div className="lg:col-span-2">
                    <AppointmentsTable
                      appointments={appointments}
                      isLoading={loadingApts}
                    />
                  </div>
                  <div className="space-y-8">
                    <QuickActions
                      onBookAppointment={() => setIsAppointmentModalOpen(true)}
                    />
                    <VitalsCard />
                  </div>
                </div>
              </>
            )}

            {/* TAB: APPOINTMENTS */}
            {tab === "appointments" && (
              <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 backdrop-blur-md">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-white">My Appointments</h2>
                  <button
                    onClick={() => setIsAppointmentModalOpen(true)}
                    className="px-4 py-2 rounded-lg text-white font-semibold text-sm transition-all hover:scale-105"
                    style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)" }}
                  >
                    + Book New
                  </button>
                </div>
                <AppointmentsTable
                  appointments={appointments}
                  isLoading={loadingApts}
                />
              </div>
            )}

            {/* TAB: PRESCRIPTIONS */}
            {tab === "prescriptions" && (
              <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 text-center py-20 backdrop-blur-md shadow-2xl">
                <h2 className="text-xl text-[#c8cce0]">Prescriptions Module Coming Soon</h2>
              </div>
            )}

            {/* TAB: VITALS */}
            {tab === "vitals" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <VitalsCard />
              </div>
            )}

            {/* TAB: BILLING & SETTINGS */}
            {(tab === "billing" || tab === "settings") && (
              <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 text-center py-20 backdrop-blur-md shadow-2xl">
                <h2 className="text-xl text-[#c8cce0] capitalize">{tab} Module Coming Soon</h2>
              </div>
            )}

          </div>
          
          {/* ✅ ECG Decoration gently fading in at the very bottom of the page */}
          <div className="relative mt-12 opacity-80 pointer-events-none">
            <ECGDecoration />
          </div>
        </main>
      </div>

      {/* Book Appointment Modal */}
      <AppointmentModal
        isOpen={isAppointmentModalOpen}
        onClose={() => setIsAppointmentModalOpen(false)}
        onSuccess={() => setRefreshKey((k) => k + 1)}
      />
    </div>
  )
}

export default function PatientDashboardPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center bg-[#0f1e4a]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#00ffdd] border-t-transparent"></div>
      </div>
    }>
      <PatientDashboardContent />
    </Suspense>
  )
}