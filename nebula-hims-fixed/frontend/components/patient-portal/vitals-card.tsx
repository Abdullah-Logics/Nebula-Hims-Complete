"use client"

import { useEffect, useState } from "react"
import { Heart, Thermometer, Activity, Droplets } from "lucide-react"
import { useAuth } from "@/context/auth-context"
import api from "@/lib/api"

interface VitalRecord {
  VitalsID?: number
  PatientID?: number
  BloodPressure?: string
  Temperature?: number | string
  HeartRate?: number | string
  BloodSugar?: number | string
  Weight?: number | string
  Height?: number | string
  RecordedAt?: string
  Date?: string
}

export function VitalsCard() {
  const { user } = useAuth()
  const [latest, setLatest] = useState<VitalRecord | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const patientId = user?.PatientID as number | undefined
    if (!patientId) {
      setLoading(false)
      return
    }
    api.vitals
      .getAll()
      .then((data) => {
        const all = data as VitalRecord[]
        const mine = all
          .filter((v) => v.PatientID === patientId)
          .sort((a, b) => {
            const da = new Date(a.RecordedAt || a.Date || 0).getTime()
            const db = new Date(b.RecordedAt || b.Date || 0).getTime()
            return db - da
          })
        setLatest(mine[0] ?? null)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [user])

  const vitals = [
    {
      label: "Blood Pressure",
      value: latest?.BloodPressure || "—",
      icon: Heart,
      color: "#ff6b8a",
    },
    {
      label: "Temperature",
      value: latest?.Temperature ? `${latest.Temperature}°F` : "—",
      icon: Thermometer,
      color: "#5ab4ff",
    },
    {
      label: "Heart Rate",
      value: latest?.HeartRate ? `${latest.HeartRate} bpm` : "—",
      icon: Activity,
      color: "#00d4b8",
    },
    {
      label: "Blood Sugar",
      value: latest?.BloodSugar ? `${latest.BloodSugar} mg/dL` : "—",
      icon: Droplets,
      color: "#9b6dff",
    },
  ]

  return (
    <div className="bg-white rounded-[14px] shadow-sm p-6">
      <h3 className="text-[#0f1e4a] font-bold text-lg mb-1">My Latest Vitals</h3>
      {latest?.RecordedAt || latest?.Date ? (
        <p className="text-xs text-gray-400 mb-5">
          Recorded: {new Date(latest.RecordedAt || latest.Date!).toLocaleDateString("en-PK")}
        </p>
      ) : (
        <p className="text-xs text-gray-400 mb-5">
          {loading ? "Loading…" : "No vitals recorded yet"}
        </p>
      )}

      <div className="grid grid-cols-2 gap-4">
        {vitals.map((vital) => (
          <div
            key={vital.label}
            className="flex items-center gap-3 p-4 rounded-xl bg-gray-50"
          >
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center"
              style={{ backgroundColor: `${vital.color}20` }}
            >
              <vital.icon className="w-5 h-5" style={{ color: vital.color }} />
            </div>
            <div>
              <p className="text-xs text-gray-500">{vital.label}</p>
              <p className="text-[#0f1e4a] font-semibold text-sm">{vital.value}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
