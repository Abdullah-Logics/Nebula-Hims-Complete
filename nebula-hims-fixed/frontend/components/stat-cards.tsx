"use client"

import { useEffect, useState } from "react"
import { Users, Bed, Clock, CheckCircle } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import api from "@/lib/api"
import { useAuth } from "@/context/auth-context" // <-- 1. Import Auth

interface StatCardProps {
  value: string
  label: string
  accentColor: string
  icon: LucideIcon
}

function StatCard({ value, label, accentColor, icon: Icon }: StatCardProps) {
  return (
    <div
      className="group relative flex items-center justify-between rounded-[14px] px-6 py-5 transition-all duration-300"
      style={{
        backgroundColor: "rgba(255, 255, 255, 0.06)",
        border: "1px solid rgba(255, 255, 255, 0.10)",
        backdropFilter: "blur(10px)",
        borderLeft: `3px solid ${accentColor}`,
      }}
    >
      <div
        className="absolute inset-0 rounded-[14px] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ boxShadow: `0 0 20px ${accentColor}33, inset 0 0 20px ${accentColor}11` }}
      />
      <div className="relative z-10">
        <p className="text-2xl font-bold text-white">{value}</p>
        <p className="text-sm text-[#c8cce0]">{label}</p>
      </div>
      <Icon className="relative z-10 h-8 w-8" style={{ color: accentColor }} />
    </div>
  )
}

interface PatientRow {
  AdmissionStatus?: string
}

export function StatCards() {
  // 2. Grab user and loading state
  const { user, isLoading: authLoading } = useAuth() 
  
  const [counts, setCounts] = useState({ total: 0, admitted: 0, pending: 0, discharged: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // 3. Safety Check: Wait for auth to finish!
    if (authLoading) return;
    
    if (!user) {
      setLoading(false);
      return;
    }

    const isDoctor = user.Role === 'Doctor';
    const empId = user.EmployeeID || (user as any).id;

    // 4. Hit the correct endpoint based on role
    const fetchPromise = (isDoctor && empId) 
      ? api.patients.getForDoctor(empId) 
      : api.patients.getAll();

    setLoading(true);
    fetchPromise
      .then((data) => {
        const patients = data as PatientRow[]
        setCounts({
          total: patients.length,
          admitted: patients.filter((p) => p.AdmissionStatus === "Admitted").length,
          pending: patients.filter((p) => p.AdmissionStatus === "Pending").length,
          discharged: patients.filter((p) => p.AdmissionStatus === "Discharged").length,
        })
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [user, authLoading]) // 5. Added dependencies

  const isDataLoading = loading || authLoading;

  const stats = [
    { value: isDataLoading ? "…" : counts.total.toString(),     label: "Total Patients",      accentColor: "#00ffdd", icon: Users },
    { value: isDataLoading ? "…" : counts.admitted.toString(),  label: "Currently Admitted",  accentColor: "#00e676", icon: Bed },
    { value: isDataLoading ? "…" : counts.pending.toString(),   label: "Pending Admission",   accentColor: "#ffab40", icon: Clock },
    { value: isDataLoading ? "…" : counts.discharged.toString(), label: "Discharged",         accentColor: "#b388ff", icon: CheckCircle },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <StatCard key={stat.label} {...stat} />
      ))}
    </div>
  )
}