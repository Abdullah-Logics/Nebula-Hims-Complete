"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Plus, CalendarPlus } from "lucide-react"

import { useAuth } from "@/context/auth-context"
import api from "@/lib/api"

import { Sidebar } from "@/components/dashboard/sidebar"
import { TopNavbar } from "@/components/dashboard/top-navbar"
import { WelcomeBanner } from "@/components/dashboard/welcome-banner"
import { StatCards } from "@/components/dashboard/stat-cards"
import { QuickActions } from "@/components/dashboard/quick-actions"
import { AppointmentsTable } from "@/components/dashboard/appointments-table"
import { FloatingParticles } from "@/components/floating-particles"
import { ECGDecoration } from "@/components/ecg-decoration"

export default function DashboardPage() {
  const router = useRouter()
  
  const { user, userType, isLoading: authLoading } = useAuth()
  const isAuthenticated = !!user

  const [appointments, setAppointments] = useState<any[]>([])
  const [stats, setStats] = useState({
    patients: 0,
    appointments: 0,
    pendingAdmissions: 0,
    availableBeds: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) {
        router.push("/login")
      } else {
        const currentType = String(userType).toLowerCase()
        if (currentType === 'patient') {
          router.push("/patient-dashboard")
        }
      }
    }
  }, [isAuthenticated, authLoading, userType, router])

  useEffect(() => {
    const currentType = String(userType).toLowerCase()
    
    if (isAuthenticated && currentType !== 'patient') {
      const fetchDashboardData = async () => {
        try {
          setLoading(true)
          
          const isDoctor = user?.Role === 'Doctor';
          const empId = user?.EmployeeID || (user as any)?.id;

          let aptsData, patientsData, admissionsData, bedsData;

          if (isDoctor && empId) {
            [aptsData, patientsData, admissionsData, bedsData] = await Promise.all([
              api.appointments.getForDoctor(empId).catch(() => []),
              api.patients.getForDoctor(empId).catch(() => []),
              api.admissions.getForDoctor(empId).catch(() => []),
              api.beds.getForDoctor(empId).catch(() => [])
            ]);
          } else {
            [aptsData, patientsData, admissionsData, bedsData] = await Promise.all([
              api.appointments.getToday().catch(() => []),
              api.patients.getAll().catch(() => []),
              api.admissions.getPending().catch(() => []),
              api.beds.getAll().catch(() => [])
            ]);
          }

          setAppointments(aptsData as any[])
          setStats({
            patients: (patientsData as any[]).length || 0,
            appointments: (aptsData as any[]).length || 0,
            pendingAdmissions: (admissionsData as any[]).length || 0,
            availableBeds: (bedsData as any[]).filter((b: any) => 
              b.Status?.toLowerCase() === 'available' || b.status?.toLowerCase() === 'available'
            ).length || 0
          })
        } catch (error) {
          console.error("Dashboard data fetch error:", error)
        } finally {
          setLoading(false)
        }
      }
      fetchDashboardData()
    }
  }, [isAuthenticated, userType, user]) 

  const currentTypeStr = String(userType).toLowerCase()
  if (authLoading || !isAuthenticated || currentTypeStr === 'patient') {
    return (
      <div className="min-h-screen bg-[#0f1e4a] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#00ffdd] border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="relative min-h-screen bg-[#0f1e4a] overflow-hidden">
      {/* ✅ The Background Particles - Now stretching perfectly behind everything! */}
      <div className="absolute inset-0 z-0">
        <FloatingParticles />
      </div>
      
      <div className="relative z-10 flex h-screen">
        {/* Sidebar Spacer */}
        <div className="hidden lg:block w-[260px] flex-shrink-0">
          <Sidebar />
        </div>

        {/* Main Scrolling Content */}
        <div className="flex-1 flex flex-col h-screen overflow-y-auto">
          <TopNavbar />
          
          <main className="flex-1 p-6 lg:p-8 relative">
            <div className="max-w-[1600px] mx-auto space-y-8 relative z-10 pb-12">
              
              {/* Top Banner Row */}
              <div className="flex flex-col xl:flex-row gap-6 xl:items-center justify-between">
                <div className="flex-1">
                  <WelcomeBanner user={user} />
                </div>
                
                {/* Action Buttons */}
                <div className="flex items-center gap-4 shrink-0">
                  <button 
                    className="group flex items-center gap-2 px-6 py-3.5 rounded-[12px] font-medium transition-all hover:-translate-y-1"
                    style={{ 
                      backgroundColor: "rgba(255, 255, 255, 0.05)", 
                      border: "1px solid rgba(0, 255, 221, 0.2)", 
                      color: "#00ffdd", 
                      boxShadow: "0 8px 32px rgba(0, 255, 221, 0.1)" 
                    }}
                  >
                    <CalendarPlus className="w-4 h-4 group-hover:animate-pulse" />
                    <span>Schedule</span>
                  </button>
                  <button 
                    className="group flex items-center gap-2 px-6 py-3.5 rounded-[12px] font-bold text-[#0f1e4a] transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-[#00ffdd]/30"
                    style={{ 
                      background: "linear-gradient(135deg, #00ffdd, #9b6dff)", 
                    }}
                  >
                    <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
                    <span>New Patient</span>
                  </button>
                </div>
              </div>

              {/* Statistics Row */}
              <StatCards stats={stats} isLoading={loading} />
              
              {/* Bottom Layout Row */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                <div className="xl:col-span-2">
                  <AppointmentsTable appointments={appointments} isLoading={loading} />
                </div>
                <div className="xl:col-span-1">
                  <QuickActions />
                </div>
              </div>

            </div>
            
            {/* ECG Decoration at the very bottom of the scrolling area */}
            <div className="relative mt-8">
               <ECGDecoration />
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}