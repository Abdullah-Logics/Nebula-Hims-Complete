"use client"

import { Users, CalendarCheck, FileText, BedDouble } from "lucide-react"

// Define the shape of the stats coming from the page
interface StatCardsProps {
  stats?: {
    patients: number
    appointments: number
    pendingAdmissions: number
    availableBeds: number
  }
  isLoading?: boolean
}

export function StatCards({ stats, isLoading = false }: StatCardsProps) {
  const cards = [
    {
      title: "Total Patients",
      value: isLoading ? "..." : (stats?.patients || 0).toString(),
      icon: Users,
      color: "#00ffdd",
    },
    {
      title: "Today's Appointments",
      value: isLoading ? "..." : (stats?.appointments || 0).toString(),
      icon: CalendarCheck,
      color: "#5ab4ff",
    },
    {
      title: "Pending Admissions",
      value: isLoading ? "..." : (stats?.pendingAdmissions || 0).toString(),
      icon: FileText,
      color: "#ffab40",
    },
    {
      title: "Available Beds",
      value: isLoading ? "..." : (stats?.availableBeds || 0).toString(),
      icon: BedDouble,
      color: "#9b6dff",
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card, i) => (
        <div
          key={i}
          className="relative overflow-hidden rounded-[20px] p-6 transition-all hover:-translate-y-1"
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.03)",
            border: "1px solid rgba(255, 255, 255, 0.05)",
            borderBottom: `3px solid ${card.color}`,
          }}
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[#c8cce0] text-sm mb-1">{card.title}</p>
              <h3 className="text-3xl font-bold text-white">{card.value}</h3>
            </div>
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: `${card.color}15` }}
            >
              <card.icon className="w-6 h-6" style={{ color: card.color }} />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}