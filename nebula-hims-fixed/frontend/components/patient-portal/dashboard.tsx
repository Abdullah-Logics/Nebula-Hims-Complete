"use client"

import { useState } from "react"
import { Sidebar } from "./sidebar"
import { Navbar } from "./navbar"
import { WelcomeBanner } from "./welcome-banner"
import { StatCards } from "./stat-cards"
import { QuickActions } from "./quick-actions"
import { AppointmentsTable } from "./appointments-table"
import { VitalsCard } from "./vitals-card"
import { AppointmentModal } from "./appointment-modal"
import { PrescriptionModal } from "./prescription-modal"
import { BillModal } from "./bill-modal"

export function Dashboard() {
  const [isAppointmentModalOpen, setIsAppointmentModalOpen] = useState(false)
  const [isPrescriptionModalOpen, setIsPrescriptionModalOpen] = useState(false)
  const [isBillModalOpen, setIsBillModalOpen] = useState(false)

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0f0ff] to-[#ffffff]">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="ml-[260px]">
        {/* Navbar */}
        <Navbar />

        {/* Content Area */}
        <main className="p-8 bg-[#f8f8ff] min-h-[calc(100vh-64px)]">
          {/* Welcome Banner */}
          <div className="mb-8">
            <WelcomeBanner />
          </div>

          {/* Stat Cards */}
          <div className="mb-8">
            <StatCards />
          </div>

          {/* Quick Actions */}
          <div className="mb-8">
            <QuickActions
              onBookAppointment={() => setIsAppointmentModalOpen(true)}
              onViewPrescriptions={() => setIsPrescriptionModalOpen(true)}
              onViewBill={() => setIsBillModalOpen(true)}
            />
          </div>

          {/* Appointments Table & Vitals */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <AppointmentsTable />
            </div>
            <div>
              <VitalsCard />
            </div>
          </div>
        </main>
      </div>

      {/* Modals */}
      <AppointmentModal
        isOpen={isAppointmentModalOpen}
        onClose={() => setIsAppointmentModalOpen(false)}
      />
      <PrescriptionModal
        isOpen={isPrescriptionModalOpen}
        onClose={() => setIsPrescriptionModalOpen(false)}
      />
      <BillModal
        isOpen={isBillModalOpen}
        onClose={() => setIsBillModalOpen(false)}
      />
    </div>
  )
}
