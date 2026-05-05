"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { FloatingParticles } from "@/components/admissions/floating-particles"
import { Navbar } from "@/components/admissions/navbar"
import { StatCards } from "@/components/admissions/stat-cards"
import { AdmissionsTable } from "@/components/admissions/admissions-table"
import { AdmitModal } from "@/components/admissions/admit-modal"
import { ECGWave } from "@/components/admissions/ecg-wave"

export default function AdmissionsPage() {
  const [admitModalOpen, setAdmitModalOpen] = useState(false)

  return (
    <div className="relative min-h-screen bg-[#0f1e4a]">
      {/* Floating Particles Background */}
      <FloatingParticles />

      {/* Navbar */}
      <Navbar />

      {/* Main Content */}
      <main className="relative z-10 px-8 pb-24 pt-24">
        {/* Page Title Section */}
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-[32px] font-bold text-white">Admissions</h1>
            <p className="mt-2 text-[#c8cce0]">
              Manage patient admissions, assign beds and handle discharges
            </p>
          </div>
          <button
            onClick={() => setAdmitModalOpen(true)}
            className="flex items-center gap-2 rounded-[10px] px-6 py-3 text-sm font-bold text-white transition-all hover:opacity-90"
            style={{
              background: "linear-gradient(135deg, #9b6dff, #00ffdd)",
              boxShadow: "0 0 20px rgba(155, 109, 255, 0.3)",
            }}
          >
            <Plus className="h-5 w-5" />
            New Admission
          </button>
        </div>

        {/* Stat Cards */}
        <div className="mb-8">
          <StatCards />
        </div>

        {/* Admissions Table with Tabs */}
        <AdmissionsTable />
      </main>

      {/* ECG Wave Decoration */}
      <ECGWave />

      {/* Global Admit Modal */}
      <AdmitModal
        open={admitModalOpen}
        onClose={() => setAdmitModalOpen(false)}
      />
    </div>
  )
}
