"use client"

import { useEffect, useState } from "react"
import { Activity, Calendar, AlertTriangle, Users } from "lucide-react"
import api from "@/lib/api"

interface ApiVital {
  RecordedDate?: string
  BloodPressureSystolic?: number
  BloodPressureDiastolic?: number
  Temperature?: number
  HeartRate?: number
  PatientID?: number
}

export function StatCards() {
  const [counts, setCounts] = useState({ total: 0, today: 0, abnormal: 0, activePatients: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.vitals
      .getAll()
      .then((data) => {
        const vitals = data as ApiVital[]
        const todayStr = new Date().toDateString()
        const todayVitals = vitals.filter((v) => v.RecordedDate && new Date(v.RecordedDate).toDateString() === todayStr)
        const abnormal = vitals.filter(
          (v) =>
            (v.BloodPressureSystolic && v.BloodPressureSystolic > 140) ||
            (v.BloodPressureDiastolic && v.BloodPressureDiastolic > 90) ||
            (v.Temperature && v.Temperature > 38.5) ||
            (v.HeartRate && (v.HeartRate > 100 || v.HeartRate < 60))
        )
        const uniquePatients = new Set(vitals.map((v) => v.PatientID).filter(Boolean)).size

        setCounts({
          total: vitals.length,
          today: todayVitals.length,
          abnormal: abnormal.length,
          activePatients: uniquePatients,
        })
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const stats = [
    { label: "Total Vitals Recorded", value: loading ? "…" : counts.total.toLocaleString(),    icon: Activity,      accentColor: "#00ffdd", subtext: null,              subtextColor: undefined, glow: false },
    { label: "Recorded Today",        value: loading ? "…" : counts.today.toString(),           icon: Calendar,      accentColor: "#00e676", subtext: null,              subtextColor: "#00e676", glow: false },
    { label: "Above Normal Range",    value: loading ? "…" : counts.abnormal.toString(),        icon: AlertTriangle, accentColor: "#ff6b8a", subtext: counts.abnormal > 0 ? "Needs attention" : null, subtextColor: "#ff6b8a", glow: true },
    { label: "Active Patients",       value: loading ? "…" : counts.activePatients.toString(), icon: Users,         accentColor: "#b388ff", subtext: "With vitals on record", subtextColor: "#b388ff", glow: false },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 px-8 pb-6">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="relative bg-white/[0.06] border border-white/10 rounded-[14px] p-5 backdrop-blur-[10px]"
          style={{ borderLeft: `3px solid ${stat.accentColor}` }}
        >
          <stat.icon className="absolute top-4 right-4 w-5 h-5" style={{ color: stat.accentColor }} />
          <p
            className="text-2xl font-bold text-white"
            style={{ textShadow: stat.glow ? `0 0 20px ${stat.accentColor}` : undefined }}
          >
            {stat.value}
          </p>
          <p className="text-[#c8cce0] text-sm mt-1">{stat.label}</p>
          {stat.subtext && (
            <p className="text-xs mt-2" style={{ color: stat.subtextColor }}>{stat.subtext}</p>
          )}
        </div>
      ))}
    </div>
  )
}