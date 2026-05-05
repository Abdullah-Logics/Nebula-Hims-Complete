"use client"

import { useEffect, useState } from "react"
import { Stethoscope, Calendar, Pill, AlertTriangle, DollarSign, XCircle } from "lucide-react"
import api from "@/lib/api"

interface StatCardsProps {
  totalMedicines?: number
  totalStockValue?: number
  lowStockCount?: number
  outOfStockCount?: number
  onFilterLowStock?: () => void
  onFilterOutOfStock?: () => void
}

export function StatCards({
  totalMedicines,
  totalStockValue,
  lowStockCount,
  outOfStockCount,
  onFilterLowStock,
  onFilterOutOfStock,
}: StatCardsProps = {}) {
  const isPharmacyMode = totalMedicines !== undefined

  // Default mode counts (consultations / employees)
  const [defaultCounts, setDefaultCounts] = useState({
    consultations: 0,
    todayConsultations: 0,
    prescriptions: 0,
    lowStock: 0,
  })
  const [loading, setLoading] = useState(!isPharmacyMode)

  useEffect(() => {
    if (isPharmacyMode) return
    Promise.allSettled([
      api.consultations.getAll(),
      api.prescriptions.getAll(),
      api.pharmacy.getLowStock(),
    ]).then(([consRes, presRes, lowRes]) => {
      const cons = consRes.status === "fulfilled" ? (consRes.value as unknown[]) : []
      const pres = presRes.status === "fulfilled" ? (presRes.value as unknown[]) : []
      const low = lowRes.status === "fulfilled" ? (lowRes.value as unknown[]) : []
      const todayStr = new Date().toDateString()
      const todayCons = (consRes.status === "fulfilled"
        ? (consRes.value as { ConsultationDate?: string }[])
        : []
      ).filter((c) => c.ConsultationDate && new Date(c.ConsultationDate).toDateString() === todayStr)
      setDefaultCounts({
        consultations: cons.length,
        todayConsultations: todayCons.length,
        prescriptions: pres.length,
        lowStock: low.length,
      })
    }).finally(() => setLoading(false))
  }, [isPharmacyMode])

  // ─── Pharmacy mode ────────────────────────────────────────────────────────────
  if (isPharmacyMode) {
    const stats = [
      {
        label: "Total Medicines",
        value: (totalMedicines ?? 0).toString(),
        icon: Pill,
        accentColor: "#00ffdd",
        subText: "In inventory",
        clickable: false,
        onClick: undefined as (() => void) | undefined,
      },
      {
        label: "Total Stock Value",
        value: `PKR ${(totalStockValue ?? 0).toLocaleString()}`,
        icon: DollarSign,
        accentColor: "#9b6dff",
        subText: "Current valuation",
        clickable: false,
        onClick: undefined as (() => void) | undefined,
      },
      {
        label: "Low Stock",
        value: (lowStockCount ?? 0).toString(),
        icon: AlertTriangle,
        accentColor: "#ffab40",
        subText: "Click to filter",
        clickable: true,
        onClick: onFilterLowStock,
      },
      {
        label: "Out of Stock",
        value: (outOfStockCount ?? 0).toString(),
        icon: XCircle,
        accentColor: "#ff6b8a",
        subText: "Click to filter",
        clickable: true,
        onClick: onFilterOutOfStock,
      },
    ]

    return (
      <div className="grid grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <div
              key={stat.label}
              onClick={stat.onClick}
              className={`relative rounded-[14px] p-5 backdrop-blur-lg overflow-hidden ${stat.clickable ? "cursor-pointer hover:scale-[1.02] transition-transform" : ""}`}
              style={{ backgroundColor: "rgba(255, 255, 255, 0.06)", border: "1px solid rgba(255, 255, 255, 0.10)" }}
            >
              <div className="absolute left-0 top-4 bottom-4 w-[3px] rounded-full" style={{ backgroundColor: stat.accentColor }} />
              <div className="flex items-start justify-between pl-3">
                <div>
                  <p className="text-white text-2xl font-bold">{stat.value}</p>
                  <p className="text-[#c8cce0] text-sm mt-1">{stat.label}</p>
                  {stat.subText && (
                    <p className={`text-xs mt-2 ${stat.clickable ? "hover:underline" : ""}`} style={{ color: stat.accentColor }}>
                      {stat.subText}
                    </p>
                  )}
                </div>
                <Icon className="w-6 h-6" style={{ color: stat.accentColor }} />
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  // ─── Default mode (consultations / employees) ────────────────────────────────
  const defaultStats = [
    { label: "Total Consultations", value: loading ? "…" : defaultCounts.consultations.toString(),      icon: Stethoscope, accentColor: "#00ffdd", subText: null },
    { label: "Recorded Today",      value: loading ? "…" : defaultCounts.todayConsultations.toString(), icon: Calendar,    accentColor: "#00e676", subText: null },
    { label: "Total Prescriptions", value: loading ? "…" : defaultCounts.prescriptions.toString(),      icon: Pill,        accentColor: "#b388ff", subText: "Across all patients" },
    { label: "Running Low",         value: loading ? "…" : defaultCounts.lowStock.toString(),           icon: AlertTriangle, accentColor: "#ffab40", subText: "Check pharmacy" },
  ]

  return (
    <div className="grid grid-cols-4 gap-4">
      {defaultStats.map((stat) => {
        const Icon = stat.icon
        return (
          <div
            key={stat.label}
            className="relative rounded-[14px] p-5 backdrop-blur-lg overflow-hidden"
            style={{ backgroundColor: "rgba(255, 255, 255, 0.06)", border: "1px solid rgba(255, 255, 255, 0.10)" }}
          >
            <div className="absolute left-0 top-4 bottom-4 w-[3px] rounded-full" style={{ backgroundColor: stat.accentColor }} />
            <div className="flex items-start justify-between pl-3">
              <div>
                <p className="text-white text-2xl font-bold">{stat.value}</p>
                <p className="text-[#c8cce0] text-sm mt-1">{stat.label}</p>
                {stat.subText && <p className="text-xs mt-2" style={{ color: stat.accentColor }}>{stat.subText}</p>}
              </div>
              <Icon className="w-6 h-6" style={{ color: stat.accentColor }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}