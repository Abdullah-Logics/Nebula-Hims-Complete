"use client"

import { useState, useEffect } from "react"
import { Plus, Search, RotateCcw } from "lucide-react"
import { FloatingParticles } from "@/components/floating-particles"
import { NebulaNavbar } from "@/components/nebula-navbar"
import { StatCards } from "@/components/stat-cards"
import { PatientsTable } from "@/components/patients-table"
import { ECGDecoration } from "@/components/ecg-decoration"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import api from "@/lib/api"
import { useAuth } from "@/context/auth-context" // <-- Added Auth

export default function PatientsPage() {
  const { user } = useAuth() // <-- Get logged in user
  
  const [statusFilter, setStatusFilter] = useState("all")
  const [genderFilter, setGenderFilter] = useState("all")
  const [searchQuery, setSearchQuery] = useState("") 
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPatients, setTotalPatients] = useState(0)

  // Fetch only this doctor's patients if role is Doctor
  useEffect(() => {
    const isDoctor = user?.Role === 'Doctor';
    const empId = user?.EmployeeID || (user as any)?.id;

    // Use the new API methods we made earlier!
    const fetchPromise = (isDoctor && empId) 
      ? api.patients.getForDoctor(empId) 
      : api.patients.getAll();

    fetchPromise
      .then((data) => setTotalPatients((data as unknown[]).length))
      .catch(() => {})
  }, [user])

  const resetFilters = () => {
    setStatusFilter("all")
    setGenderFilter("all")
    setSearchQuery("")
  }

  return (
    <div className="relative min-h-screen" style={{ backgroundColor: "#0f1e4a" }}>
      <FloatingParticles />

      <div className="relative z-10 flex min-h-screen flex-col">
        <NebulaNavbar />

        <main className="flex-1 px-8 py-6">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-3xl font-bold text-white">Patients</h1>
              <p className="mt-1 text-[#c8cce0]">
                {user?.Role === 'Doctor' ? "Manage your assigned patients" : "Manage and monitor all registered patients in the system"}
              </p>
            </div>
            <button
              className="flex items-center gap-2 rounded-xl px-5 py-2.5 font-semibold text-white transition-all hover:opacity-90"
              style={{
                background: "linear-gradient(135deg, #9b6dff, #00ffdd)",
                boxShadow: "0 4px 15px rgba(155, 109, 255, 0.3)",
              }}
            >
              <Plus className="h-5 w-5" />
              Add New Patient
            </button>
          </div>

          <div className="mb-6"><StatCards /></div>

          <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div
              className="flex flex-1 items-center gap-2 rounded-xl px-4 py-2.5"
              style={{ backgroundColor: "rgba(255, 255, 255, 0.08)", border: "1px solid rgba(255, 255, 255, 0.15)" }}
            >
              <Search className="h-5 w-5 text-[#00ffdd]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, CNIC, contact..."
                className="flex-1 bg-transparent text-white placeholder:text-[#a0a4b8] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger
                  className="w-[160px] border-white/15 bg-white/8 text-white focus:border-[#00ffdd] focus:ring-[#00ffdd]/20"
                  style={{ backgroundColor: "rgba(255, 255, 255, 0.08)", borderColor: "rgba(255, 255, 255, 0.15)" }}
                >
                  <SelectValue placeholder="Filter by Status" />
                </SelectTrigger>
                <SelectContent style={{ backgroundColor: "#162040", borderColor: "rgba(255, 255, 255, 0.15)" }}>
                  <SelectItem value="all" className="text-white hover:bg-white/10">All</SelectItem>
                  <SelectItem value="admitted" className="text-white hover:bg-white/10">Admitted</SelectItem>
                  <SelectItem value="pending" className="text-white hover:bg-white/10">Pending</SelectItem>
                  <SelectItem value="discharged" className="text-white hover:bg-white/10">Discharged</SelectItem>
                  <SelectItem value="none" className="text-white hover:bg-white/10">None</SelectItem>
                </SelectContent>
              </Select>

              <Select value={genderFilter} onValueChange={setGenderFilter}>
                <SelectTrigger
                  className="w-[160px] border-white/15 bg-white/8 text-white focus:border-[#00ffdd] focus:ring-[#00ffdd]/20"
                  style={{ backgroundColor: "rgba(255, 255, 255, 0.08)", borderColor: "rgba(255, 255, 255, 0.15)" }}
                >
                  <SelectValue placeholder="Filter by Gender" />
                </SelectTrigger>
                <SelectContent style={{ backgroundColor: "#162040", borderColor: "rgba(255, 255, 255, 0.15)" }}>
                  <SelectItem value="all" className="text-white hover:bg-white/10">All</SelectItem>
                  <SelectItem value="male" className="text-white hover:bg-white/10">Male</SelectItem>
                  <SelectItem value="female" className="text-white hover:bg-white/10">Female</SelectItem>
                </SelectContent>
              </Select>

              <button
                onClick={resetFilters}
                className="flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition-colors hover:bg-white/5"
                style={{ borderColor: "#00ffdd", color: "#00ffdd" }}
              >
                <RotateCcw className="h-4 w-4" />
                Reset
              </button>
            </div>
          </div>

          <PatientsTable 
            searchQuery={searchQuery} 
            statusFilter={statusFilter} 
            genderFilter={genderFilter} 
          />
          
        </main>
        <ECGDecoration />
      </div>
    </div>
  )
}