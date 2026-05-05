"use client"

import { useEffect, useState } from "react"
import { CalendarDays, Pill, BedDouble, Receipt } from "lucide-react"
import { useAuth } from "@/context/auth-context"
import api from "@/lib/api"

interface StatCardProps {
  title: string
  value: string
  subtitle: string
  subtitleColor?: string
  icon: React.ReactNode
  iconBgColor: string
  accentColor: string
  isLink?: boolean
  loading?: boolean
}

function StatCard({
  title, value, subtitle, subtitleColor = "text-gray-500",
  icon, iconBgColor, accentColor, isLink = false, loading = false,
}: StatCardProps) {
  return (
    <div
      className="bg-white rounded-[14px] p-6 shadow-sm relative overflow-hidden"
      style={{ borderTop: `3px solid ${accentColor}` }}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-500 text-sm font-medium">{title}</p>
          <p className="text-[#0f1e4a] text-3xl font-bold mt-2">
            {loading ? <span className="text-gray-300">…</span> : value}
          </p>
          <p className={`text-sm mt-2 ${subtitleColor} ${isLink ? "cursor-pointer hover:underline" : ""}`}>
            {subtitle}
          </p>
        </div>
        <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: iconBgColor }}>
          {icon}
        </div>
      </div>
    </div>
  )
}

interface Appointment {
  AppointmentID?: number
  PatientID?: number
  Date?: string       // ✅ real DB column name
  Time?: string       // ✅ real DB column name
  DoctorName?: string
  Status?: string
}

interface Prescription {
  PrescriptionID?: number
}

interface BillSummary {
  TotalBill?: number
}

interface StatCardsProps {
  refreshKey?: number
}

export function StatCards({ refreshKey = 0 }: StatCardsProps) {
  const { user } = useAuth()
  const patientId = user?.PatientID as number | undefined
  const admissionStatus = (user?.AdmissionStatus || "None") as string

  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [bill, setBill] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!patientId) {
      setLoading(false)
      return
    }

    async function fetchData() {
      setLoading(true)
      try {
        const [apts, prescs, billData] = await Promise.allSettled([
          // ✅ getByPatient already filters by PatientID correctly
          api.appointments.getByPatient(patientId!),
          api.prescriptions.getByPatient(patientId!),
          api.queries.getPatientBill(patientId!),
        ])

        if (apts.status === "fulfilled") {
          setAppointments(apts.value as Appointment[])
        }
        if (prescs.status === "fulfilled") {
          setPrescriptions(prescs.value as Prescription[])
        }
        if (billData.status === "fulfilled") {
          const data = billData.value as { summary?: BillSummary[] }
          setBill(data?.summary?.[0]?.TotalBill ?? null)
        }
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [patientId, refreshKey]) // ✅ re-fetches when appointment booked

  // Next upcoming — using real DB column "Date"
  const upcoming = appointments
    .filter((a) => a.Date && new Date(a.Date) >= new Date())
    .sort((a, b) => new Date(a.Date!).getTime() - new Date(b.Date!).getTime())[0]

  const nextAptText = upcoming
    ? `Next: ${new Date(upcoming.Date!).toLocaleDateString("en-PK", { month: "short", day: "numeric" })}${upcoming.Time ? " · " + upcoming.Time : ""}`
    : appointments.length > 0
    ? "No upcoming appointments"
    : "No appointments yet"

  const billText = bill !== null ? `Rs. ${bill.toLocaleString()}` : "N/A"

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <StatCard
        title="My Appointments"
        value={appointments.length.toString()}
        subtitle={nextAptText}
        subtitleColor="text-[#9b6dff]"
        icon={<CalendarDays className="w-6 h-6 text-[#00d4b8]" />}
        iconBgColor="rgba(0, 212, 184, 0.15)"
        accentColor="#00d4b8"
        loading={loading}
      />
      <StatCard
        title="My Prescriptions"
        value={prescriptions.length.toString()}
        subtitle={prescriptions.length > 0 ? `${prescriptions.length} prescription(s) on file` : "No prescriptions yet"}
        icon={<Pill className="w-6 h-6 text-[#9b6dff]" />}
        iconBgColor="rgba(155, 109, 255, 0.15)"
        accentColor="#9b6dff"
        loading={loading}
      />
      <StatCard
        title="Admission Status"
        value={admissionStatus}
        subtitle=""
        icon={<BedDouble className="w-6 h-6 text-[#5ab4ff]" />}
        iconBgColor="rgba(90, 180, 255, 0.15)"
        accentColor="#5ab4ff"
      />
      <StatCard
        title="My Bill"
        value={billText}
        subtitle="View detailed bill"
        subtitleColor="text-[#9b6dff]"
        icon={<Receipt className="w-6 h-6 text-[#ff6b8a]" />}
        iconBgColor="rgba(255, 107, 138, 0.15)"
        accentColor="#ff6b8a"
        isLink
        loading={loading}
      />
    </div>
  )
}