"use client"

import { useEffect, useState } from "react"
import { Hospital, Bed, Clock, CheckCircle } from "lucide-react"
import api from "@/lib/api"

interface ApiAdmission {
  Status?: string
}

export function StatCards() {
  const [counts, setCounts] = useState({ total: 0, admitted: 0, pending: 0, dischargedToday: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.allSettled([api.admissions.getAll(), api.admissions.getPending()]).then(
      ([allRes, pendingRes]) => {
        const all = allRes.status === "fulfilled" ? (allRes.value as ApiAdmission[]) : []
        const pending = pendingRes.status === "fulfilled" ? (pendingRes.value as unknown[]) : []
        const today = new Date().toDateString()
        setCounts({
          total: all.length,
          admitted: all.filter((a) => a.Status === "Admitted").length,
          pending: pending.length,
          dischargedToday: all.filter((a) => {
            if (a.Status !== "Discharged") return false
            return true // we don't have discharge date easily, just count discharged
          }).length,
        })
      }
    ).finally(() => setLoading(false))
  }, [])

  const stats = [
    { label: "Total Admissions",    value: loading ? "…" : counts.total.toString(),          icon: Hospital,    accentColor: "#00ffdd", subtext: null,                         subtextColor: undefined },
    { label: "Currently Admitted",  value: loading ? "…" : counts.admitted.toString(),        icon: Bed,         accentColor: "#00e676", subtext: "Across beds",                subtextColor: "#00e676" },
    { label: "Awaiting Admission",  value: loading ? "…" : counts.pending.toString(),         icon: Clock,       accentColor: "#ffab40", subtext: counts.pending > 0 ? "Needs immediate attention" : null, subtextColor: "#ffab40" },
    { label: "Discharged",          value: loading ? "…" : counts.dischargedToday.toString(), icon: CheckCircle, accentColor: "#b388ff", subtext: null,                         subtextColor: undefined },
  ]

  return (
    <div className="grid grid-cols-4 gap-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="group relative overflow-hidden rounded-[14px] border border-white/10 bg-white/[0.06] p-5 backdrop-blur-[10px] transition-all hover:bg-white/[0.08]"
          style={{ borderLeftWidth: "3px", borderLeftColor: stat.accentColor }}
        >
          <div className="flex items-start justify-between">
            <div>
              <div className="text-3xl font-bold text-white">{stat.value}</div>
              <div className="mt-1 text-sm text-[#c8cce0]">{stat.label}</div>
              {stat.subtext && (
                <div className="mt-2 text-xs" style={{ color: stat.subtextColor }}>{stat.subtext}</div>
              )}
            </div>
            <stat.icon className="h-6 w-6" style={{ color: stat.accentColor }} />
          </div>
          <div
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity group-hover:opacity-100"
            style={{ boxShadow: `inset 0 0 20px ${stat.accentColor}20` }}
          />
        </div>
      ))}
    </div>
  )
}
